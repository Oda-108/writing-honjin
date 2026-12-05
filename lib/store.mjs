import { mkdir, readdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { randomUUID } from "node:crypto";
import { normalizeGeminiModelId } from "./ai.mjs";
import { normalizeXHandle } from "./dm-core.mjs";
import { selectRelevantMemory } from "./knowledge-core.mjs";
import {
  buildGroupMemberDailyReport,
  buildGroupMemberDirectory,
  canViewScopedRecord,
  computeDailySummary,
  decorateSharedRecordForClient,
  generateInviteCode,
  getJstDateKey,
  normalizeAssetKey,
  normalizeInviteCode,
  normalizeItemVisibility,
  normalizeTwoAxisAnalysis,
} from "./group-knowledge-core.mjs";
import { isSafeAnonMigrationSource } from "./security-core.mjs";
import { filterCorpusItems, normalizeCorpusItem } from "./corpus-core.mjs";
import { computeCampaignProgress } from "./campaign-core.mjs";
import {
  extractAdminStripeSecretsPatch,
  isSubscriptionPaidActive,
  normalizeBillingConfig,
} from "./stripe-billing-core.mjs";
import { extractFirstHeadingOrLine, loadVaultAssets } from "./vault_importer.mjs";
import {
  DEFAULT_VAULT_KB_ROOT,
  VAULT_KB_TYPES,
  parseVaultKbMarkdown,
  searchVaultKbIndex,
  serializeVaultKbMarkdown,
} from "./vault-kb-core.mjs";
import {
  deleteVaultKbMarkdownFile,
  ensureVaultKbDirectories,
  readVaultKbRawMarkdown,
  resolveSafeVaultKbRoot,
  scanVaultKbDirectory,
  writeVaultKbMarkdownFile,
} from "./vault-kb-fs.mjs";

export class WritingStore {
  constructor(dataDir) {
    this.dataDir = dataDir;
    this.toolRoot = dirname(dataDir);
    this.dbPath = join(dataDir, "db.json");
    this.generatedDir = join(dataDir, "generated");
    this.envLocalPath = join(this.toolRoot, ".env.local");
    this.saveQueue = Promise.resolve();
    this.state = null;
  }

  async init() {
    await mkdir(this.dataDir, { recursive: true });
    await mkdir(this.generatedDir, { recursive: true });

    let loaded = null;
    if (existsSync(this.dbPath)) {
      try {
        const rawDb = await readFile(this.dbPath, "utf8");
        loaded = JSON.parse(rawDb);
        await this.createAutoBackup(rawDb);
      } catch {
        loaded = null;
      }
    }

    this.state = normalizeState(loaded || createSeedState());
    await this.mergeVaultAssets();
    await this.rescanVaultKbIndex().catch(() => {});
    await this.save();
  }

  async createAutoBackup(rawSnapshot) {
    try {
      const backupsDir = join(this.dataDir, "backups");
      await mkdir(backupsDir, { recursive: true });
      const ts = new Date().toISOString().replace(/[:.]/g, "-");
      await writeFile(join(backupsDir, `db-backup-${ts}.json`), rawSnapshot, "utf8");
      const entries = (await readdir(backupsDir))
        .filter((name) => name.startsWith("db-backup-") && name.endsWith(".json"))
        .sort()
        .reverse();
      for (const oldName of entries.slice(10)) {
        await unlink(join(backupsDir, oldName)).catch(() => {});
      }
    } catch {
      // バックアップ失敗で起動を止めない
    }
  }

  /**
   * 2nd-Brain 内の既存学習メモ・修正履歴・実ポスト・実𝕏記事を重複なく取り込む
   */
  async mergeVaultAssets() {
    const vault = await loadVaultAssets(this.toolRoot);
    const existingRevIds = new Set(this.state.revisions.map((r) => r.id));
    for (const rev of vault.revisions) {
      if (!existingRevIds.has(rev.id)) {
        this.state.revisions.push(rev);
        existingRevIds.add(rev.id);
      }
    }

    const existingPostIds = new Set(this.state.posts.map((p) => p.id));
    for (const post of vault.posts) {
      if (!existingPostIds.has(post.id)) {
        this.state.posts.push(post);
        existingPostIds.add(post.id);
      }
    }
  }

  save() {
    const snapshot = JSON.stringify(this.state, null, 2);
    this.saveQueue = this.saveQueue.catch(() => {}).then(async () => {
      const tmp = `${this.dbPath}.${randomUUID()}.tmp`;
      await writeFile(tmp, snapshot, "utf8");
      await rename(tmp, this.dbPath);
    });
    return this.saveQueue;
  }

  getGroupMemberDirectory(groupId = "", ownerToken = "local", publicMode = false) {
    const effOwner = publicMode ? ownerToken : "local";
    const gid = this.resolveEffectiveGroupId(groupId, effOwner, publicMode);
    if (!gid) return null;
    const gMembers = (this.state.groupMembers || []).filter((m) => m.groupId === gid);
    return buildGroupMemberDirectory(gMembers, effOwner);
  }

  resolveMemberDisplayName(ownerToken = "local", publicMode = false, activeGroupId = "", fallback = "") {
    const effOwner = publicMode ? ownerToken : "local";
    const memberDir = this.getGroupMemberDirectory(activeGroupId, effOwner, publicMode);
    const hit = memberDir?.byToken.get(effOwner);
    if (hit?.displayName) return hit.displayName;
    if (fallback && String(fallback).trim()) return String(fallback).trim();
    return publicMode ? "メンバー" : "織田さん";
  }

  getPostsForScope(ownerToken = "local", publicMode = false, activeGroupId = "") {
    const effOwner = publicMode ? ownerToken : "local";
    const effGroup = this.resolveEffectiveGroupId(activeGroupId, effOwner, publicMode);
    const memberDir = this.getGroupMemberDirectory(effGroup, effOwner, publicMode);
    const charMap = new Map((this.state.characters || []).map((c) => [c.id, c.name]));
    return (this.state.posts || [])
      .filter((p) =>
        canViewScopedRecord(p, {
          requesterOwner: effOwner,
          publicMode,
          activeGroupId: effGroup,
          memberTokenSet: memberDir?.tokenSet || null,
        })
      )
      .map((p) =>
        decorateSharedRecordForClient(p, {
          requesterOwner: effOwner,
          publicMode,
          memberDir,
          fallbackAuthorName: charMap.get(p.characterId) || "",
        })
      );
  }

  getGenerationsForScope(ownerToken = "local", publicMode = false, activeGroupId = "", maxItems = 80) {
    const effOwner = publicMode ? ownerToken : "local";
    const effGroup = this.resolveEffectiveGroupId(activeGroupId, effOwner, publicMode);
    const memberDir = this.getGroupMemberDirectory(effGroup, effOwner, publicMode);
    const charMap = new Map((this.state.characters || []).map((c) => [c.id, c.name]));
    return (this.state.generations || [])
      .filter((g) =>
        canViewScopedRecord(g, {
          requesterOwner: effOwner,
          publicMode,
          activeGroupId: effGroup,
          memberTokenSet: memberDir?.tokenSet || null,
        })
      )
      .slice(0, maxItems)
      .map((g) =>
        decorateSharedRecordForClient(g, {
          requesterOwner: effOwner,
          publicMode,
          memberDir,
          fallbackAuthorName: g.characterName || charMap.get(g.characterId) || "",
        })
      );
  }

  getSummary(ownerToken = "local", publicMode = false, requestedGroupId = "") {
    const effOwner = publicMode ? ownerToken : "local";
    const activeGroupId = this.resolveEffectiveGroupId(requestedGroupId, effOwner, publicMode);
    const memberDir = this.getGroupMemberDirectory(activeGroupId, effOwner, publicMode);
    const activeGroupMembers = memberDir ? memberDir.publicRoster : [];
    const groups = this.listGroupsForOwner(effOwner, publicMode);
    const sharedPatterns = this.getPatternsForScope(effOwner, publicMode, activeGroupId);
    const scopedRevisions = this.getRevisionsForScope(effOwner, publicMode, activeGroupId);
    const knowledgeAssets = this.listKnowledgeAssets({ ownerToken: effOwner, publicMode, activeGroupId });
    const dailyLog = this.getDailyLog(effOwner, publicMode);
    const corpusCount = this.getAllScopedCorpusItems({ ownerToken: effOwner, publicMode, activeGroupId }).length;
    const campaignsSummary = this.listCampaigns(effOwner, publicMode).slice(0, 20);
    const visiblePosts = this.getPostsForScope(effOwner, publicMode, activeGroupId);
    const visibleGens = this.getGenerationsForScope(effOwner, publicMode, activeGroupId, 80);

    const myPosts = visiblePosts.filter((p) => p.isMine);
    const myGens = visibleGens.filter((g) => g.isMine);
    const dailySummary = computeDailySummary({
      posts: myPosts,
      generations: myGens,
      dailyLog,
    });

    if (!publicMode) {
      return {
        characters: this.state.characters,
        posts: visiblePosts,
        revisions: scopedRevisions,
        sharedPatterns,
        generations: visibleGens,
        dmLeads: this.getDmLeads(effOwner, false),
        xConnections: this.listPublicXConnections(effOwner, false),
        groups,
        activeGroupId,
        activeGroupMembers,
        knowledgeAssets,
        dailyLog,
        dailySummary,
        corpusCount,
        campaignsSummary,
        vaultKbConfig: {
          rootPath: this.getVaultKbRoot(),
          defaultRootPath: DEFAULT_VAULT_KB_ROOT,
          types: VAULT_KB_TYPES,
          totalCount: (this.state.vaultKbIndex || []).length,
          verifiedCount: (this.state.vaultKbIndex || []).filter((x) => x.status === "verified").length,
          draftCount: (this.state.vaultKbIndex || []).filter((x) => x.status === "draft").length,
          localFsAvailable: true,
        },
      };
    }
    const chars = this.getCharactersForOwner(effOwner, true);
    return {
      characters: chars,
      posts: visiblePosts,
      revisions: scopedRevisions,
      sharedPatterns,
      generations: visibleGens,
      dmLeads: this.getDmLeads(effOwner, true),
      xConnections: this.listPublicXConnections(effOwner, true),
      groups,
      activeGroupId,
      activeGroupMembers,
      knowledgeAssets,
      dailyLog,
      dailySummary,
      corpusCount,
      campaignsSummary,
      vaultKbConfig: {
        rootPath: DEFAULT_VAULT_KB_ROOT,
        defaultRootPath: DEFAULT_VAULT_KB_ROOT,
        types: VAULT_KB_TYPES,
        totalCount: 0,
        verifiedCount: 0,
        draftCount: 0,
        localFsAvailable: false,
      },
    };
  }

  getVaultKbRoot() {
    return resolveSafeVaultKbRoot(this.state?.vaultKbRoot || DEFAULT_VAULT_KB_ROOT);
  }

  async setVaultKbRoot(nextRootPath = "") {
    const safeRoot = await ensureVaultKbDirectories(nextRootPath || DEFAULT_VAULT_KB_ROOT);
    this.state.vaultKbRoot = safeRoot;
    await this.rescanVaultKbIndex();
    await this.save();
    return safeRoot;
  }

  toVaultKbIndexRecord(parsed = {}) {
    // データの正はVault側の.mdファイルとし、DBには検索・注入用の軽量インデックスのみ保持する
    return {
      id: parsed.id,
      relPath: parsed.relPath,
      title: parsed.title,
      type: parsed.type,
      status: parsed.status || "verified",
      visibility: normalizeItemVisibility(parsed.visibility, "group"),
      authorName: parsed.authorName || "織田さん",
      isMine: true,
      memberKey: "self",
      sourceUrl: parsed.sourceUrl || "",
      author: parsed.author || "",
      platform: parsed.platform || "X",
      views: Number(parsed.views) || 0,
      likes: Number(parsed.likes) || 0,
      bookmarks: Number(parsed.bookmarks) || 0,
      retweets: Number(parsed.retweets) || 0,
      saveRate: Number(parsed.saveRate) || 0,
      collectedAt: parsed.collectedAt || "",
      tags: Array.isArray(parsed.tags) ? parsed.tags : [],
      excerpt: parsed.excerpt || "",
      direction: parsed.direction || "",
      structure: parsed.structure || "",
      keyPhrases: parsed.keyPhrases || "",
      portingSummary: parsed.portingSummary || "",
      charCount: Number(parsed.charCount) || 0,
      contentHash: parsed.contentHash || "",
      mtimeMs: Number(parsed.mtimeMs) || 0,
      updatedAt: parsed.updatedAt || new Date().toISOString(),
    };
  }

  async rescanVaultKbIndex() {
    const rootDir = this.getVaultKbRoot();
    const { items } = await scanVaultKbDirectory(rootDir, []);
    this.state.vaultKbIndex = items.map((it) => this.toVaultKbIndexRecord(it));
    await this.save();
    return this.state.vaultKbIndex;
  }

  listVaultKbIndex(filters = {}) {
    return searchVaultKbIndex(this.state.vaultKbIndex || [], filters);
  }

  async getVaultKbItemWithMarkdown(idOrRelPath = "") {
    const target = (this.state.vaultKbIndex || []).find(
      (x) => x.id === idOrRelPath || x.relPath === idOrRelPath
    );
    if (!target) return null;
    const rawMd = await readVaultKbRawMarkdown(this.getVaultKbRoot(), target.relPath);
    if (!rawMd) return { ...target, rawMarkdown: "" };
    const full = parseVaultKbMarkdown(rawMd, target.relPath, {
      mtimeMs: target.mtimeMs,
      mtimeIso: target.updatedAt,
    });
    return {
      ...full,
      id: target.id,
      rawMarkdown: rawMd,
    };
  }

  async hydrateVaultKbItemsForGeneration(indexItems = []) {
    const out = [];
    for (const it of indexItems) {
      const full = await this.getVaultKbItemWithMarkdown(it.id);
      out.push(full || it);
    }
    return out;
  }

  async saveVaultKbItem(payload = {}, existingId = "") {
    const rootDir = this.getVaultKbRoot();
    const existing = existingId
      ? (this.state.vaultKbIndex || []).find((x) => x.id === existingId || x.relPath === existingId)
      : null;
    const { item, rawMarkdown } = await writeVaultKbMarkdownFile(
      rootDir,
      payload,
      existing?.relPath || ""
    );
    const indexRec = this.toVaultKbIndexRecord(item);
    this.state.vaultKbIndex = (this.state.vaultKbIndex || []).filter(
      (x) => x.id !== existing?.id && x.id !== indexRec.id && x.relPath !== indexRec.relPath
    );
    this.state.vaultKbIndex.unshift(indexRec);
    await this.save();
    return {
      ...item,
      id: indexRec.id,
      rawMarkdown,
    };
  }

  async deleteVaultKbItem(id = "") {
    const existing = (this.state.vaultKbIndex || []).find((x) => x.id === id || x.relPath === id);
    if (!existing) return false;
    await deleteVaultKbMarkdownFile(this.getVaultKbRoot(), existing.relPath).catch(() => {});
    this.state.vaultKbIndex = (this.state.vaultKbIndex || []).filter((x) => x.id !== existing.id);
    await this.save();
    return true;
  }

  migrateAnonOwner(fromOwnerToken, toOwnerToken) {
    if (!isSafeAnonMigrationSource(fromOwnerToken) || !toOwnerToken || fromOwnerToken === toOwnerToken || fromOwnerToken === "local") {
      return false;
    }
    let changed = false;
    for (const col of [
      "characters",
      "posts",
      "revisions",
      "generations",
      "dmLeads",
      "xConnections",
      "sharedPatterns",
      "groups",
      "groupMembers",
      "dailyLogs",
      "corpusItems",
      "campaigns",
      "campaignItems",
      "billingSubscriptions",
    ]) {
      for (const item of this.state[col] || []) {
        if (item.ownerToken === fromOwnerToken) {
          item.ownerToken = toOwnerToken;
          changed = true;
        }
      }
    }
    for (const asset of this.state.knowledgeAssets || []) {
      if (asset.scopeType === "personal" && asset.scopeId === fromOwnerToken) {
        asset.scopeId = toOwnerToken;
        changed = true;
      }
      if (asset.ownerToken === fromOwnerToken) {
        asset.ownerToken = toOwnerToken;
        changed = true;
      }
    }
    return changed;
  }

  getCharactersForOwner(ownerToken = "local", publicMode = false) {
    if (!publicMode) return this.state.characters;
    const owned = this.state.characters.filter((c) => c.ownerToken === ownerToken);
    if (owned.length) return owned;
    return createPublicStarterCharacters();
  }

  getCharacter(id, ownerToken = "local", publicMode = false) {
    const list = this.getCharactersForOwner(ownerToken, publicMode);
    return list.find((c) => c.id === id) || list[0] || null;
  }

  getPatternsByIds(ids = []) {
    if (!Array.isArray(ids) || !ids.length) return [];
    const set = new Set(ids);
    return this.state.sharedPatterns.filter((p) => set.has(p.id));
  }

  async saveCharacter(payload, ownerToken = "local", publicMode = false) {
    return this.upsertCharacter(payload, ownerToken, publicMode);
  }

  async upsertCharacter(payload, ownerToken = "local", publicMode = false) {
    const now = new Date().toISOString();
    const existing = payload.id
      ? this.state.characters.find(
          (c) => c.id === payload.id && (!publicMode || c.ownerToken === ownerToken)
        )
      : null;

    const cleanAvatarUrl =
      payload.avatarDataUrl === ""
        ? ""
        : typeof payload.avatarDataUrl === "string" && payload.avatarDataUrl.startsWith("data:image/")
          ? payload.avatarDataUrl.slice(0, 260_000)
          : undefined;

    if (existing) {
      Object.assign(existing, {
        name: String(payload.name || existing.name).trim(),
        handle: String(payload.handle || "").trim(),
        firstPerson: String(payload.firstPerson || "私").trim(),
        tone: String(payload.tone || "").trim(),
        ideology: String(payload.ideology || "").trim(),
        verifiedFacts: String(payload.verifiedFacts || "").trim(),
        ngWords: String(payload.ngWords || "").trim(),
        fixedRules: String(payload.fixedRules || "").trim(),
        sampleWriting: String(payload.sampleWriting ?? existing.sampleWriting ?? "").trim(),
        imageStyleRule: String(payload.imageStyleRule || "").trim(),
        characterVisualNote: String(payload.characterVisualNote ?? existing.characterVisualNote ?? "").trim(),
        ...(cleanAvatarUrl !== undefined ? { avatarDataUrl: cleanAvatarUrl } : {}),
        dmOfferGoal: String(payload.dmOfferGoal ?? existing.dmOfferGoal ?? "").trim(),
        xListUrls: String(payload.xListUrls ?? existing.xListUrls ?? "").trim(),
        watchHandles: String(payload.watchHandles ?? existing.watchHandles ?? "").trim(),
        updatedAt: now,
      });
      await this.save();
      return existing;
    }

    const character = {
      id: `char_${randomUUID().slice(0, 8)}`,
      ownerToken: publicMode ? ownerToken : "local",
      name: String(payload.name || "新規キャラクター").trim(),
      handle: String(payload.handle || "").trim(),
      firstPerson: String(payload.firstPerson || "私").trim(),
      tone: String(payload.tone || "").trim(),
      ideology: String(payload.ideology || "").trim(),
      verifiedFacts: String(payload.verifiedFacts || "").trim(),
      ngWords: String(payload.ngWords || "").trim(),
      fixedRules: String(payload.fixedRules || "").trim(),
      sampleWriting: String(payload.sampleWriting || "").trim(),
      imageStyleRule: String(
        payload.imageStyleRule ||
          "手書きノートまとめ（グラレコ風／白罫線ノート・手書き風マーカー・蛍光ペン・フロー図・赤チェック）。スマホで見やすい余白とコントラスト。不要な章番号を入れない。"
      ).trim(),
      characterVisualNote: String(payload.characterVisualNote || "").trim(),
      avatarDataUrl: cleanAvatarUrl || "",
      dmOfferGoal: String(payload.dmOfferGoal || "").trim(),
      xListUrls: String(payload.xListUrls || "").trim(),
      watchHandles: String(payload.watchHandles || "").trim(),
      createdAt: now,
      updatedAt: now,
    };
    this.state.characters.push(character);
    await this.save();
    return character;
  }

  async deleteCharacter(id, ownerToken = "local", publicMode = false) {
    const visible = this.getCharactersForOwner(ownerToken, publicMode);
    if (visible.length <= 1) {
      throw new Error("最低1つのキャラクターが必要です。");
    }
    this.state.characters = this.state.characters.filter(
      (c) => !(c.id === id && (!publicMode || c.ownerToken === ownerToken))
    );
    await this.save();
  }

  async addPost(payload, ownerToken = "local", publicMode = false, activeGroupId = "") {
    const content = String(payload.content || "").trim();
    if (!content) throw new Error("本文を入力してください。");
    const effOwner = publicMode ? ownerToken : "local";
    const effGroup = this.resolveEffectiveGroupId(payload.groupId ?? activeGroupId, effOwner, publicMode);
    const visibility = normalizeItemVisibility(payload.visibility, "group");
    const mediaType = payload.mediaType === "article" ? "article" : "post";
    const defaultSub = mediaType === "article" ? "𝕏記事" : "短文ポスト";
    const subType = String(payload.subType || payload.category || defaultSub).trim();
    const twoAxisAnalysis = normalizeTwoAxisAnalysis(payload.twoAxisAnalysis || null);
    const charName = (this.state.characters || []).find((c) => c.id === payload.characterId)?.name || "";
    const authorName = this.resolveMemberDisplayName(effOwner, publicMode, effGroup, payload.authorName || charName);

    const post = {
      id: `post_${randomUUID().slice(0, 8)}`,
      ownerToken: effOwner,
      groupId: visibility === "private" ? "" : effGroup,
      visibility,
      authorName,
      characterId: String(payload.characterId || ""),
      mediaType,
      subType,
      outcome: ["buzz", "flop", "normal", "draft"].includes(payload.outcome) ? payload.outcome : "normal",
      category: subType,
      title: String(payload.title || extractFirstHeadingOrLine(content)).trim(),
      content,
      impressions: Number(payload.impressions) || 0,
      likes: Number(payload.likes) || 0,
      bookmarks: Number(payload.bookmarks) || 0,
      memo: String(payload.memo || "").trim(),
      twoAxisAnalysis: twoAxisAnalysis || null,
      createdAt: new Date().toISOString(),
    };
    this.state.posts.unshift(post);
    await this.save();
    return post;
  }

  async updatePost(id, payload, ownerToken = "local", publicMode = false, activeGroupId = "") {
    const effOwner = publicMode ? ownerToken : "local";
    const post = this.state.posts.find((p) => p.id === id && (!publicMode || p.ownerToken === effOwner));
    if (!post) throw new Error("対象の投稿・記事が見つかりません（自分の投稿のみ編集できます）。");
    if (typeof payload.characterId === "string" && payload.characterId) post.characterId = payload.characterId;
    if (payload.mediaType === "article" || payload.mediaType === "post") post.mediaType = payload.mediaType;
    if (typeof payload.subType === "string" && payload.subType.trim()) {
      post.subType = payload.subType.trim();
      post.category = post.subType;
    }
    if (["buzz", "flop", "normal", "draft"].includes(payload.outcome)) post.outcome = payload.outcome;
    if (payload.visibility !== undefined) {
      post.visibility = normalizeItemVisibility(payload.visibility, post.visibility || "group");
      const effGroup = this.resolveEffectiveGroupId(payload.groupId ?? activeGroupId ?? post.groupId, effOwner, publicMode);
      post.groupId = post.visibility === "private" ? "" : effGroup || post.groupId || "";
    }
    if (typeof payload.content === "string" && payload.content.trim()) {
      post.content = payload.content.trim();
      post.title = String(payload.title || extractFirstHeadingOrLine(post.content)).trim();
    }
    if (payload.impressions !== undefined) post.impressions = Number(payload.impressions) || 0;
    if (payload.likes !== undefined) post.likes = Number(payload.likes) || 0;
    if (typeof payload.memo === "string") post.memo = payload.memo.trim();
    if (payload.twoAxisAnalysis !== undefined) {
      post.twoAxisAnalysis = normalizeTwoAxisAnalysis(payload.twoAxisAnalysis) || post.twoAxisAnalysis || null;
    }
    post.updatedAt = new Date().toISOString();
    await this.save();
    return post;
  }

  async deletePost(id, ownerToken = "local", publicMode = false) {
    this.state.posts = this.state.posts.filter((p) => !(p.id === id && (!publicMode || p.ownerToken === ownerToken)));
    await this.save();
  }

  getRevisionsForScope(ownerToken = "local", publicMode = false, activeGroupId = "") {
    const effOwner = publicMode ? ownerToken : "local";
    const effGroup = this.resolveEffectiveGroupId(activeGroupId, effOwner, publicMode);
    const memberDir = this.getGroupMemberDirectory(effGroup, effOwner, publicMode);
    return (this.state.revisions || [])
      .filter((r) =>
        canViewScopedRecord(r, {
          requesterOwner: effOwner,
          publicMode,
          activeGroupId: effGroup,
          memberTokenSet: memberDir?.tokenSet || null,
        })
      )
      .map((r) =>
        decorateSharedRecordForClient(r, {
          requesterOwner: effOwner,
          publicMode,
          memberDir,
        })
      );
  }

  async addRevision(payload, ownerToken = "local", publicMode = false, activeGroupId = "") {
    const after = String(payload.after || "").trim();
    if (!after) throw new Error("覚えておきたいルール・修正後の表現を入力してください。");
    const before = String(payload.before || "").trim();
    const effOwner = publicMode ? ownerToken : "local";
    const effGroup = this.resolveEffectiveGroupId(payload.groupId ?? activeGroupId, effOwner, publicMode);
    const visibility = payload.syncToGroup === false ? "private" : normalizeItemVisibility(payload.visibility, "group");
    const authorName = this.resolveMemberDisplayName(effOwner, publicMode, effGroup, payload.authorName || "");
    const rev = {
      id: `rev_${randomUUID().slice(0, 8)}`,
      ownerToken: effOwner,
      groupId: visibility === "private" ? "" : effGroup,
      visibility,
      authorName,
      characterId: String(payload.characterId || ""),
      memoType: String(payload.memoType || (before ? "修正履歴" : "執筆ルール")).trim(),
      targetScope: String(payload.targetScope || "共通").trim(),
      title: String(payload.title || extractFirstHeadingOrLine(after)).trim(),
      before,
      after,
      reason: String(payload.reason || "").trim(),
      tags: Array.isArray(payload.tags)
        ? payload.tags.map(String).filter(Boolean)
        : String(payload.tags || "")
            .split(/[、,/\s]+/)
            .map((s) => s.trim())
            .filter(Boolean),
      createdAt: new Date().toISOString(),
    };
    this.state.revisions.unshift(rev);
    await this.save();
    return rev;
  }

  async updateRevision(id, payload, ownerToken = "local", publicMode = false, activeGroupId = "") {
    const effOwner = publicMode ? ownerToken : "local";
    const memberGroupIds = new Set(this.listGroupsForOwner(effOwner, publicMode).map((g) => g.id));
    const rev = this.state.revisions.find(
      (r) =>
        r.id === id &&
        (!publicMode || r.ownerToken === effOwner || (r.groupId && memberGroupIds.has(r.groupId)))
    );
    if (!rev) throw new Error("学習メモが見つかりません。");
    if (typeof payload.characterId === "string") rev.characterId = payload.characterId;
    if (typeof payload.memoType === "string") rev.memoType = payload.memoType.trim();
    if (typeof payload.targetScope === "string") rev.targetScope = payload.targetScope.trim();
    if (typeof payload.title === "string") rev.title = payload.title.trim();
    if (typeof payload.before === "string") rev.before = payload.before.trim();
    if (typeof payload.after === "string" && payload.after.trim()) {
      rev.after = payload.after.trim();
      if (!payload.title) rev.title = extractFirstHeadingOrLine(rev.after);
    }
    if (typeof payload.reason === "string") rev.reason = payload.reason.trim();
    if (payload.visibility !== undefined && (!publicMode || rev.ownerToken === effOwner)) {
      rev.visibility = normalizeItemVisibility(payload.visibility, rev.visibility || "group");
      const effGroup = this.resolveEffectiveGroupId(payload.groupId ?? activeGroupId ?? rev.groupId, effOwner, publicMode);
      rev.groupId = rev.visibility === "private" ? "" : effGroup || rev.groupId || "";
    }
    rev.updatedAt = new Date().toISOString();
    await this.save();
    return rev;
  }

  async deleteRevision(id, ownerToken = "local", publicMode = false) {
    const effOwner = publicMode ? ownerToken : "local";
    const memberGroupIds = new Set(this.listGroupsForOwner(effOwner, publicMode).map((g) => g.id));
    this.state.revisions = this.state.revisions.filter(
      (r) =>
        !(
          r.id === id &&
          (!publicMode || r.ownerToken === effOwner || (r.groupId && memberGroupIds.has(r.groupId)))
        )
    );
    await this.save();
  }

  async addSharedPattern(payload) {
    const now = new Date().toISOString();
    const samplePost = String(payload.samplePost || payload.template || "").trim();
    const firstLine = String(
      payload.firstLine || extractFirstHeadingOrLine(samplePost || payload.hookFormula || payload.title)
    ).trim();
    const visibility = normalizeItemVisibility(payload.visibility, "group");
    const rawGroupId = visibility === "private" ? "" : String(payload.groupId || "").trim();
    const pattern = {
      id: `pat_${randomUUID().slice(0, 8)}`,
      ownerToken: String(payload.ownerToken || "local"),
      groupId: rawGroupId,
      visibility,
      authorName: String(payload.authorName || "").trim(),
      targetType: payload.targetType === "article" ? "article" : "post",
      firstLine,
      samplePost,
      title: String(payload.title || firstLine.slice(0, 26)).trim(),
      routeId: String(payload.routeId || "attention").trim(),
      hookFormula: String(payload.hookFormula || "").trim(),
      rhythmRule: String(payload.rhythmRule || "1行目断言・短文改行と空行で視線を落とす").trim(),
      structure: String(payload.structure || "").trim(),
      whyItWorked: String(payload.whyItWorked || "").trim(),
      template: String(payload.template || samplePost).trim(),
      sourceHandle: String(payload.sourceHandle || "").trim(),
      sourceNote: String(payload.sourceNote || "バズ投稿ストック").trim(),
      twoAxisAnalysis: normalizeTwoAxisAnalysis(payload.twoAxisAnalysis || null),
      useCount: Number(payload.useCount) || 1,
      autoExtracted: Boolean(payload.autoExtracted),
      createdAt: now,
      lastUsedAt: now,
    };
    if (!pattern.samplePost && !pattern.template && !pattern.structure) {
      throw new Error("見本ポストまたは骨格テンプレートを入力してください。");
    }
    this.state.sharedPatterns.unshift(pattern);
    await this.save();
    return pattern;
  }

  /**
   * 生成完了時に「1行目（firstLine）＋全文見本（samplePost）＋骨格テンプレ」を自動でストックする。
   */
  async ingestExtractedPatterns(candidates = [], options = {}) {
    const defaultTargetType = options.targetType === "article" ? "article" : "post";
    const defaultRouteId = options.routeId || "attention";
    const sourceNote = options.sourceNote || "生成時に自動ストック";
    const effOwner = String(options.ownerToken || "local");
    const effGroupId = String(options.groupId || "").trim();
    const usedIds = Array.isArray(options.selectedPatternIds) ? options.selectedPatternIds : [];
    const fallbackDrafts = Array.isArray(options.generatedDrafts) ? options.generatedDrafts : [];
    const now = new Date().toISOString();

    for (const id of usedIds) {
      const found = this.state.sharedPatterns.find((p) => p.id === id);
      if (found) {
        found.useCount = (Number(found.useCount) || 1) + 1;
        found.lastUsedAt = now;
      }
    }

    const created = [];
    const updated = [];

    const matchesScope = (p) => {
      const pg = String(p.groupId || "").trim();
      if (effGroupId) return pg === effGroupId;
      if (pg) return false;
      const po = String(p.ownerToken || "local");
      return po === effOwner || po === "public_seed" || po === "local";
    };

    candidates.forEach((raw, idx) => {
      if (!raw || typeof raw !== "object") return;
      const rawFallback = String(fallbackDrafts[idx] || fallbackDrafts[0] || "").trim();
      const fallbackBody =
        defaultTargetType === "article" && rawFallback.length > 650
          ? `${rawFallback.slice(0, 650).trim()}…`
          : rawFallback;
      const samplePost = String(raw.samplePost || fallbackBody || raw.template || "").trim();
      const firstLine = String(
        raw.firstLine || extractFirstHeadingOrLine(samplePost || raw.template || raw.title || "")
      ).trim();
      const structure = String(raw.structure || "").trim();
      const template = String(raw.template || samplePost).trim();
      const title = String(raw.title || firstLine.slice(0, 24)).trim();

      if (!firstLine || (!samplePost && !template && !structure)) return;

      const targetType = raw.targetType === "article" ? "article" : defaultTargetType;
      const existing = this.state.sharedPatterns.find(
        (p) =>
          matchesScope(p) &&
          p.targetType === targetType &&
          (isSameKey(p.firstLine, firstLine) || (title && isSameKey(p.title, title)))
      );

      if (existing) {
        existing.useCount = (Number(existing.useCount) || 1) + 1;
        existing.lastUsedAt = now;
        if (!existing.samplePost && samplePost) existing.samplePost = samplePost;
        if (!existing.firstLine && firstLine) existing.firstLine = firstLine;
        updated.push(existing);
      } else {
        const fresh = {
          id: `pat_${randomUUID().slice(0, 8)}`,
          ownerToken: effOwner,
          groupId: effGroupId,
          targetType,
          firstLine,
          samplePost,
          title,
          routeId: String(raw.routeId || defaultRouteId).trim(),
          hookFormula: String(raw.hookFormula || "").trim(),
          rhythmRule: String(raw.rhythmRule || "1行目断言・2〜3行ごとに空行でテンポを作る").trim(),
          structure,
          whyItWorked: String(raw.whyItWorked || "").trim(),
          template,
          sourceNote,
          useCount: 1,
          autoExtracted: true,
          createdAt: now,
          lastUsedAt: now,
        };
        this.state.sharedPatterns.unshift(fresh);
        created.push(fresh);
      }
    });

    await this.save();
    return { created, updated };
  }

  async updateSharedPattern(id, patch = {}, ownerToken = "local", publicMode = false, activeGroupId = "") {
    const effOwner = publicMode ? ownerToken : "local";
    const effGroup = this.resolveEffectiveGroupId(activeGroupId, effOwner, publicMode);
    const memberGroupIds = new Set(this.listGroupsForOwner(effOwner, publicMode).map((g) => g.id));
    let target = (this.state.sharedPatterns || []).find((p) => p.id === id);
    if (!target) throw new Error("対象のストックが見つかりません。");

    if (publicMode && target.ownerToken === "public_seed") {
      // シード項目のカスタマイズは自分用コピーとして保存
      const cloned = {
        ...target,
        id: `pat_${randomUUID().slice(0, 8)}`,
        ownerToken: effOwner,
        groupId: effGroup,
        createdAt: new Date().toISOString(),
      };
      this.state.sharedPatterns.unshift(cloned);
      target = cloned;
    } else if (publicMode) {
      const canEdit = target.groupId ? memberGroupIds.has(target.groupId) : target.ownerToken === effOwner;
      if (!canEdit) throw new Error("このストックを編集する権限がありません。");
    }

    if (typeof patch.samplePost === "string") {
      target.samplePost = patch.samplePost.trim();
      target.template = typeof patch.template === "string" ? patch.template.trim() : target.samplePost;
    }
    if (typeof patch.firstLine === "string") {
      target.firstLine = patch.firstLine.trim() || extractFirstHeadingOrLine(target.samplePost || target.title);
      target.title = target.firstLine.slice(0, 26);
    }
    if (typeof patch.sourceHandle === "string") target.sourceHandle = patch.sourceHandle.trim();
    if (typeof patch.sourceNote === "string") target.sourceNote = patch.sourceNote.trim();
    if (typeof patch.pinnedTop === "boolean") target.pinnedTop = patch.pinnedTop;
    if (patch.visibility !== undefined && (!publicMode || target.ownerToken === effOwner)) {
      target.visibility = normalizeItemVisibility(patch.visibility, target.visibility || "group");
      target.groupId = target.visibility === "private" ? "" : effGroup || target.groupId || "";
    }
    if (patch.twoAxisAnalysis !== undefined) {
      target.twoAxisAnalysis = normalizeTwoAxisAnalysis(patch.twoAxisAnalysis) || target.twoAxisAnalysis || null;
    }
    target.autoExtracted = false;
    target.lastUsedAt = new Date().toISOString();
    await this.save();
    return target;
  }

  async cleanupAutoPatterns(ownerToken = "local", publicMode = false, activeGroupId = "") {
    const effOwner = publicMode ? ownerToken : "local";
    const memberGroupIds = new Set(this.listGroupsForOwner(effOwner, publicMode).map((g) => g.id));
    const beforeLen = (this.state.sharedPatterns || []).length;
    this.state.sharedPatterns = (this.state.sharedPatterns || []).filter((p) => {
      if (p.pinnedTop) return true;
      const isAuto = Boolean(p.autoExtracted) || /自動保存|自動ストック/.test(String(p.sourceNote || ""));
      if (!isAuto) return true;
      if (!publicMode) return p.groupId ? !memberGroupIds.has(p.groupId) : false;
      if (p.groupId && memberGroupIds.has(p.groupId)) return false;
      if (!p.groupId && p.ownerToken === effOwner) return false;
      return true;
    });
    const removedCount = beforeLen - this.state.sharedPatterns.length;
    if (removedCount > 0) await this.save();
    return removedCount;
  }

  async deleteSharedPattern(id, ownerToken = "local", publicMode = false) {
    const effOwner = publicMode ? ownerToken : "local";
    const memberGroupIds = new Set(this.listGroupsForOwner(effOwner, publicMode).map((g) => g.id));
    this.state.sharedPatterns = this.state.sharedPatterns.filter((p) => {
      if (p.id !== id) return true;
      if (!publicMode) {
        return !p.groupId || memberGroupIds.has(p.groupId) ? false : true;
      }
      if (p.groupId && memberGroupIds.has(p.groupId)) return false;
      if (!p.groupId && p.ownerToken === effOwner) return false;
      return true;
    });
    await this.save();
  }

  async addGeneration(entry) {
    const visibility = normalizeItemVisibility(entry.visibility, "group");
    const record = {
      id: entry.id || `gen_${randomUUID().slice(0, 8)}`,
      createdAt: entry.createdAt || new Date().toISOString(),
      ...entry,
      visibility,
      groupId: visibility === "private" ? "" : String(entry.groupId || "").trim(),
    };
    this.state.generations.unshift(record);
    if (this.state.generations.length > 250) {
      this.state.generations = this.state.generations.slice(0, 250);
    }
    await this.save();
    return record;
  }

  async updateGeneration(id, patch = {}, ownerToken = "local", publicMode = false, activeGroupId = "") {
    const effOwner = publicMode ? ownerToken : "local";
    const gen = this.state.generations.find(
      (g) => g.id === id && (!publicMode || g.ownerToken === effOwner)
    );
    if (!gen) throw new Error("対象の制作履歴が見つかりません（自分の制作履歴のみ編集できます）。");
    gen.result = gen.result || {};
    if (typeof patch.articleMarkdown === "string") {
      gen.result.articleMarkdown = patch.articleMarkdown;
      gen.result.mainDraft = patch.articleMarkdown;
    }
    if (Array.isArray(patch.drafts)) {
      gen.result.drafts = patch.drafts;
      if (patch.drafts[0]?.content) gen.result.mainDraft = patch.drafts[0].content;
    }
    if (Array.isArray(patch.imagePrompts)) {
      gen.result.imagePrompts = patch.imagePrompts;
    }
    if (patch.twoAxisAnalysis !== undefined) {
      const norm2 = normalizeTwoAxisAnalysis(patch.twoAxisAnalysis);
      if (norm2) gen.result.twoAxisAnalysis = norm2;
    }
    if (patch.visibility !== undefined) {
      gen.visibility = normalizeItemVisibility(patch.visibility, gen.visibility || "group");
      const effGroup = this.resolveEffectiveGroupId(patch.groupId ?? activeGroupId ?? gen.groupId, effOwner, publicMode);
      gen.groupId = gen.visibility === "private" ? "" : effGroup || gen.groupId || "";
    }
    if (typeof patch.subType === "string" && patch.subType.trim()) {
      gen.subType = patch.subType.trim();
    }
    gen.updatedAt = new Date().toISOString();
    await this.save();
    return gen;
  }

  async deleteGeneration(id, ownerToken = "local", publicMode = false) {
    this.state.generations = this.state.generations.filter(
      (g) => !(g.id === id && (!publicMode || g.ownerToken === ownerToken))
    );
    await this.save();
  }

  async attachGeneratedImage(generationId, imageRecord) {
    const gen = this.state.generations.find((g) => g.id === generationId);
    if (gen) {
      gen.images = Array.isArray(gen.images) ? gen.images : [];
      gen.images.push(imageRecord);
      await this.save();
    }
    return imageRecord;
  }

  /**
   * DM営業・界隈勧誘カルテ（dmLeads）管理
   */
  getDmLeads(ownerToken = "local", publicMode = false) {
    const list = Array.isArray(this.state.dmLeads) ? this.state.dmLeads : [];
    if (!publicMode) return list;
    return list.filter((l) => l.ownerToken === ownerToken);
  }

  findCrossAccountContacts(handle, ownerToken = "local", publicMode = false) {
    const clean = normalizeXHandle(handle);
    if (!clean) return [];
    const targetTag = `@${clean}`.toLowerCase();
    return this.getDmLeads(ownerToken, publicMode)
      .filter((l) => String(l.handle || "").toLowerCase() === targetTag)
      .map((l) => ({
        leadId: l.id,
        senderCharacterId: l.senderCharacterId,
        senderCharacterName: l.senderCharacterName,
        senderHandle: l.senderHandle,
        status: l.status,
        updatedAt: l.updatedAt,
        contactCount: Array.isArray(l.contactHistory) ? l.contactHistory.length : 0,
      }));
  }

  async upsertDmLead(payload, ownerToken = "local", publicMode = false) {
    const now = new Date().toISOString();
    const effOwner = publicMode ? ownerToken : "local";
    const cleanHandle = normalizeXHandle(payload.handle || payload.targetHandle || "");
    const handleTag = cleanHandle ? `@${cleanHandle}` : String(payload.handle || "名称未設定").trim();
    const senderCharacterId = String(payload.senderCharacterId || "").trim();

    this.state.dmLeads = Array.isArray(this.state.dmLeads) ? this.state.dmLeads : [];
    const existing = this.state.dmLeads.find(
      (l) =>
        (!publicMode || l.ownerToken === effOwner) &&
        cleanHandle &&
        String(l.handle || "").toLowerCase() === handleTag.toLowerCase() &&
        l.senderCharacterId === senderCharacterId
    );

    const analysis = payload.analysis || {};
    if (existing) {
      Object.assign(existing, {
        displayName: String(analysis.displayName || payload.displayName || existing.displayName || "").trim(),
        senderCharacterName: String(payload.senderCharacterName || existing.senderCharacterName || "").trim(),
        senderHandle: String(payload.senderHandle || existing.senderHandle || "").trim(),
        campaignGoal: String(payload.campaignGoal || existing.campaignGoal || "").trim(),
        approachType: String(payload.approachType || existing.approachType || "auto").trim(),
        priorityRank: ["S", "A", "B"].includes(String(analysis.priorityRank || "").toUpperCase())
          ? String(analysis.priorityRank).toUpperCase()
          : existing.priorityRank || "A",
        priorityReason: String(analysis.priorityReason || existing.priorityReason || "").trim(),
        personaSummary: String(analysis.personaSummary || existing.personaSummary || "").trim(),
        buyingTriggers: Array.isArray(analysis.buyingTriggers) ? analysis.buyingTriggers : existing.buyingTriggers || [],
        topHookPosts: Array.isArray(analysis.topHookPosts) ? analysis.topHookPosts : existing.topHookPosts || [],
        strengths: Array.isArray(analysis.strengths) ? analysis.strengths : existing.strengths || [],
        weaknesses: Array.isArray(analysis.weaknesses) ? analysis.weaknesses : existing.weaknesses || [],
        bestAngle: String(analysis.bestAngle || existing.bestAngle || "").trim(),
        recommendedStep: String(analysis.recommendedStep || existing.recommendedStep || "").trim(),
        messages: {
          ...(existing.messages || {}),
          ...(analysis.messages || {}),
        },
        fetchSource: String(payload.fetchSource || existing.fetchSource || "").trim(),
        rawProfile: payload.rawProfile || existing.rawProfile || null,
        updatedAt: now,
      });
      await this.save();
      return existing;
    }

    const lead = {
      id: `lead_${randomUUID().slice(0, 8)}`,
      ownerToken: effOwner,
      handle: handleTag,
      displayName: String(analysis.displayName || payload.displayName || "").trim(),
      senderCharacterId,
      senderCharacterName: String(payload.senderCharacterName || "").trim(),
      senderHandle: String(payload.senderHandle || "").trim(),
      campaignGoal: String(payload.campaignGoal || "").trim(),
      approachType: String(payload.approachType || "auto").trim(),
      status: "uncontacted",
      priorityRank: ["S", "A", "B"].includes(String(analysis.priorityRank || "").toUpperCase())
        ? String(analysis.priorityRank).toUpperCase()
        : "A",
      priorityReason: String(analysis.priorityReason || "").trim(),
      personaSummary: String(analysis.personaSummary || "").trim(),
      buyingTriggers: Array.isArray(analysis.buyingTriggers) ? analysis.buyingTriggers : [],
      topHookPosts: Array.isArray(analysis.topHookPosts) ? analysis.topHookPosts : [],
      strengths: Array.isArray(analysis.strengths) ? analysis.strengths : [],
      weaknesses: Array.isArray(analysis.weaknesses) ? analysis.weaknesses : [],
      bestAngle: String(analysis.bestAngle || "").trim(),
      recommendedStep: String(analysis.recommendedStep || "").trim(),
      messages: {
        publicReplyToWarmUp: String(analysis.messages?.publicReplyToWarmUp || "").trim(),
        communityInviteDm: String(analysis.messages?.communityInviteDm || "").trim(),
        salesPitchDm: String(analysis.messages?.salesPitchDm || "").trim(),
        followUpDm: String(analysis.messages?.followUpDm || "").trim(),
        closingOfferDm: String(analysis.messages?.closingOfferDm || "").trim(),
      },
      memo: String(payload.memo || "").trim(),
      contactHistory: [],
      fetchSource: String(payload.fetchSource || "").trim(),
      rawProfile: payload.rawProfile || null,
      createdAt: now,
      updatedAt: now,
    };
    this.state.dmLeads.unshift(lead);
    await this.save();
    return lead;
  }

  async updateDmLead(id, patch = {}, ownerToken = "local", publicMode = false) {
    this.state.dmLeads = Array.isArray(this.state.dmLeads) ? this.state.dmLeads : [];
    const lead = this.state.dmLeads.find((l) => l.id === id && (!publicMode || l.ownerToken === ownerToken));
    if (!lead) throw new Error("対象の営業カルテが見つかりません。");

    if (typeof patch.status === "string" && patch.status.trim()) {
      lead.status = patch.status.trim();
    }
    if (typeof patch.priorityRank === "string" && ["S", "A", "B"].includes(patch.priorityRank.toUpperCase())) {
      lead.priorityRank = patch.priorityRank.toUpperCase();
    }
    if (patch.messages && typeof patch.messages === "object") {
      lead.messages = { ...(lead.messages || {}), ...patch.messages };
    }
    if (typeof patch.memo === "string") {
      lead.memo = patch.memo.trim();
    }
    if (patch.contactEntry && typeof patch.contactEntry === "object") {
      lead.contactHistory = Array.isArray(lead.contactHistory) ? lead.contactHistory : [];
      lead.contactHistory.unshift({
        at: new Date().toISOString(),
        action: String(patch.contactEntry.action || "dm_sent"),
        senderCharacterId: String(patch.contactEntry.senderCharacterId || lead.senderCharacterId || ""),
        senderCharacterName: String(patch.contactEntry.senderCharacterName || lead.senderCharacterName || ""),
        senderHandle: String(patch.contactEntry.senderHandle || lead.senderHandle || ""),
        note: String(patch.contactEntry.note || "").slice(0, 200),
      });
    }
    lead.updatedAt = new Date().toISOString();
    await this.save();
    return lead;
  }

  async deleteDmLead(id, ownerToken = "local", publicMode = false) {
    this.state.dmLeads = (this.state.dmLeads || []).filter(
      (l) => !(l.id === id && (!publicMode || l.ownerToken === ownerToken))
    );
    await this.save();
  }

  /**
   * X OAuth 2.0 暗号化接続情報の管理（クライアントにはメタ情報のみ返す）
   */
  listPublicXConnections(ownerToken = "local", publicMode = false) {
    const list = Array.isArray(this.state.xConnections) ? this.state.xConnections : [];
    return list
      .filter((c) => !publicMode || c.ownerToken === ownerToken)
      .map((c) => ({
        characterId: c.characterId,
        xUsername: c.xUsername || "",
        xName: c.xName || "",
        xAvatar: c.xAvatar || "",
        connectedAt: c.connectedAt || c.updatedAt || "",
      }));
  }

  getXConnectionRecord(characterId, ownerToken = "local", publicMode = false) {
    const list = Array.isArray(this.state.xConnections) ? this.state.xConnections : [];
    return (
      list.find((c) => c.characterId === characterId && (!publicMode || c.ownerToken === ownerToken)) || null
    );
  }

  async saveXConnection({ ownerToken = "local", characterId, encryptedJson, meta = {} }, publicMode = false) {
    const effOwner = publicMode ? ownerToken : "local";
    const now = new Date().toISOString();
    this.state.xConnections = Array.isArray(this.state.xConnections) ? this.state.xConnections : [];
    const idx = this.state.xConnections.findIndex(
      (c) => c.characterId === characterId && (!publicMode || c.ownerToken === effOwner)
    );
    const record = {
      id: idx >= 0 ? this.state.xConnections[idx].id : `xconn_${randomUUID().slice(0, 8)}`,
      ownerToken: effOwner,
      characterId,
      xUsername: String(meta.xUsername || ""),
      xName: String(meta.xName || ""),
      xAvatar: String(meta.xAvatar || ""),
      encryptedJson,
      connectedAt: meta.connectedAt || now,
      updatedAt: now,
    };
    if (idx >= 0) this.state.xConnections[idx] = record;
    else this.state.xConnections.push(record);
    await this.save();
    return record;
  }

  async deleteXConnection(characterId, ownerToken = "local", publicMode = false) {
    this.state.xConnections = (this.state.xConnections || []).filter(
      (c) => !(c.characterId === characterId && (!publicMode || c.ownerToken === ownerToken))
    );
    await this.save();
  }

  /**
   * グループ閉域共有・動的ナレッジ資産・日次ログ管理
   */
  isGroupMember(groupId, ownerToken = "local", publicMode = false) {
    const gid = String(groupId || "").trim();
    if (!gid) return false;
    const effOwner = publicMode ? ownerToken : "local";
    const members = Array.isArray(this.state.groupMembers) ? this.state.groupMembers : [];
    return members.some((m) => m.groupId === gid && m.ownerToken === effOwner);
  }

  resolveEffectiveGroupId(requestedGroupId, ownerToken = "local", publicMode = false) {
    const gid = String(requestedGroupId || "").trim();
    if (!gid || gid === "personal") return "";
    return this.isGroupMember(gid, ownerToken, publicMode) ? gid : "";
  }

  listGroupsForOwner(ownerToken = "local", publicMode = false) {
    const effOwner = publicMode ? ownerToken : "local";
    const groups = Array.isArray(this.state.groups) ? this.state.groups : [];
    const members = Array.isArray(this.state.groupMembers) ? this.state.groupMembers : [];
    const myGroupIds = new Set(members.filter((m) => m.ownerToken === effOwner).map((m) => m.groupId));
    return groups
      .filter((g) => myGroupIds.has(g.id))
      .map((g) => {
        const gMembers = members.filter((m) => m.groupId === g.id);
        const me = gMembers.find((m) => m.ownerToken === effOwner);
        return {
          id: g.id,
          name: g.name,
          inviteCode: g.inviteCode,
          createdAt: g.createdAt,
          isOwner: g.ownerToken === effOwner || me?.role === "owner",
          myRole: me?.role || "member",
          memberCount: gMembers.length,
          members: gMembers.map((m) => ({
            displayName: m.displayName || "メンバー",
            role: m.role || "member",
            joinedAt: m.joinedAt,
            isSelf: m.ownerToken === effOwner,
          })),
        };
      });
  }

  async createGroup({ name, ownerToken = "local", displayName = "", publicMode = false }) {
    const cleanName = String(name || "").trim();
    if (!cleanName) throw new Error("グループ名を入力してください。");
    const effOwner = publicMode ? ownerToken : "local";
    const now = new Date().toISOString();
    this.state.groups = Array.isArray(this.state.groups) ? this.state.groups : [];
    this.state.groupMembers = Array.isArray(this.state.groupMembers) ? this.state.groupMembers : [];

    let inviteCode = generateInviteCode();
    while (this.state.groups.some((g) => g.inviteCode === inviteCode)) {
      inviteCode = generateInviteCode();
    }
    const group = {
      id: `grp_${randomUUID().slice(0, 8)}`,
      name: cleanName.slice(0, 40),
      inviteCode,
      ownerToken: effOwner,
      createdAt: now,
    };
    this.state.groups.unshift(group);
    this.state.groupMembers.push({
      groupId: group.id,
      ownerToken: effOwner,
      displayName: String(displayName || (publicMode ? "作成者" : "織田さん")).trim().slice(0, 30),
      role: "owner",
      joinedAt: now,
    });
    await this.save();
    return group;
  }

  async joinGroupByCode({ inviteCode, ownerToken = "local", displayName = "", publicMode = false }) {
    const normCode = normalizeInviteCode(inviteCode);
    if (!normCode || normCode.length < 6) throw new Error("有効な招待コードを入力してください。");
    const effOwner = publicMode ? ownerToken : "local";
    this.state.groups = Array.isArray(this.state.groups) ? this.state.groups : [];
    this.state.groupMembers = Array.isArray(this.state.groupMembers) ? this.state.groupMembers : [];

    const group = this.state.groups.find((g) => normalizeInviteCode(g.inviteCode) === normCode);
    if (!group) throw new Error("招待コードに一致するグループが見つかりません。");

    const already = this.state.groupMembers.find((m) => m.groupId === group.id && m.ownerToken === effOwner);
    if (!already) {
      this.state.groupMembers.push({
        groupId: group.id,
        ownerToken: effOwner,
        displayName: String(displayName || "メンバー").trim().slice(0, 30),
        role: "member",
        joinedAt: new Date().toISOString(),
      });
      await this.save();
    }
    return group;
  }

  async leaveGroup({ groupId, ownerToken = "local", publicMode = false }) {
    const gid = String(groupId || "").trim();
    const effOwner = publicMode ? ownerToken : "local";
    this.state.groupMembers = (this.state.groupMembers || []).filter(
      (m) => !(m.groupId === gid && m.ownerToken === effOwner)
    );
    const remaining = this.state.groupMembers.filter((m) => m.groupId === gid);
    if (remaining.length === 0) {
      this.state.groups = (this.state.groups || []).filter((g) => g.id !== gid);
    } else {
      const group = (this.state.groups || []).find((g) => g.id === gid);
      if (group && group.ownerToken === effOwner) {
        group.ownerToken = remaining[0].ownerToken;
        remaining[0].role = "owner";
      }
    }
    await this.save();
  }

  async rotateGroupInviteCode({ groupId, ownerToken = "local", publicMode = false }) {
    const gid = String(groupId || "").trim();
    const effOwner = publicMode ? ownerToken : "local";
    const group = (this.state.groups || []).find((g) => g.id === gid);
    if (!group) throw new Error("グループが見つかりません。");
    const member = (this.state.groupMembers || []).find((m) => m.groupId === gid && m.ownerToken === effOwner);
    const isOwner = group.ownerToken === effOwner || member?.role === "owner";
    if (!isOwner) {
      const err = new Error("招待コードの再発行はグループ作成者のみ実行できます。");
      err.status = 403;
      throw err;
    }
    let nextCode = generateInviteCode();
    while (this.state.groups.some((g) => g.inviteCode === nextCode)) {
      nextCode = generateInviteCode();
    }
    group.inviteCode = nextCode;
    await this.save();
    return group;
  }

  async updateGroupMemberName({ groupId, ownerToken = "local", publicMode = false, isAdmin = false, displayName = "", memberKey = "" }) {
    const gid = String(groupId || "").trim();
    const cleanName = String(displayName || "").trim().slice(0, 30);
    if (!gid) throw new Error("グループIDが不正です。");
    if (!cleanName) throw new Error("表示名を入力してください。");
    const effOwner = publicMode ? ownerToken : "local";
    const group = (this.state.groups || []).find((g) => g.id === gid);
    if (!group) throw new Error("グループが見つかりません。");
    const gMembers = (this.state.groupMembers || [])
      .filter((m) => m.groupId === gid)
      .sort(
        (a, b) =>
          (a.role === "owner" ? 0 : 1) - (b.role === "owner" ? 0 : 1) ||
          String(a.joinedAt || "").localeCompare(String(b.joinedAt || ""))
      );
    const me = gMembers.find((m) => m.ownerToken === effOwner);
    if (!me && !isAdmin) {
      const err = new Error("このグループのメンバーのみ変更できます。");
      err.status = 403;
      throw err;
    }
    let target = me;
    if (memberKey && (me?.role === "owner" || group.ownerToken === effOwner || isAdmin)) {
      const idx = Number(String(memberKey).replace(/^m_/, ""));
      if (Number.isInteger(idx) && gMembers[idx]) target = gMembers[idx];
    }
    if (!target) throw new Error("対象メンバーが見つかりません。");
    target.displayName = cleanName;
    await this.save();
    return { ok: true, displayName: cleanName };
  }

  getGroupMemberDailyReport({ groupId, ownerToken = "local", publicMode = false, isAdmin = false, targetDate = "", daysLimit = 14 }) {
    const gid = String(groupId || "").trim();
    const effOwner = publicMode ? ownerToken : "local";
    const group = (this.state.groups || []).find((g) => g.id === gid);
    if (!group) {
      const err = new Error("グループが見つかりません。");
      err.status = 404;
      throw err;
    }
    const gMembers = (this.state.groupMembers || []).filter((m) => m.groupId === gid);
    const isMember = gMembers.some((m) => m.ownerToken === effOwner);
    if (!isMember && !isAdmin) {
      const err = new Error("このグループの参加メンバーのみ閲覧できます。");
      err.status = 403;
      throw err;
    }
    const tokenSet = new Set(gMembers.map((m) => m.ownerToken));
    return buildGroupMemberDailyReport({
      group,
      members: gMembers,
      requesterOwner: effOwner,
      targetDate,
      daysLimit,
      generations: (this.state.generations || []).filter((x) => tokenSet.has(x.ownerToken || "local")),
      posts: (this.state.posts || []).filter((x) => tokenSet.has(x.ownerToken || "local")),
      sharedPatterns: (this.state.sharedPatterns || []).filter(
        (x) => x.ownerToken !== "public_seed" && (x.groupId === gid || tokenSet.has(x.ownerToken || "local"))
      ),
      revisions: (this.state.revisions || []).filter((x) => x.groupId === gid || tokenSet.has(x.ownerToken || "local")),
      corpusItems: (this.state.corpusItems || []).filter((x) => x.groupId === gid || tokenSet.has(x.ownerToken || "local")),
      knowledgeAssets: (this.state.knowledgeAssets || []).filter(
        (x) =>
          (x.scopeType === "group" && x.scopeId === gid) ||
          (x.scopeType === "personal" && tokenSet.has(x.scopeId || x.ownerToken || "local"))
      ),
      dailyLogs: (this.state.dailyLogs || []).filter((x) => tokenSet.has(x.ownerToken || "local")),
      dmLeads: (this.state.dmLeads || []).filter((x) => tokenSet.has(x.ownerToken || "local")),
    });
  }

  getPatternsForScope(ownerToken = "local", publicMode = false, activeGroupId = "") {
    const effOwner = publicMode ? ownerToken : "local";
    const effGroup = this.resolveEffectiveGroupId(activeGroupId, effOwner, publicMode);
    const memberDir = this.getGroupMemberDirectory(effGroup, effOwner, publicMode);
    return (this.state.sharedPatterns || [])
      .filter((p) =>
        canViewScopedRecord(p, {
          requesterOwner: effOwner,
          publicMode,
          activeGroupId: effGroup,
          memberTokenSet: memberDir?.tokenSet || null,
        })
      )
      .map((p) =>
        decorateSharedRecordForClient(p, {
          requesterOwner: effOwner,
          publicMode,
          memberDir,
        })
      )
      .sort((a, b) => Number(Boolean(b.pinnedTop)) - Number(Boolean(a.pinnedTop)));
  }

  listKnowledgeAssets({ ownerToken = "local", publicMode = false, activeGroupId = "" } = {}) {
    const effOwner = publicMode ? ownerToken : "local";
    const effGroup = this.resolveEffectiveGroupId(activeGroupId, effOwner, publicMode);
    const memberDir = this.getGroupMemberDirectory(effGroup, effOwner, publicMode);
    const scopeType = effGroup ? "group" : "personal";
    const scopeId = effGroup || effOwner;
    return (this.state.knowledgeAssets || [])
      .filter((a) => a.scopeType === scopeType && a.scopeId === scopeId)
      .map((a) =>
        decorateSharedRecordForClient(a, {
          requesterOwner: effOwner,
          publicMode,
          memberDir,
          fallbackAuthorName: a.authorName || "",
        })
      )
      .sort((a, b) => {
        const diff = (Number(b.useCount) || 1) - (Number(a.useCount) || 1);
        if (diff !== 0) return diff;
        return String(b.lastUsedAt || "").localeCompare(String(a.lastUsedAt || ""));
      });
  }

  async ingestKnowledgeAssets(items = [], { ownerToken = "local", publicMode = false, groupId = "", authorName = "" } = {}) {
    const effOwner = publicMode ? ownerToken : "local";
    const effGroup = this.resolveEffectiveGroupId(groupId, effOwner, publicMode);
    const scopeType = effGroup ? "group" : "personal";
    const scopeId = effGroup || effOwner;
    const now = new Date().toISOString();
    this.state.knowledgeAssets = Array.isArray(this.state.knowledgeAssets) ? this.state.knowledgeAssets : [];

    const created = [];
    const updated = [];

    for (const raw of items || []) {
      if (!raw || !raw.text) continue;
      const kind = ["keyword", "expression", "knowledge_log", "watch_account"].includes(raw.kind)
        ? raw.kind
        : "keyword";
      const cleanText =
        kind === "watch_account"
          ? `@${String(raw.text).trim().replace(/^@+/, "")}`
          : String(raw.text).trim();
      if (!cleanText || cleanText === "@") continue;
      const normKey = normalizeAssetKey(kind, cleanText);
      if (normKey.endsWith("::")) continue;

      const existing = this.state.knowledgeAssets.find(
        (a) => a.scopeType === scopeType && a.scopeId === scopeId && a.normKey === normKey
      );
      if (existing) {
        existing.useCount = (Number(existing.useCount) || 1) + 1;
        existing.lastUsedAt = now;
        if (!existing.why && raw.why) existing.why = String(raw.why).trim();
        if (!existing.example && raw.example) existing.example = String(raw.example).trim();
        updated.push(existing);
      } else {
        const asset = {
          id: `ka_${randomUUID().slice(0, 8)}`,
          scopeType,
          scopeId,
          ownerToken: effOwner,
          kind,
          normKey,
          text: cleanText,
          category: String(raw.category || "").trim(),
          why: String(raw.why || "").trim(),
          example: String(raw.example || "").trim(),
          authorName: String(raw.authorName || authorName || "").trim(),
          sourceMode: String(raw.sourceMode || "").trim(),
          useCount: 1,
          createdAt: now,
          lastUsedAt: now,
        };
        this.state.knowledgeAssets.unshift(asset);
        created.push(asset);
      }
    }

    if (created.length || updated.length) {
      await this.save();
    }
    return { created, updated };
  }

  async deleteKnowledgeAsset(id, { ownerToken = "local", publicMode = false } = {}) {
    const effOwner = publicMode ? ownerToken : "local";
    const memberGroupIds = new Set(this.listGroupsForOwner(effOwner, publicMode).map((g) => g.id));
    this.state.knowledgeAssets = (this.state.knowledgeAssets || []).filter((a) => {
      if (a.id !== id) return true;
      if (a.scopeType === "group" && memberGroupIds.has(a.scopeId)) return false;
      if (a.scopeType === "personal" && a.scopeId === effOwner) return false;
      return true;
    });
    await this.save();
  }

  getDailyLog(ownerToken = "local", publicMode = false, dateKey = getJstDateKey()) {
    const effOwner = publicMode ? ownerToken : "local";
    const logs = Array.isArray(this.state.dailyLogs) ? this.state.dailyLogs : [];
    const found = logs.find((l) => l.ownerToken === effOwner && l.dateKey === dateKey);
    return (
      found || {
        id: `dlog_${effOwner}_${dateKey}`,
        ownerToken: effOwner,
        dateKey,
        museMorning: 0,
        museNoon: 0,
        museNight: 0,
        note: "",
        updatedAt: new Date().toISOString(),
      }
    );
  }

  async upsertDailyLog(ownerToken = "local", publicMode = false, patch = {}) {
    const effOwner = publicMode ? ownerToken : "local";
    const dateKey = String(patch.dateKey || getJstDateKey()).trim();
    const now = new Date().toISOString();
    this.state.dailyLogs = Array.isArray(this.state.dailyLogs) ? this.state.dailyLogs : [];
    let existing = this.state.dailyLogs.find((l) => l.ownerToken === effOwner && l.dateKey === dateKey);
    if (!existing) {
      existing = {
        id: `dlog_${effOwner}_${dateKey}`,
        ownerToken: effOwner,
        dateKey,
        museMorning: 0,
        museNoon: 0,
        museNight: 0,
        note: "",
        updatedAt: now,
      };
      this.state.dailyLogs.unshift(existing);
    }
    if (patch.museMorning !== undefined) existing.museMorning = Math.max(0, Number(patch.museMorning) || 0);
    if (patch.museNoon !== undefined) existing.museNoon = Math.max(0, Number(patch.museNoon) || 0);
    if (patch.museNight !== undefined) existing.museNight = Math.max(0, Number(patch.museNight) || 0);
    if (typeof patch.note === "string") existing.note = patch.note.trim();
    existing.updatedAt = now;
    await this.save();
    return existing;
  }

  // ==================== 素材データベース（corpusItems） ====================
  getAllScopedCorpusItems({ ownerToken = "local", publicMode = false, activeGroupId = "" } = {}) {
    const effOwner = publicMode ? ownerToken : "local";
    const effGroup = this.resolveEffectiveGroupId(activeGroupId, effOwner, publicMode);
    const memberDir = this.getGroupMemberDirectory(effGroup, effOwner, publicMode);
    const list = Array.isArray(this.state.corpusItems) ? this.state.corpusItems : [];
    return list
      .filter((c) =>
        canViewScopedRecord(c, {
          requesterOwner: effOwner,
          publicMode,
          activeGroupId: effGroup,
          memberTokenSet: memberDir?.tokenSet || null,
        })
      )
      .map((c) =>
        decorateSharedRecordForClient(c, {
          requesterOwner: effOwner,
          publicMode,
          memberDir,
          fallbackAuthorName: c.authorName || "",
        })
      );
  }

  queryCorpusItems({
    ownerToken = "local",
    publicMode = false,
    activeGroupId = "",
    q = "",
    type = "all",
    funnel = "all",
    member = "all",
    visibility = "all",
    hasDerivatives = false,
    limit = 120,
    offset = 0,
  } = {}) {
    const scoped = this.getAllScopedCorpusItems({ ownerToken, publicMode, activeGroupId });
    return filterCorpusItems(scoped, { q, type, funnel, member, visibility, hasDerivatives, limit, offset });
  }

  async importCorpusItems(rawItems = [], { ownerToken = "local", publicMode = false, activeGroupId = "" } = {}) {
    const effOwner = publicMode ? ownerToken : "local";
    const groupScope = activeGroupId || "";
    this.state.corpusItems = Array.isArray(this.state.corpusItems) ? this.state.corpusItems : [];

    const scopedList = this.getAllScopedCorpusItems({ ownerToken: effOwner, publicMode, activeGroupId: groupScope });
    const byOrigKey = new Map();
    for (const item of scopedList) {
      const k = String(item.originalText || "").trim().slice(0, 180);
      if (k) byOrigKey.set(k, item);
    }

    let addedCount = 0;
    let updatedCount = 0;
    const now = new Date().toISOString();

    for (const raw of rawItems || []) {
      const normalized = normalizeCorpusItem(raw, { ownerToken: effOwner, groupId: groupScope });
      if (!normalized.originalText) continue;
      const origKey = normalized.originalText.slice(0, 180);
      const existing = byOrigKey.get(origKey);

      if (existing) {
        existing.analysis = {
          whatWorked: normalized.analysis.whatWorked || existing.analysis?.whatWorked || "",
          buzzFactor: normalized.analysis.buzzFactor || existing.analysis?.buzzFactor || "",
          growthPoint: normalized.analysis.growthPoint || existing.analysis?.growthPoint || "",
          hookType: normalized.analysis.hookType || existing.analysis?.hookType || "",
          targetEmotion: normalized.analysis.targetEmotion || existing.analysis?.targetEmotion || "",
        };
        if (normalized.funnelFit !== "all") existing.funnelFit = normalized.funnelFit;
        if (normalized.tags.length) {
          existing.tags = [...new Set([...(existing.tags || []), ...normalized.tags])].slice(0, 15);
        }
        const existingDerivs = Array.isArray(existing.derivatives) ? [...existing.derivatives] : [];
        const seenDrv = new Set(existingDerivs.map((d) => String(d.text || "").slice(0, 120)));
        for (const d of normalized.derivatives || []) {
          const dk = String(d.text || "").slice(0, 120);
          if (!dk || seenDrv.has(dk)) continue;
          seenDrv.add(dk);
          existingDerivs.push(d);
        }
        existing.derivatives = existingDerivs.slice(0, 30);
        existing.metrics = {
          impressions: normalized.metrics.impressions ?? existing.metrics?.impressions ?? null,
          likes: normalized.metrics.likes ?? existing.metrics?.likes ?? null,
          reposts: normalized.metrics.reposts ?? existing.metrics?.reposts ?? null,
          bookmarks: normalized.metrics.bookmarks ?? existing.metrics?.bookmarks ?? null,
          note: normalized.metrics.note || existing.metrics?.note || "",
        };
        existing.updatedAt = now;
        const refreshed = normalizeCorpusItem(existing, { ownerToken: effOwner, groupId: groupScope });
        Object.assign(existing, refreshed);
        updatedCount += 1;
      } else {
        this.state.corpusItems.unshift(normalized);
        byOrigKey.set(origKey, normalized);
        addedCount += 1;
      }
    }

    await this.save();
    return {
      addedCount,
      updatedCount,
      totalCount: this.getAllScopedCorpusItems({ ownerToken: effOwner, publicMode, activeGroupId: groupScope }).length,
    };
  }

  async upsertCorpusItem(payload = {}, { ownerToken = "local", publicMode = false, activeGroupId = "" } = {}) {
    const effOwner = publicMode ? ownerToken : "local";
    const effGroup = this.resolveEffectiveGroupId(payload.groupId ?? activeGroupId, effOwner, publicMode);
    const memberDir = this.getGroupMemberDirectory(effGroup, effOwner, publicMode);
    this.state.corpusItems = Array.isArray(this.state.corpusItems) ? this.state.corpusItems : [];
    const existing = payload.id
      ? this.state.corpusItems.find(
          (c) =>
            c.id === payload.id &&
            canViewScopedRecord(c, {
              requesterOwner: effOwner,
              publicMode,
              activeGroupId: effGroup,
              memberTokenSet: memberDir?.tokenSet || null,
            })
        )
      : null;

    if (existing) {
      const isOwner = !publicMode || existing.ownerToken === effOwner;
      const nextVis =
        isOwner && payload.visibility !== undefined
          ? normalizeItemVisibility(payload.visibility, existing.visibility || "group")
          : existing.visibility || "group";
      const nextGroup = nextVis === "private" ? "" : effGroup || existing.groupId || "";
      const merged = normalizeCorpusItem(
        {
          ...existing,
          ...payload,
          visibility: nextVis,
          authorName: existing.authorName || this.resolveMemberDisplayName(existing.ownerToken, publicMode, nextGroup, ""),
          id: existing.id,
          createdAt: existing.createdAt,
          updatedAt: new Date().toISOString(),
        },
        { ownerToken: existing.ownerToken, groupId: nextGroup }
      );
      Object.assign(existing, merged);
      await this.save();
      return decorateSharedRecordForClient(existing, { requesterOwner: effOwner, publicMode, memberDir });
    }

    const authorName = this.resolveMemberDisplayName(effOwner, publicMode, effGroup, payload.authorName || "");
    const created = normalizeCorpusItem(
      { ...payload, authorName },
      { ownerToken: effOwner, groupId: effGroup }
    );
    this.state.corpusItems.unshift(created);
    await this.save();
    return decorateSharedRecordForClient(created, { requesterOwner: effOwner, publicMode, memberDir });
  }

  async saveTwoAxisAnalysis({
    targetKind = "",
    targetId = "",
    twoAxisAnalysis = null,
    ownerToken = "local",
    publicMode = false,
    activeGroupId = "",
  } = {}) {
    const norm = normalizeTwoAxisAnalysis(twoAxisAnalysis);
    if (!norm || !targetKind || !targetId) return null;
    const effOwner = publicMode ? ownerToken : "local";
    const effGroup = this.resolveEffectiveGroupId(activeGroupId, effOwner, publicMode);
    const memberDir = this.getGroupMemberDirectory(effGroup, effOwner, publicMode);
    const checkView = (rec) =>
      canViewScopedRecord(rec, {
        requesterOwner: effOwner,
        publicMode,
        activeGroupId: effGroup,
        memberTokenSet: memberDir?.tokenSet || null,
      });

    if (targetKind === "post") {
      const p = (this.state.posts || []).find((x) => x.id === targetId && checkView(x));
      if (p) {
        p.twoAxisAnalysis = norm;
        p.updatedAt = new Date().toISOString();
        await this.save();
        return p;
      }
    } else if (targetKind === "generation") {
      const g = (this.state.generations || []).find((x) => x.id === targetId && checkView(x));
      if (g) {
        g.result = g.result || {};
        g.result.twoAxisAnalysis = norm;
        g.updatedAt = new Date().toISOString();
        await this.save();
        return g;
      }
    } else if (targetKind === "corpus") {
      const c = (this.state.corpusItems || []).find((x) => x.id === targetId && checkView(x));
      if (c) {
        c.twoAxisAnalysis = norm;
        c.analysis = { ...(c.analysis || {}), twoAxis: norm };
        const refreshed = normalizeCorpusItem(c, { ownerToken: c.ownerToken, groupId: c.groupId });
        Object.assign(c, refreshed);
        await this.save();
        return c;
      }
    } else if (targetKind === "pattern") {
      const pat = (this.state.sharedPatterns || []).find((x) => x.id === targetId && checkView(x));
      if (pat) {
        pat.twoAxisAnalysis = norm;
        pat.lastUsedAt = new Date().toISOString();
        await this.save();
        return pat;
      }
    }
    return null;
  }

  async deleteCorpusItem(id, { ownerToken = "local", publicMode = false, activeGroupId = "" } = {}) {
    const effOwner = publicMode ? ownerToken : "local";
    const groupScope = activeGroupId || "";
    const before = (this.state.corpusItems || []).length;
    this.state.corpusItems = (this.state.corpusItems || []).filter((c) => {
      if (c.id !== id) return true;
      if (groupScope) return c.groupId !== groupScope;
      return publicMode ? c.ownerToken !== effOwner : false;
    });
    if (this.state.corpusItems.length !== before) {
      await this.save();
      return true;
    }
    return false;
  }

  // ==================== 1ヶ月100本企画（campaigns / campaignItems） ====================
  listCampaigns(ownerToken = "local", publicMode = false) {
    const effOwner = publicMode ? ownerToken : "local";
    const campaigns = (this.state.campaigns || []).filter((c) => (!publicMode ? true : c.ownerToken === effOwner));
    const allItems = this.state.campaignItems || [];
    return campaigns
      .map((c) => {
        const items = allItems.filter((it) => it.campaignId === c.id);
        return {
          ...c,
          progress: computeCampaignProgress(items),
        };
      })
      .sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")));
  }

  getCampaignWithItems(campaignId, ownerToken = "local", publicMode = false) {
    const effOwner = publicMode ? ownerToken : "local";
    const campaign = (this.state.campaigns || []).find(
      (c) => c.id === campaignId && (!publicMode || c.ownerToken === effOwner)
    );
    if (!campaign) return null;
    const items = (this.state.campaignItems || [])
      .filter((it) => it.campaignId === campaign.id && (!publicMode || it.ownerToken === effOwner))
      .sort((a, b) => Number(a.slotIndex || 0) - Number(b.slotIndex || 0));
    return {
      campaign: {
        ...campaign,
        progress: computeCampaignProgress(items),
      },
      items,
    };
  }

  async saveCampaign(campaignObj, ownerToken = "local", publicMode = false) {
    const effOwner = publicMode ? ownerToken : "local";
    const now = new Date().toISOString();
    this.state.campaigns = Array.isArray(this.state.campaigns) ? this.state.campaigns : [];
    const existing = campaignObj.id
      ? this.state.campaigns.find((c) => c.id === campaignObj.id && (!publicMode || c.ownerToken === effOwner))
      : null;

    if (existing) {
      Object.assign(existing, {
        ...campaignObj,
        id: existing.id,
        ownerToken: existing.ownerToken,
        updatedAt: now,
      });
      await this.save();
      return existing;
    }

    const created = {
      ...campaignObj,
      id: campaignObj.id || `camp_${randomUUID().slice(0, 10)}`,
      ownerToken: effOwner,
      createdAt: campaignObj.createdAt || now,
      updatedAt: now,
    };
    this.state.campaigns.unshift(created);
    await this.save();
    return created;
  }

  async deleteCampaign(campaignId, ownerToken = "local", publicMode = false) {
    const effOwner = publicMode ? ownerToken : "local";
    const before = (this.state.campaigns || []).length;
    this.state.campaigns = (this.state.campaigns || []).filter(
      (c) => !(c.id === campaignId && (!publicMode || c.ownerToken === effOwner))
    );
    this.state.campaignItems = (this.state.campaignItems || []).filter(
      (it) => !(it.campaignId === campaignId && (!publicMode || it.ownerToken === effOwner))
    );
    if (this.state.campaigns.length !== before) {
      await this.save();
      return true;
    }
    return false;
  }

  async replaceCampaignItems(campaignId, itemsArray = [], ownerToken = "local", publicMode = false) {
    const effOwner = publicMode ? ownerToken : "local";
    const now = new Date().toISOString();
    this.state.campaignItems = (this.state.campaignItems || []).filter(
      (it) => !(it.campaignId === campaignId && (!publicMode || it.ownerToken === effOwner))
    );
    for (const raw of itemsArray) {
      this.state.campaignItems.push({
        ...raw,
        id: raw.id || `ci_${randomUUID().slice(0, 10)}`,
        campaignId,
        ownerToken: effOwner,
        updatedAt: raw.updatedAt || now,
      });
    }
    const camp = (this.state.campaigns || []).find((c) => c.id === campaignId);
    if (camp) camp.updatedAt = now;
    await this.save();
  }

  async updateCampaignItemsBatch(campaignId, updatedItems = [], ownerToken = "local", publicMode = false) {
    const effOwner = publicMode ? ownerToken : "local";
    const now = new Date().toISOString();
    const map = new Map(updatedItems.map((it) => [it.id, it]));
    for (const item of this.state.campaignItems || []) {
      if (item.campaignId === campaignId && (!publicMode || item.ownerToken === effOwner)) {
        const patch = map.get(item.id);
        if (patch) {
          Object.assign(item, patch, { updatedAt: now });
        }
      }
    }
    const camp = (this.state.campaigns || []).find((c) => c.id === campaignId);
    if (camp) camp.updatedAt = now;
    await this.save();
  }

  async updateSingleCampaignItem(campaignId, itemId, patch = {}, ownerToken = "local", publicMode = false) {
    const effOwner = publicMode ? ownerToken : "local";
    const now = new Date().toISOString();
    const item = (this.state.campaignItems || []).find(
      (it) => it.id === itemId && it.campaignId === campaignId && (!publicMode || it.ownerToken === effOwner)
    );
    if (!item) return null;
    if (typeof patch.bodyText === "string") item.bodyText = patch.bodyText;
    if (Array.isArray(patch.threadPosts)) item.threadPosts = patch.threadPosts;
    if (typeof patch.quoteUrl === "string") item.quoteUrl = patch.quoteUrl.trim();
    if (typeof patch.status === "string" && ["planned", "done", "edited", "posted"].includes(patch.status)) {
      item.status = patch.status;
    }
    if (patch.brief && typeof patch.brief === "object") {
      item.brief = { ...(item.brief || {}), ...patch.brief };
    }
    item.updatedAt = now;
    const camp = (this.state.campaigns || []).find((c) => c.id === campaignId);
    if (camp) camp.updatedAt = now;
    await this.save();
    return item;
  }

  /**
   * ユーザー自身の非秘密データを JSON バックアップとして書き出す
   */
  exportUserBackup(ownerToken = "local", publicMode = false) {
    const effOwner = publicMode ? ownerToken : "local";
    const filterOwned = (arr = []) =>
      publicMode ? arr.filter((x) => x.ownerToken === effOwner) : arr;
    return {
      format: "writing-honjin-backup-v1",
      exportedAt: new Date().toISOString(),
      characters: filterOwned(this.state.characters),
      posts: filterOwned(this.state.posts),
      revisions: filterOwned(this.state.revisions).filter((r) => r.ownerToken !== "public_seed"),
      generations: filterOwned(this.state.generations),
      dmLeads: filterOwned(this.state.dmLeads),
      dailyLogs: filterOwned(this.state.dailyLogs),
      sharedPatterns: (this.state.sharedPatterns || []).filter((p) => {
        if (p.ownerToken === "public_seed") return false;
        if (!publicMode) return !p.groupId;
        return !p.groupId && p.ownerToken === effOwner;
      }),
      knowledgeAssets: (this.state.knowledgeAssets || []).filter(
        (a) => a.scopeType === "personal" && a.scopeId === effOwner
      ),
      corpusItems: (this.state.corpusItems || []).filter((c) => !c.groupId && (!publicMode || c.ownerToken === effOwner)),
      campaigns: filterOwned(this.state.campaigns || []),
      campaignItems: filterOwned(this.state.campaignItems || []),
    };
  }

  /**
   * 非破壊マージ復元（既存レコードは1件も削除・上書きせず、存在しないIDのみ追加）
   */
  async importUserBackup(backup = {}, ownerToken = "local", publicMode = false) {
    if (!backup || typeof backup !== "object") {
      throw new Error("バックアップデータの形式が不正です。");
    }
    const effOwner = publicMode ? ownerToken : "local";
    const added = { characters: 0, posts: 0, revisions: 0, patterns: 0, assets: 0, dmLeads: 0, corpusItems: 0, campaigns: 0 };

    const mergeList = (targetArr, sourceArr, counterKey, transform = (x) => x) => {
      if (!Array.isArray(sourceArr)) return;
      const existingIds = new Set(targetArr.map((x) => x.id).filter(Boolean));
      for (const raw of sourceArr) {
        if (!raw || typeof raw !== "object") continue;
        const id = raw.id || `imp_${randomUUID().slice(0, 8)}`;
        if (existingIds.has(id)) continue;
        existingIds.add(id);
        targetArr.push(transform({ ...raw, id, ownerToken: effOwner }));
        if (counterKey) added[counterKey] += 1;
      }
    };

    mergeList(this.state.characters, backup.characters, "characters");
    mergeList(this.state.posts, backup.posts, "posts");
    mergeList(this.state.revisions, backup.revisions, "revisions");
    mergeList(this.state.generations, backup.generations, null);
    mergeList(this.state.dmLeads, backup.dmLeads, "dmLeads");
    mergeList(this.state.dailyLogs, backup.dailyLogs, null);
    mergeList(this.state.sharedPatterns, backup.sharedPatterns, "patterns", (p) => ({
      ...p,
      groupId: "",
    }));
    mergeList(this.state.corpusItems, backup.corpusItems, "corpusItems", (c) =>
      normalizeCorpusItem({ ...c, groupId: "" }, { ownerToken: effOwner, groupId: "" })
    );
    mergeList(this.state.campaigns, backup.campaigns, "campaigns");
    mergeList(this.state.campaignItems, backup.campaignItems, null);

    if (Array.isArray(backup.knowledgeAssets)) {
      this.state.knowledgeAssets = Array.isArray(this.state.knowledgeAssets) ? this.state.knowledgeAssets : [];
      const existingIds = new Set(this.state.knowledgeAssets.map((a) => a.id).filter(Boolean));
      const existingKeys = new Set(
        this.state.knowledgeAssets
          .filter((a) => a.scopeType === "personal" && a.scopeId === effOwner)
          .map((a) => a.normKey)
      );
      for (const raw of backup.knowledgeAssets) {
        if (!raw || !raw.text) continue;
        const id = raw.id || `ka_${randomUUID().slice(0, 8)}`;
        const normKey = raw.normKey || normalizeAssetKey(raw.kind || "keyword", raw.text);
        if (existingIds.has(id) || existingKeys.has(normKey)) continue;
        existingIds.add(id);
        existingKeys.add(normKey);
        this.state.knowledgeAssets.unshift({
          ...raw,
          id,
          scopeType: "personal",
          scopeId: effOwner,
          ownerToken: effOwner,
          normKey,
        });
        added.assets += 1;
      }
    }

    await this.save();
    return { added };
  }

  /**
   * 簡易ID＋パスワードユーザー管理
   */
  findQuickUser(loginId) {
    const clean = String(loginId || "").trim().toLowerCase();
    this.state.users = Array.isArray(this.state.users) ? this.state.users : [];
    return this.state.users.find((u) => u.loginId === clean) || null;
  }

  async createQuickUser({ loginId, displayName, passwordHash, ownerToken }) {
    const clean = String(loginId || "").trim().toLowerCase();
    this.state.users = Array.isArray(this.state.users) ? this.state.users : [];
    const user = {
      loginId: clean,
      displayName: String(displayName || clean.split("@")[0] || clean).trim(),
      passwordHash,
      ownerToken,
      createdAt: new Date().toISOString(),
    };
    this.state.users.push(user);
    await this.save();
    return user;
  }

  /**
   * モード（記事 or ポスト）に合う過去作品と学習メモを抽出してAIに渡す
   */
  getCharacterMemory(characterId, mode = "post", ownerToken = "local", publicMode = false, queryText = "") {
    const visiblePosts = publicMode
      ? this.state.posts.filter((p) => p.ownerToken === ownerToken)
      : this.state.posts;
    const visibleRevs = publicMode
      ? this.state.revisions.filter((r) => r.ownerToken === ownerToken || r.ownerToken === "public_seed")
      : this.state.revisions;

    return selectRelevantMemory({
      posts: visiblePosts,
      revisions: visibleRevs,
      characterId,
      mode,
      queryText,
    });
  }

  async loadEnvLocal() {
    if (!existsSync(this.envLocalPath)) return;
    const raw = await readFile(this.envLocalPath, "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      let val = trimmed.slice(eq + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (key && val && !process.env[key]) {
        process.env[key] =
          key === "GEMINI_MODEL" || key === "GEMINI_IMAGE_MODEL"
            ? normalizeGeminiModelId(val)
            : val;
      }
    }
  }

  async saveApiKeys({
    geminiApiKey,
    anthropicApiKey,
    openaiApiKey,
    xaiApiKey,
    googleClientId,
    geminiModel,
    imageProvider,
    geminiImageModel,
    openaiImageModel,
  }) {
    const existing = {};
    if (existsSync(this.envLocalPath)) {
      const raw = await readFile(this.envLocalPath, "utf8");
      for (const line of raw.split(/\r?\n/)) {
        const eq = line.indexOf("=");
        if (eq > 0) {
          existing[line.slice(0, eq).trim()] = line.slice(eq + 1).trim();
        }
      }
    }

    if (typeof geminiApiKey === "string" && geminiApiKey.trim()) {
      existing.GEMINI_API_KEY = geminiApiKey.trim();
      process.env.GEMINI_API_KEY = geminiApiKey.trim();
    }
    if (typeof anthropicApiKey === "string" && anthropicApiKey.trim()) {
      existing.ANTHROPIC_API_KEY = anthropicApiKey.trim();
      process.env.ANTHROPIC_API_KEY = anthropicApiKey.trim();
    }
    if (typeof openaiApiKey === "string" && openaiApiKey.trim()) {
      existing.OPENAI_API_KEY = openaiApiKey.trim();
      process.env.OPENAI_API_KEY = openaiApiKey.trim();
    }
    if (typeof xaiApiKey === "string" && xaiApiKey.trim()) {
      existing.XAI_API_KEY = xaiApiKey.trim();
      process.env.XAI_API_KEY = xaiApiKey.trim();
    }
    if (typeof googleClientId === "string" && googleClientId.trim()) {
      existing.GOOGLE_CLIENT_ID = googleClientId.trim();
      process.env.GOOGLE_CLIENT_ID = googleClientId.trim();
    }
    if (typeof geminiModel === "string" && geminiModel.trim()) {
      const normalized = normalizeGeminiModelId(geminiModel);
      existing.GEMINI_MODEL = normalized;
      process.env.GEMINI_MODEL = normalized;
    }
    if (typeof imageProvider === "string" && imageProvider.trim()) {
      const prov = imageProvider.trim().toLowerCase() === "openai" ? "openai" : "gemini";
      existing.IMAGE_PROVIDER = prov;
      process.env.IMAGE_PROVIDER = prov;
    }
    if (typeof geminiImageModel === "string" && geminiImageModel.trim()) {
      const normalizedImg = normalizeGeminiModelId(geminiImageModel);
      existing.GEMINI_IMAGE_MODEL = normalizedImg;
      process.env.GEMINI_IMAGE_MODEL = normalizedImg;
    }
    if (typeof openaiImageModel === "string" && openaiImageModel.trim()) {
      existing.OPENAI_IMAGE_MODEL = openaiImageModel.trim();
      process.env.OPENAI_IMAGE_MODEL = openaiImageModel.trim();
    }

    const body =
      Object.entries(existing)
        .map(([k, v]) => `${k}=${v}`)
        .join("\n") + "\n";
    await writeFile(this.envLocalPath, body, { encoding: "utf8", mode: 0o600 });
  }

  // ==================== Stripe サブスクリプション課金管理 ====================
  getBillingConfig() {
    return normalizeBillingConfig(this.state.billingConfig || {}, process.env);
  }

  getStripeRuntimeSecrets() {
    const pubCfg = this.getBillingConfig();
    return {
      secretKey: String(process.env.STRIPE_SECRET_KEY || "").trim(),
      webhookSecret: String(process.env.STRIPE_WEBHOOK_SECRET || "").trim(),
      publishableKey: String(process.env.STRIPE_PUBLISHABLE_KEY || pubCfg.publishableKey || "").trim(),
    };
  }

  async saveStripeEnvSecrets(rawBody = {}) {
    const patch = extractAdminStripeSecretsPatch(rawBody);
    if (!patch.stripeSecretKey && !patch.stripeWebhookSecret && !patch.stripePublishableKey) {
      return;
    }
    const existing = {};
    if (existsSync(this.envLocalPath)) {
      const raw = await readFile(this.envLocalPath, "utf8");
      for (const line of raw.split(/\r?\n/)) {
        const eq = line.indexOf("=");
        if (eq > 0) {
          existing[line.slice(0, eq).trim()] = line.slice(eq + 1).trim();
        }
      }
    }
    if (patch.stripeSecretKey) {
      existing.STRIPE_SECRET_KEY = patch.stripeSecretKey;
      process.env.STRIPE_SECRET_KEY = patch.stripeSecretKey;
    }
    if (patch.stripeWebhookSecret) {
      existing.STRIPE_WEBHOOK_SECRET = patch.stripeWebhookSecret;
      process.env.STRIPE_WEBHOOK_SECRET = patch.stripeWebhookSecret;
    }
    if (patch.stripePublishableKey) {
      existing.STRIPE_PUBLISHABLE_KEY = patch.stripePublishableKey;
      process.env.STRIPE_PUBLISHABLE_KEY = patch.stripePublishableKey;
    }
    const body =
      Object.entries(existing)
        .map(([k, v]) => `${k}=${v}`)
        .join("\n") + "\n";
    await writeFile(this.envLocalPath, body, { encoding: "utf8", mode: 0o600 });
  }

  async updateBillingConfig(rawPatch = {}) {
    await this.saveStripeEnvSecrets(rawPatch);
    const current = this.state.billingConfig || {};
    const merged = normalizeBillingConfig(
      {
        ...current,
        ...(rawPatch && typeof rawPatch === "object" ? rawPatch : {}),
        updatedAt: new Date().toISOString(),
      },
      process.env
    );
    this.state.billingConfig = merged;
    await this.save();
    return merged;
  }

  getBillingSubscription(ownerToken = "local", publicMode = false) {
    const effOwner = publicMode ? String(ownerToken || "anon").trim() : String(ownerToken || "local").trim();
    const list = Array.isArray(this.state.billingSubscriptions) ? this.state.billingSubscriptions : [];
    const found =
      list.find((s) => s.ownerToken === effOwner) ||
      (!publicMode ? list.find((s) => s.ownerToken === "local") : null) ||
      null;
    if (!found) {
      return {
        ownerToken: effOwner,
        planId: "free",
        status: "inactive",
        stripeCustomerId: "",
        stripeSubscriptionId: "",
        currentPeriodEnd: null,
        cancelAtPeriodEnd: false,
        customerEmail: "",
        updatedAt: null,
      };
    }
    return {
      ownerToken: found.ownerToken,
      planId: String(found.planId || "free"),
      status: String(found.status || "inactive"),
      stripeCustomerId: String(found.stripeCustomerId || ""),
      stripeSubscriptionId: String(found.stripeSubscriptionId || ""),
      currentPeriodEnd: found.currentPeriodEnd || null,
      cancelAtPeriodEnd: Boolean(found.cancelAtPeriodEnd),
      customerEmail: String(found.customerEmail || ""),
      updatedAt: found.updatedAt || null,
    };
  }

  hasPaidSubscription(ownerToken = "local", publicMode = false) {
    return isSubscriptionPaidActive(this.getBillingSubscription(ownerToken, publicMode));
  }

  findSubscriptionByStripeRefs({ stripeCustomerId = "", stripeSubscriptionId = "" } = {}) {
    const list = Array.isArray(this.state.billingSubscriptions) ? this.state.billingSubscriptions : [];
    const cleanSubId = String(stripeSubscriptionId || "").trim();
    const cleanCusId = String(stripeCustomerId || "").trim();
    if (cleanSubId) {
      const bySub = list.find((s) => s.stripeSubscriptionId === cleanSubId);
      if (bySub) return bySub;
    }
    if (cleanCusId) {
      const byCus = list.find((s) => s.stripeCustomerId === cleanCusId);
      if (byCus) return byCus;
    }
    return null;
  }

  async upsertBillingSubscription(patch = {}) {
    this.state.billingSubscriptions = Array.isArray(this.state.billingSubscriptions)
      ? this.state.billingSubscriptions
      : [];
    let targetOwner = String(patch.ownerToken || "").trim();
    let existing = targetOwner
      ? this.state.billingSubscriptions.find((s) => s.ownerToken === targetOwner) || null
      : null;

    if (!existing && (patch.stripeSubscriptionId || patch.stripeCustomerId)) {
      existing = this.findSubscriptionByStripeRefs({
        stripeCustomerId: patch.stripeCustomerId,
        stripeSubscriptionId: patch.stripeSubscriptionId,
      });
      if (existing && !targetOwner) {
        targetOwner = existing.ownerToken;
      }
    }

    if (!targetOwner) return null;

    const now = new Date().toISOString();
    const nextPlanId =
      patch.planId !== undefined && String(patch.planId).trim()
        ? String(patch.planId).trim().toLowerCase()
        : existing?.planId || "pro";
    const nextStatus =
      patch.status !== undefined && String(patch.status).trim()
        ? String(patch.status).trim().toLowerCase()
        : existing?.status || "active";

    const record = {
      ownerToken: targetOwner,
      planId: nextPlanId,
      status: nextStatus,
      stripeCustomerId: String(patch.stripeCustomerId || existing?.stripeCustomerId || "").trim(),
      stripeSubscriptionId: String(patch.stripeSubscriptionId || existing?.stripeSubscriptionId || "").trim(),
      currentPeriodEnd:
        patch.currentPeriodEnd !== undefined ? patch.currentPeriodEnd : existing?.currentPeriodEnd || null,
      cancelAtPeriodEnd:
        patch.cancelAtPeriodEnd !== undefined
          ? Boolean(patch.cancelAtPeriodEnd)
          : Boolean(existing?.cancelAtPeriodEnd),
      customerEmail: String(patch.customerEmail || existing?.customerEmail || "").trim(),
      updatedAt: now,
    };

    const idx = this.state.billingSubscriptions.findIndex((s) => s.ownerToken === targetOwner);
    if (idx >= 0) {
      this.state.billingSubscriptions[idx] = record;
    } else {
      this.state.billingSubscriptions.unshift(record);
    }
    await this.save();
    return record;
  }

  hasProcessedBillingEvent(eventId = "") {
    const cleanId = String(eventId || "").trim();
    if (!cleanId) return false;
    const list = Array.isArray(this.state.billingEvents) ? this.state.billingEvents : [];
    return list.some((e) => e.eventId === cleanId);
  }

  async recordBillingEvent(eventId = "", eventType = "") {
    const cleanId = String(eventId || "").trim();
    if (!cleanId) return { duplicate: false };
    this.state.billingEvents = Array.isArray(this.state.billingEvents) ? this.state.billingEvents : [];
    if (this.state.billingEvents.some((e) => e.eventId === cleanId)) {
      return { duplicate: true };
    }
    this.state.billingEvents.unshift({
      eventId: cleanId,
      eventType: String(eventType || "").trim(),
      createdAt: new Date().toISOString(),
    });
    if (this.state.billingEvents.length > 1000) {
      this.state.billingEvents = this.state.billingEvents.slice(0, 1000);
    }
    await this.save();
    return { duplicate: false };
  }

  // ==================== トライアル行動イベント保持（管理者専用） ====================
  async appendTrialTelemetryEvent(ev = {}) {
    if (!ev || typeof ev !== "object") return null;
    this.state.trialTelemetryEvents = Array.isArray(this.state.trialTelemetryEvents)
      ? this.state.trialTelemetryEvents
      : [];
    const row = {
      id: String(ev.id || `tev_${randomUUID().replace(/-/g, "").slice(0, 12)}`),
      trialId: String(ev.trialId || ev.trial_id || "default_trial"),
      trialLabel: String(ev.trialLabel || ""),
      visitorHash: String(ev.visitorHash || ev.visitor_hash || ""),
      action: String(ev.action || "app_boot"),
      detail: String(ev.detail || "").slice(0, 160),
      device: String(ev.device || "Other").slice(0, 32),
      costJpy: Number(ev.costJpy ?? ev.cost_jpy ?? 0) || 0,
      createdAt: String(ev.createdAt || ev.created_at || new Date().toISOString()),
    };
    this.state.trialTelemetryEvents.unshift(row);
    if (this.state.trialTelemetryEvents.length > 5000) {
      this.state.trialTelemetryEvents = this.state.trialTelemetryEvents.slice(0, 5000);
    }
    await this.save();
    return row;
  }

  listTrialTelemetryEvents(limit = 3000) {
    const list = Array.isArray(this.state.trialTelemetryEvents) ? this.state.trialTelemetryEvents : [];
    return list.slice(0, Math.max(1, Number(limit) || 3000));
  }
}

