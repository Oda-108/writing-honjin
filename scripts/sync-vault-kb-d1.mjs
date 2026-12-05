#!/usr/bin/env node
/**
 * ローカルの Obsidian Vault (/Users/od/2nd-Brain/03_知識ベース/執筆本陣ナレッジ) と
 * Cloudflare D1 の vault_kb_index を双方向同期するスクリプト
 * - ローカルの全 .md を読み取り → D1 のインデックスを最新化
 * - Web/iPhoneからX URL取込された未書き出しアイテム (pending_fs_sync=1) があれば、ローカル該当サブフォルダへ .md として保存
 */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { DEFAULT_VAULT_KB_ROOT } from "../lib/vault-kb-core.mjs";
import { ensureVaultKbDirectories, readVaultKbRawMarkdown, scanVaultKbDirectory } from "../lib/vault-kb-fs.mjs";

const API_BASE = process.env.HONJIN_API_BASE || "https://writing-honjin.dearestdesign02-inc.workers.dev";
const OWNER_TOKEN = process.env.HONJIN_SYNC_OWNER || "u_5f5367340fa246b2";
const ROOT_DIR = process.env.VAULT_KB_ROOT || DEFAULT_VAULT_KB_ROOT;

const safeRoot = await ensureVaultKbDirectories(ROOT_DIR);
const { items } = await scanVaultKbDirectory(safeRoot, []);

const filesPayload = [];
for (const it of items) {
  const rawMarkdown = await readVaultKbRawMarkdown(safeRoot, it.relPath);
  if (rawMarkdown) {
    filesPayload.push({
      relPath: it.relPath,
      rawMarkdown,
      mtimeMs: it.mtimeMs,
    });
  }
}

const syncRes = await fetch(`${API_BASE}/api/vault-kb/sync-fs`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "X-Owner-Token": OWNER_TOKEN,
    Origin: API_BASE,
  },
  body: JSON.stringify({
    files: filesPayload,
    fullDirectoryScan: true,
  }),
});

if (!syncRes.ok) {
  const errTxt = await syncRes.text();
  throw new Error(`Sync failed (${syncRes.status}): ${errTxt}`);
}

const data = await syncRes.json();
const pending = Array.isArray(data.pendingToWrite) ? data.pendingToWrite : [];
const writtenIds = [];

for (const p of pending) {
  const cleanRel = String(p.relPath || "").replace(/\\/g, "/").replace(/^\/+/, "");
  if (!cleanRel || !p.rawMarkdown) continue;
  const fullDest = join(safeRoot, cleanRel);
  await mkdir(dirname(fullDest), { recursive: true });
  await writeFile(fullDest, String(p.rawMarkdown), "utf8");
  writtenIds.push(p.id);
}

if (writtenIds.length > 0) {
  await fetch(`${API_BASE}/api/vault-kb/sync-fs`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Owner-Token": OWNER_TOKEN,
      Origin: API_BASE,
    },
    body: JSON.stringify({
      files: [],
      markSyncedIds: writtenIds,
    }),
  });
}

console.log(
  `Synced Vault KB (${safeRoot}): uploaded=${filesPayload.length}, writtenFromCloud=${writtenIds.length}, totalIndexed=${data.config?.totalCount || 0}`
);
