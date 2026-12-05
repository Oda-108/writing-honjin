import { mkdir, readdir, readFile, stat, unlink, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, extname, isAbsolute, join, relative, resolve, sep } from "node:path";
import {
  DEFAULT_VAULT_KB_ROOT,
  VAULT_KB_TYPES,
  normalizeKbType,
  parseVaultKbMarkdown,
  sanitizeKbFileName,
  serializeVaultKbMarkdown,
} from "./vault-kb-core.mjs";

export function resolveSafeVaultKbRoot(customRoot = "") {
  const raw = String(customRoot || "").trim() || DEFAULT_VAULT_KB_ROOT;
  const resolved = resolve(raw);
  // システムルート直下などの危険パスを拒否
  const parts = resolved.split(sep).filter(Boolean);
  if (parts.length < 2) {
    throw new Error("安全のため、ホームディレクトリ配下のフォルダパスを指定してください。");
  }
  return resolved;
}

export async function ensureVaultKbDirectories(rootDir) {
  const safeRoot = resolveSafeVaultKbRoot(rootDir);
  await mkdir(safeRoot, { recursive: true });
  for (const sub of VAULT_KB_TYPES) {
    await mkdir(join(safeRoot, sub), { recursive: true });
  }
  return safeRoot;
}

async function collectMarkdownFilesRecursive(baseDir, currentDir = baseDir, acc = []) {
  if (!existsSync(currentDir)) return acc;
  const entries = await readdir(currentDir, { withFileTypes: true });
  for (const ent of entries) {
    if (ent.name.startsWith(".")) continue;
    const fullPath = join(currentDir, ent.name);
    if (ent.isDirectory()) {
      await collectMarkdownFilesRecursive(baseDir, fullPath, acc);
    } else if (ent.isFile() && extname(ent.name).toLowerCase() === ".md") {
      if (ent.name.toLowerCase() === "readme.md") continue;
      acc.push(fullPath);
    }
  }
  return acc;
}

/**
 * 指定ルート配下の全 .md を再帰走査し、既存インデックスと mtime を比較して高速差分更新する
 */
export async function scanVaultKbDirectory(rootDir, previousIndex = []) {
  const safeRoot = await ensureVaultKbDirectories(rootDir);
  const files = await collectMarkdownFilesRecursive(safeRoot);
  const prevByRelPath = new Map(
    (Array.isArray(previousIndex) ? previousIndex : [])
      .filter((it) => it?.relPath && !it.pendingFsSync)
      .map((it) => [it.relPath, it])
  );

  const items = [];
  for (const fullPath of files) {
    const relPath = relative(safeRoot, fullPath).split(sep).join("/");
    const st = await stat(fullPath);
    const mtimeMs = Math.round(st.mtimeMs);
    const prev = prevByRelPath.get(relPath);
    if (prev && prev.mtimeMs === mtimeMs && prev.rawSource !== undefined) {
      items.push(prev);
      continue;
    }
    const rawMd = await readFile(fullPath, "utf8");
    const parsed = parseVaultKbMarkdown(rawMd, relPath, {
      mtimeMs,
      mtimeIso: st.mtime.toISOString(),
    });
    items.push(parsed);
  }

  return {
    rootDir: safeRoot,
    items,
  };
}

function assertInsideRoot(safeRoot, targetPath) {
  const resolved = resolve(targetPath);
  if (resolved !== safeRoot && !resolved.startsWith(`${safeRoot}${sep}`)) {
    throw new Error("ルートフォルダ外へのファイル書き込みは許可されていません。");
  }
  return resolved;
}

/**
 * ナレッジ項目を Vault の該当種別サブフォルダへ .md ファイルとして保存・更新する
 * 種別やタイトル変更で保存先が変わった場合は旧ファイルを安全に置き換える
 */
export async function writeVaultKbMarkdownFile(rootDir, payload = {}, existingRelPath = "") {
  const safeRoot = await ensureVaultKbDirectories(rootDir);
  const type = normalizeKbType(payload.type, existingRelPath);
  const datePrefix = String(payload.collectedAt || payload.collected_at || new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10)).slice(0, 10);
  const safeTitle = sanitizeKbFileName(payload.title || "knowledge", "knowledge");

  let nextRelPath = "";
  if (existingRelPath) {
    const oldParts = String(existingRelPath).replace(/\\/g, "/").split("/");
    const oldFile = oldParts.pop() || `${datePrefix}_${safeTitle}.md`;
    // 種別サブフォルダが変わった場合は新しい種別フォルダへ移動
    nextRelPath = `${type}/${oldFile}`;
  } else {
    let candidate = `${type}/${datePrefix}_${safeTitle}.md`;
    let suffix = 2;
    while (existsSync(join(safeRoot, candidate))) {
      candidate = `${type}/${datePrefix}_${safeTitle}_${suffix}.md`;
      suffix += 1;
    }
    nextRelPath = candidate;
  }

  const fullDest = assertInsideRoot(safeRoot, join(safeRoot, nextRelPath));
  await mkdir(dirname(fullDest), { recursive: true });

  const markdownText =
    typeof payload.rawMarkdown === "string" && payload.rawMarkdown.trim()
      ? payload.rawMarkdown.replace(/\r\n/g, "\n")
      : serializeVaultKbMarkdown({ ...payload, type, relPath: nextRelPath });

  await writeFile(fullDest, markdownText, "utf8");

  if (existingRelPath && existingRelPath.replace(/\\/g, "/") !== nextRelPath) {
    const oldFull = assertInsideRoot(safeRoot, join(safeRoot, existingRelPath));
    if (existsSync(oldFull) && oldFull !== fullDest) {
      await unlink(oldFull).catch(() => {});
    }
  }

  const st = await stat(fullDest);
  const parsed = parseVaultKbMarkdown(markdownText, nextRelPath, {
    mtimeMs: Math.round(st.mtimeMs),
    mtimeIso: st.mtime.toISOString(),
  });
  return { item: parsed, rawMarkdown: markdownText };
}

export async function readVaultKbRawMarkdown(rootDir, relPath = "") {
  const safeRoot = resolveSafeVaultKbRoot(rootDir);
  const cleanRel = String(relPath || "").replace(/\\/g, "/").replace(/^\/+/, "");
  if (!cleanRel) return "";
  const fullPath = assertInsideRoot(safeRoot, join(safeRoot, cleanRel));
  if (!existsSync(fullPath)) return "";
  return readFile(fullPath, "utf8");
}

export async function deleteVaultKbMarkdownFile(rootDir, relPath = "") {
  const safeRoot = resolveSafeVaultKbRoot(rootDir);
  const cleanRel = String(relPath || "").replace(/\\/g, "/").replace(/^\/+/, "");
  if (!cleanRel) return false;
  const fullPath = assertInsideRoot(safeRoot, join(safeRoot, cleanRel));
  if (!existsSync(fullPath)) return false;
  await unlink(fullPath);
  return true;
}