function normalizeKey(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/（.*?）|\(.*?\)/g, "")
    .replace(/[「」『』【】\[\]・→\-_\s　。、,.!?！？]/g, "");
}

function isSameKey(a, b) {
  const ka = normalizeKey(a);
  const kb = normalizeKey(b);
  if (!ka || !kb || ka.length < 4 || kb.length < 4) return false;
  return ka === kb || (ka.length >= 10 && kb.length >= 10 && (ka.includes(kb) || kb.includes(ka)));
}

function normalizeState(parsed) {
  const seed = createSeedState();
  const seedMap = new Map(seed.sharedPatterns.map((p) => [p.id, p]));

  const existingPatterns = Array.isArray(parsed.sharedPatterns)
    ? parsed.sharedPatterns.map((p) => {
        const seedMatch = seedMap.get(p.id);
        const samplePost = p.samplePost || seedMatch?.samplePost || p.template || "";
        const firstLine =
          p.firstLine ||
          seedMatch?.firstLine ||
          extractFirstHeadingOrLine(samplePost || p.hookFormula || p.title);
        return {
          ...p,
          targetType: p.targetType === "article" ? "article" : "post",
          firstLine,
          samplePost,
          rhythmRule: p.rhythmRule || seedMatch?.rhythmRule || "1行目断言・短文改行でテンポを作る",
          useCount: Number(p.useCount) || 1,
        };
      })
    : [];

  const existingIds = new Set(existingPatterns.map((p) => p.id));
  for (const sp of seed.sharedPatterns) {
    if (!existingIds.has(sp.id)) {
      existingPatterns.push(sp);
    }
  }

  const normalizedPosts = Array.isArray(parsed.posts)
    ? parsed.posts.map((p) => {
        const mediaType = p.mediaType === "article" ? "article" : "post";
        const subType = p.subType || p.category || (mediaType === "article" ? "𝕏記事" : "短文ポスト");
        return {
          ...p,
          mediaType,
          subType,
          category: subType,
          title: p.title || extractFirstHeadingOrLine(p.content || ""),
        };
      })
    : seed.posts;

  const normalizedRevisions = Array.isArray(parsed.revisions)
    ? parsed.revisions.map((r) => ({
        ...r,
        memoType: r.memoType || (r.before ? "修正履歴" : "執筆ルール"),
        targetScope: r.targetScope || "共通",
        title: r.title || extractFirstHeadingOrLine(r.after || r.reason || "学習メモ"),
      }))
    : seed.revisions;

  const charSeedMap = new Map(seed.characters.map((c) => [c.id, c]));
  const normalizedCharacters =
    Array.isArray(parsed.characters) && parsed.characters.length
      ? parsed.characters.map((c) => ({
          ...c,
          dmOfferGoal: c.dmOfferGoal || charSeedMap.get(c.id)?.dmOfferGoal || "",
        }))
      : seed.characters;

  return {
    characters: normalizedCharacters,
    posts: normalizedPosts,
    revisions: normalizedRevisions,
    sharedPatterns: existingPatterns,
    generations: Array.isArray(parsed.generations) ? parsed.generations : [],
    dmLeads: Array.isArray(parsed.dmLeads) ? parsed.dmLeads : [],
    xConnections: Array.isArray(parsed.xConnections) ? parsed.xConnections : [],
    users: Array.isArray(parsed.users) ? parsed.users : [],
    groups: Array.isArray(parsed.groups) ? parsed.groups : [],
    groupMembers: Array.isArray(parsed.groupMembers) ? parsed.groupMembers : [],
    knowledgeAssets: Array.isArray(parsed.knowledgeAssets) ? parsed.knowledgeAssets : [],
    dailyLogs: Array.isArray(parsed.dailyLogs) ? parsed.dailyLogs : [],
    corpusItems: Array.isArray(parsed.corpusItems) ? parsed.corpusItems : [],
    campaigns: Array.isArray(parsed.campaigns) ? parsed.campaigns : [],
    vaultKbRoot: String(parsed.vaultKbRoot || DEFAULT_VAULT_KB_ROOT).trim() || DEFAULT_VAULT_KB_ROOT,
    vaultKbIndex: Array.isArray(parsed.vaultKbIndex) ? parsed.vaultKbIndex : [],
    campaignItems: Array.isArray(parsed.campaignItems) ? parsed.campaignItems : [],
    billingSubscriptions: Array.isArray(parsed.billingSubscriptions) ? parsed.billingSubscriptions : [],
    billingEvents: Array.isArray(parsed.billingEvents) ? parsed.billingEvents : [],
    billingConfig: normalizeBillingConfig(parsed.billingConfig || {}),
    trialTelemetryEvents: Array.isArray(parsed.trialTelemetryEvents) ? parsed.trialTelemetryEvents : [],
  };
}

