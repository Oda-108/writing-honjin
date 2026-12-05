import { readFile } from "node:fs/promises";
import { join } from "node:path";
import {
  buildPublicKnowledgeView,
  parseKnowledgeRawFiles,
  selectRoutedKnowledge,
} from "./knowledge-core.mjs";

export { buildPublicKnowledgeView, selectRoutedKnowledge };

export async function loadKnowledgeBase(knowledgeDir) {
  const [
    baseRulesRaw,
    routingRaw,
    techniquesRaw,
    lexiconRaw,
    micRaw,
    templateRaw,
  ] = await Promise.all([
    readFile(join(knowledgeDir, "00_アカウント基本設計・固定ルール.md"), "utf8"),
    readFile(join(knowledgeDir, "01_ルーティング設定_routing.json"), "utf8"),
    readFile(join(knowledgeDir, "02_技法モジュール_Technique_Modules_v2.md"), "utf8"),
    readFile(join(knowledgeDir, "03_機能別語彙辞書_StrongWord_Lexicon_v2.md"), "utf8"),
    readFile(join(knowledgeDir, "04_原文精読・ミクロ分析_MIC.md"), "utf8"),
    readFile(join(knowledgeDir, "05_投稿作成・依頼テンプレート.md"), "utf8"),
  ]);

  return parseKnowledgeRawFiles({
    baseRulesRaw,
    routingRaw,
    techniquesRaw,
    lexiconRaw,
    micRaw,
    templateRaw,
  });
}