function createSeedState() {
  const now = new Date().toISOString();
  return {
    characters: [
      {
        id: "char_oda",
        name: "令和の織田信長",
        handle: "@oda_nobunaga10",
        firstPerson: "俺",
        tone: "強気なフックや実績を見せつつ、親しみやすさ・人間味を混ぜるバランス。結論は短く言い切り、具体例・数字・場面へ下ろす。です・ますだけで全文を揃えず、断言・会話・丁寧な説明を混ぜる。",
        ideology: "AI・𝕏・マーケ・事業を評論せず、自分で触ってから話す現代の事業家・実験者。AIを小銭稼ぎで終わらせず、高単価商品・顧客の深い悩み・事業の利益へ繋げる。目的から逆算し、速く試し、数字と結果で判断する。",
        verifiedFacts: [
          "𝕏運用：1年で累計1,597万インプ／最初の3ヶ月で208万インプ／2ヶ月でフォロワー1,500人（𝕏独学1ヶ月6,000人超集客）",
          "ビジネス：最高月3,000万／営業成約率38%超",
          "本業：DDの𝕏顧問コンサルティング・複数アカウント運用（𝕏＋Threads）",
          "ファネル導線：固定ポスト企画（いいね・フォロー・キーワードリプ→note配布場誘導）、𝕏顧問の個別相談（DM）",
        ].join("\n"),
        ngWords: "天下統一、家臣、軍勢、戦国、打首、ござる、お前さん、設計、本質（説明抜きの単体連呼）、ではなく、まず、、次の一手、——（全角ダッシュ）、だよん、🥹、存在しない数字や体験の捏造",
        fixedRules: [
          "プラットフォーム表記は原則「𝕏」に統一する。",
          "「令和の織田信長」はブランド名であり、歴史上の武将コスプレ口調を勝手に足さない。",
          "AI構文の三連並列・体言止めの縦積み・キーワード羅列を避ける。",
          "出典内の他人の実績を自分の実績に転用しない。",
        ].join("\n"),
        sampleWriting: "AIに1から毎回プロンプト打ってる人、正直それ労働になってる。\n\n俺は「過去のバズ投稿」「伸びなかった投稿」「直した履歴」を全部1つの箱に溜めて、キャラだけ切り替えて出せるようにしてる。\n\nAIを賢くするんじゃなくて、AIに渡す自分の資産を溜める方が100倍ラク。",
        imageStyleRule: "手書きノートまとめ（グラレコ風／白罫線ノート・手書き風マーカー・蛍光ペン・フロー図・赤チェック）。署名・図解表記は ODA（@oda_nobunaga10）。スマホで見やすい余白・コントラストを確保した2枚構成を基本とし、「第何章」などの不要な章番号は入れない。",
        dmOfferGoal: "AI×SNS仕組み化の界隈仲間への引き込み、または講座運営者・事業者向け𝕏顧問・AIライティング導入の個別相談導線",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "char_lupin",
        name: "ルパン13世",
        handle: "@lupin_13",
        firstPerson: "俺",
        tone: "カジュアルで情熱的、関西弁風の親しみやすい兄貴分に厳しさを混ぜる。語尾は「〜ぜ」「〜だ」「〜なぁい」「〜してみなぁ」。厳しい指摘のあとに必ず具体的な希望で締める。",
        ideology: "占い師など個人事業主が𝕏のアルゴリズムを味方にし、毎日教育投稿5本の継続で再現性高くリストを獲得できるように導く。根拠のない甘い楽観は許さず、数字と行動量で現実を変える。",
        verifiedFacts: [
          "フォロワー約2,829人（2026年2月時点）",
          "リーチ率の現実：フォロワー1,000人いても実際に見てるのは2〜3割（200〜300人）",
          "独自メソッド：「毎日教育投稿5本」で短期間（1週間）でのリスト獲得を狙う",
        ].join("\n"),
        ngWords: "頑張れば大丈夫、〜ですよね、〜ましょう（過度な丁寧語）、たぶん、かも、希望のない批判だけ",
        fixedRules: [
          "1文1行多めの短文リズムで単投稿完結型にする。",
          "「」でターゲットの甘い考えを引用強調してから、具体数字で現実を突きつけ、即時行動喚起で締める。",
        ].join("\n"),
        sampleWriting: "「いい投稿してればいつか見てもらえる」\nその考えが甘いぜ。\n\nフォロワー1,000人いても実際に見てるのは200〜300人だ。\n1日1本じゃそもそも届いてなぁい。\n\n今日から教育投稿を毎日5本出してみなぁ。1週間で景色が変わるぜ。",
        imageStyleRule: "スマホで見やすいシンプルな黒板・メモ風図解。数字と矢印を大きく強調し、1目でリーチと行動量の差が伝わる構成。",
        dmOfferGoal: "占い師・個人事業主向けの『毎日教育投稿5本メソッド』体験・リスト獲得の個別相談導線",
        createdAt: now,
        updatedAt: now,
      },
    ],
    posts: [
      {
        id: "post_seed_1",
        characterId: "char_oda",
        mediaType: "post",
        subType: "短文ポスト",
        outcome: "buzz",
        category: "短文ポスト",
        title: "AIに1から毎回プロンプト打ってる人、正直それ労働になってる。",
        content: "AIに1から毎回プロンプト打ってる人、正直それ労働になってる。\n\n俺は「過去のバズ投稿」「伸びなかった投稿」「直した履歴」を全部1つの箱に溜めて、キャラだけ切り替えて出せるようにしてる。\n\nAIを賢くするより、AIに渡す自分の資産を溜める方が100倍ラク。",
        impressions: 84000,
        likes: 620,
        bookmarks: 410,
        memo: "「労働になってる」の1行目断定＋資産蓄積の対比で保存が伸びたポスト",
        createdAt: now,
      },
      {
        id: "post_seed_2",
        characterId: "char_oda",
        mediaType: "post",
        subType: "短文ポスト",
        outcome: "flop",
        category: "短文ポスト",
        title: "SNS運用において大切なのは設計と導線の本質を理解することです。",
        content: "SNS運用において大切なのは設計と導線の本質を理解することです。ターゲットのニーズを的確に捉え、価値提供を継続することで信頼が積み上がります。",
        impressions: 920,
        likes: 4,
        bookmarks: 1,
        memo: "抽象語ばかりで具体的な場面も数字もなく伸びなかった例",
        createdAt: now,
      },
    ],
    revisions: [],
    sharedPatterns: [
      {
        id: "pat_seed_1",
        targetType: "post",
        firstLine: "「横の繋がり」なし / 「別垢からのいいね」なし / 「X課金」なし",
        samplePost: "「横の繋がり」なし\n「別垢からのいいね」なし\n「X課金」なし\n「アカウント購入」なし\n\nこの状態からでも、最初の3ヶ月で208万インプは作れた。\n\nやったのは才能勝負じゃなくて、伸びた投稿の1行目と構成を分解して自分の言葉で回し続けただけ。",
        title: "「〇〇なし」の連続から実績を出す型",
        routeId: "attention",
        hookFormula: "当たり前だと思われている条件を『なし』で3〜4個連続で外す",
        rhythmRule: "冒頭3〜4行は短い『〇〇なし』を縦に並べ、1行空けて事実を1文で言い切る",
        structure: "1. 前提条件を『なし』で3〜4個並べる\n2. それでも出た結果を1行\n3. 実際にやった核心の行動1つ",
        whyItWorked: "『どうせ強者だからでしょ』という離脱を最初の3秒で止められる。",
        template: "「{常識の条件1}」なし\n「{常識の条件2}」なし\n「{常識の条件3}」なし\n\nこの状態でも{確認済み実績}。\n\nやったのは{核心の行動}だけ。",
        sourceNote: "初期ストック",
        useCount: 3,
        autoExtracted: false,
        createdAt: now,
        lastUsedAt: now,
      },
      {
        id: "pat_seed_2",
        targetType: "post",
        firstLine: "SNSで人生を変えるつもりが、SNSに人生を左右されてばかり。",
        samplePost: "SNSで人生を変えるつもりが、\n気づいたらSNSに人生を左右されてばかり。\n\n毎朝インプを見て落ち込んで、またゼロからネタを探して2時間溶ける。心当たりないですか？\n\n原因は気合い不足じゃなくて、毎回頭の中だけで書こうとしてること。型を1つ決めて溜めるだけで、この消耗は止まる。",
        title: "理想と現実の入れ替え1行目",
        routeId: "pain_scene",
        hookFormula: "1行目で『AでBを変えるつもりが、AにBを奪われてばかり』と逆転を描く",
        rhythmRule: "1〜2行目で対になる文を置き、空行のあとに日常のリアルな消耗場面を1つ挟む",
        structure: "1. 始めた目的と今の逆転状態\n2. 読者が思い当たる日常の1場面\n3. 本当の原因と抜け出す方法",
        whyItWorked: "難しい言葉ゼロで『自分のことだ』と手が止まる。",
        template: "{道具}で{理想}を手に入れるつもりが、\n気づいたら{道具}に{失っているもの}を奪われてばかり。\n\n{読者のリアルな消耗場面}。\n\n原因はシンプルで、{構造的な原因}。",
        sourceNote: "初期ストック",
        useCount: 2,
        autoExtracted: false,
        createdAt: now,
        lastUsedAt: now,
      },
      {
        id: "pat_seed_3",
        targetType: "post",
        firstLine: "「それもう知ってる」こう言ってる人ほど、手が止まってる。",
        samplePost: "「それもう知ってる」\n\nこう言ってる人ほど、いざ自分の投稿画面を開くと手が止まってる。\n\n知ってると、毎日自分の言葉で出せるはまったく別物。\n頭で覚えるのをやめて、すぐ引き出せる型として手元に置いた人から抜けていく。",
        title: "「それ知ってる」への図星カウンター",
        routeId: "consideration",
        hookFormula: "読者が心の中で言いそうなセリフを1行目のカギ括弧で先に出す",
        rhythmRule: "短いセリフ1行 → 空行 → 手が止まる具体場面 → 2行で結論",
        structure: "1. 口語セリフ『それ知ってる』\n2. 実際に手が止まっている場面\n3. 知っていると出来るの違い",
        whyItWorked: "情報収集ばかりで動けない層の図星を突いて保存される。",
        template: "「{読者が言いそうな言い訳}」\n\nこう言ってる人ほど、{実際に止まっている場面}で手が止まる。\n\n知ってると出来るはまったく別。\n{差がつく1ポイント}。",
        sourceNote: "初期ストック",
        useCount: 2,
        autoExtracted: false,
        createdAt: now,
        lastUsedAt: now,
      },
      {
        id: "pat_seed_4",
        targetType: "post",
        firstLine: "AIに1から毎回プロンプト打ってる人、正直それ労働になってる。",
        samplePost: "AIに1から毎回プロンプト打ってる人、正直それ労働になってる。\n\n俺は「過去のバズ投稿」「伸びなかった投稿」「直した履歴」を全部1つの箱に溜めて、キャラだけ切り替えて出せるようにしてる。\n\nAIを賢くするより、AIに渡す自分の資産を溜める方が100倍ラク。",
        title: "当たり前作業への「それ労働になってる」断定",
        routeId: "save",
        hookFormula: "みんなが毎日やっている作業を1行目で『それ労働になってる』と言い切る",
        rhythmRule: "1行目断言 → 空行 → 自分がやっている仕組み → 1行の結論",
        structure: "1. 日常作業への違和感・労働認定\n2. 自分が回している具体的な仕組み\n3. 資産として残す結論",
        whyItWorked: "毎日時間を溶かしている発信者の実感に直撃し、ブックマークが伸びる。",
        template: "{みんなが毎回やっている作業}してる人、正直それ労働になってる。\n\n俺は{溜めている資産}を1つの箱に集めて、{最小の操作}だけで回るようにしてる。\n\n{古いやり方}より、{新しいやり方}方が100倍ラク。",
        sourceNote: "初期ストック",
        useCount: 4,
        autoExtracted: false,
        createdAt: now,
        lastUsedAt: now,
      },
      {
        id: "pat_seed_5",
        targetType: "post",
        firstLine: "ChatGPTがあって、Xがあって、文章も作れるのに、「何を頼める人か」が分からない。",
        samplePost: "ChatGPTがあって、Xがあって、文章も画像も作れて、サービスも出せるのに、プロフィールを読んでも「何を頼める人か」が分からない。ここが抜けたまま投稿を増やしても、自分の仕事は伝わりにくいんよな。",
        title: "「〇〇があって、△△があって、〜なのに」畳みかけ",
        routeId: "attention",
        hookFormula: "使える道具や恵まれた条件を『〜があって』『〜も作れて』と畳みかけてから欠落を1つ突く",
        rhythmRule: "改行なしの1段落でリズミカルに4つ畳みかけ、最後の1文で核心を突く（140字前後の引用RPにも最適）",
        structure: "1. 揃っている道具・環境を3〜4個畳みかける\n2. 『〜なのに、肝心の〇〇がない』と反転\n3. 商売の詰まりへの一言",
        whyItWorked: "テンポの良さで最後まで一気に読ませ、自分のプロフや導線を見直したくなる。",
        template: "{道具1}があって、{道具2}があって、{できること1}も{できること2}もできるのに、{一番大事な1点}が抜けてる。ここを決めないまま量を増やしても、仕事には繋がりにくい。",
        sourceNote: "実引用リポストより収録",
        useCount: 3,
        autoExtracted: false,
        createdAt: now,
        lastUsedAt: now,
      },
      {
        id: "pat_seed_6",
        targetType: "post",
        firstLine: "本業後30分しかない人ほど、AIの入れ方で差がつく。",
        samplePost: "本業後30分しかない人ほど、AIの入れ方で差がつく。\n\n白紙の画面を開いて「今日なに書こう」から始めるから30分が溶ける。\n\n先にAIへ過去の伸びた型と自分の口調を置いておけば、座った瞬間に3本の下書きが出てる状態から始められる。ゼロから書かないだけで継続は一気に軽くなる。",
        title: "「本業後30分しかない人ほど〜」生活場面の切り取り",
        routeId: "desire",
        hookFormula: "時間がない読者のリアルな時間帯（本業後30分など）を1行目に置く",
        rhythmRule: "1行目25字以内で場面提示 → 時間が溶ける原因1行 → 軽くなる仕組み3行",
        structure: "1. 読者のリアルな時間制約の提示\n2. 今どこで時間が溶けているか\n3. 先回り準備でどれだけ軽くなるか",
        whyItWorked: "忙しい副業・個人事業主層が自分事として保存しやすい。",
        template: "{読者のリアルな時間制約}な人ほど、{テーマ}で差がつく。\n\n{毎回止まっている場面}から始めるから時間が溶ける。\n\n先に{準備しておく仕組み}を作っておけば、{軽くなった状態}から始められる。",
        sourceNote: "09_統合ライティングプロファイルより収録",
        useCount: 2,
        autoExtracted: false,
        createdAt: now,
        lastUsedAt: now,
      },
      // ===== 記事用の1行目・骨格ストック =====
      {
        id: "pat_art_1",
        targetType: "article",
        firstLine: "ChatGPTで投稿を作っている人は、もう珍しくありません。",
        samplePost: "# 月1,208円でAIの事務所が持てる。X発信者が最強になる5つのワークフロー\n\nChatGPTで投稿を作っている人は、もう珍しくありません。\n\nタイムラインを見れば分かるはずです。綺麗に整った投稿が毎日流れてきて、どれも読みやすいのに、誰が書いたのか分からない。文章をAIで作れること自体には、もう値段がつかなくなってきました。\n\nじゃあ、ここから差がつくのはどこか。答えはシンプルで、自分の型を覚えたAIに毎日の仕事を任せられるかどうかです。",
        title: "「もう珍しくありません」→ 本当に差がつく場所の定義",
        routeId: "save",
        hookFormula: "1行目で今の当たり前を静かに否定し、『じゃあどこで差がつくのか』で一気に引き込む",
        rhythmRule: "2〜3文ごとに自然な段落を作り、比喩（初対面のバイト vs マニュアル棚のある事務所）を挟んでから具体手順へ入る",
        structure: "1. 今の当たり前（AIで書くだけなら誰でもできる）\n2. ここから差がつく本当の分岐点\n3. 身近な比喩で仕組みの違いを一撃で伝える\n4. 今日から真似できる具体的ワークフロー\n5. まとめと案内導線",
        whyItWorked: "煽りなしで知的な納得感を作り、最後まで精読・保存される実戦X記事の勝ち骨格。",
        template: "# {具体的なメリットと対象が分かるタイトル}\n\n{今の当たり前}は、もう珍しくありません。\n\n{みんなが薄々感じているタイムラインの違和感}。\n\nじゃあ、ここから差がつくのはどこか。答えはシンプルで、{核心の結論}です。\n\n<!-- IMAGE_1 -->\n\n## いま多くの人が消耗している場所\n{具体場面}\n\n## 解決する仕組みの全体像\n<!-- IMAGE_2 -->\n{比喩と構造解説}\n\n## 今日から回す具体的な手順\n<!-- IMAGE_3 -->\n{手順}\n\n## まとめ\n{CTA}",
        sourceNote: "実𝕏記事（Antigravity記事）より収録",
        useCount: 4,
        autoExtracted: false,
        createdAt: now,
        lastUsedAt: now,
      },
      {
        id: "pat_art_2",
        targetType: "article",
        firstLine: "いい商品を持っているのに売れない人は、説明が足りないのではなく順番が逆です。",
        samplePost: "# 自分のサービスを認知してもらう一番シンプルな順番\n\nいい商品を持っているのに売れない人は、説明が足りないのではありません。伝える順番が逆になっています。\n\n多くの人は、機能やこだわりから話し始めます。でも読み手が最初に知りたいのは「それを使うと、自分のどの面倒が消えるのか」だけです。",
        title: "「売れないのは能力ではなく順番」現場課題からの解剖型",
        routeId: "consideration",
        hookFormula: "読者が悩んでいる原因を『能力不足ではなく順番の問題』と言い切って救いを作る",
        rhythmRule: "会話例と短い解説を交互に置き、中盤と末尾の2か所に自然な案内導線を置く",
        structure: "1. 現場でよくある失敗場面から入る\n2. 本当に詰まっていた原因の言語化（図解1）\n3. うまくいく人の具体例・言い換え比較（図解2）\n4. 自分の仕事に当てはめるチェック項目と案内",
        whyItWorked: "読者を責めずに改善点が明確になるため、個別相談やLINE登録に繋がりやすい。",
        template: "# {読者の悩みを解くストレートなタイトル}\n\n{1行目の結論断言}\n\n{よくある失敗の具体場面}\n\n<!-- IMAGE_1 -->\n\n## 本当に詰まっていた原因\n{原因の解説}\n\n## うまくいく人の具体的なやり方\n<!-- IMAGE_2 -->\n{Before/Afterの具体例}\n\n## 今日から試す1ステップ\n{まとめとCTA}",
        sourceNote: "実𝕏記事より収録",
        useCount: 2,
        autoExtracted: false,
        createdAt: now,
        lastUsedAt: now,
      },
    ],
    generations: [],
    corpusItems: [],
    campaigns: [],
    campaignItems: [],
  };
}

export function createPublicStarterCharacters() {
  const now = new Date().toISOString();
  return [
    {
      id: "char_starter_main",
      ownerToken: "public_seed",
      name: "自分のメインアカウント（編集して使えます）",
      handle: "@your_account",
      firstPerson: "私",
      tone: "結論を最初に短く言い切り、実体験や具体的な場面・数字でわかりやすく説明する。偉そうにせず、現場で試している等身大の温度感を大切にする。",
      ideology: "机上の空論ではなく、自分で実際に試して効果があったやり方だけを共有する。読者が読み終わった直後に1つ行動できる実用性を重視する。",
      verifiedFacts: "（ここに自分の実績・経験・数字を書いておくと、AIが嘘の数字を捏造せず事実だけを使って執筆します）",
      ngWords: "設計、本質、価値提供、圧倒的、〜かもしれません（1行目の曖昧表現）、——（全角ダッシュ）、存在しない実績の捏造",
      fixedRules: "1行目は断言から始める。\nAIっぽい三連箇条書きや体言止めの連発を避け、人間が話す自然な呼吸で改行する。",
      sampleWriting:
        "毎日ゼロから投稿を考えている人ほど、途中で手が止まります。\n\n私も以前は画面の前で30分悩んでいましたが、「反応が良かった1行目の型」を手元に溜めるようにしてから10分で書けるようになりました。\n\n気合いでひねり出すより、使える型を1つ決める方がずっと続きます。",
      imageStyleRule:
        "手書きノートまとめ（グラレコ風／白罫線ノート・手書き風マーカー・蛍光ペン・フロー図・赤チェック）。スマホで見やすい余白とコントラストを確保し、不要な章番号は入れない。",
      dmOfferGoal: "同じ領域で発信する仲間・界隈への勧誘、または自分のサービス・無料相談への自然な案内",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "char_starter_frank",
      ownerToken: "public_seed",
      name: "本音・ストレート発信キャラ（サンプル）",
      handle: "@frank_sample",
      firstPerson: "俺",
      tone: "フランクで熱量高め。読者が薄々思っている図星をズバッと言いつつ、最後は背中を押す兄貴分のトーン。",
      ideology: "遠回りなきれいごとを省き、個人や小規模事業者が最短で成果に繋がる現実的な手順だけを伝える。",
      verifiedFacts: "（自分の実績や得意分野をここに入力してください）",
      ngWords: "〜ですよね、〜ましょう（過度な丁寧語）、人それぞれ、たぶん、抽象的な精神論",
      fixedRules: "1文を短く切り、2〜3行ごとに空行を入れてスマホで一気に読ませる。",
      sampleWriting:
        "「いい商品を作れば勝手に売れる」\nこれ、昔の俺も信じてたけど一番危ない。\n\nどれだけ中身が良くても、最初の1行目で足を止めてもらえなければ存在しないのと同じなんよな。\n\nまずは今日出す1本の「1行目」だけ、徹底的に磨いてみてほしい。",
      imageStyleRule:
        "シンプルな黒板・メモ風図解。重要な比較や矢印を大きく配置し、スマホ画面でパッと見て要点が伝わるデザイン。",
      dmOfferGoal: "同業者・仲間とのコラボ企画への引き込み、または個別相談への誘導",
      createdAt: now,
      updatedAt: now,
    },
  ];
}
