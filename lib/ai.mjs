import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import {
  CHAR_APPEARANCE_PRESETS,
  DEFAULT_GEMINI_IMAGE_MODEL,
  DEFAULT_GEMINI_MODEL,
  DEFAULT_IMAGE_PROVIDER,
  DEFAULT_OPENAI_IMAGE_MODEL,
  analyzeTwoAxisWithAiCore,
  buildGenerationPrompt,
  buildQuickThumbnailPromptCore,
  callGeminiCore,
  detectAiProviderAndModel,
  draftVaultKbAnalysisWithGeminiCore,
  expandCrossPlatformCore,
  extractKnowledgeAssetsWithAiCore,
  extractPatternsBulkCore,
  generateFunnelCopyCore,
  generateGeminiImageCore,
  generateOpenAIImageCore,
  generateRepliesBatchCore,
  generateRepliesCore,
  hasAnyAiKey,
  hydrateGenerationResult,
  isSalesLpSubType,
  isUserAbortError,
  issueGeminiLiveSessionCore,
  normalizeAudioMimeType,
  normalizeGeminiModelId,
  normalizeKeyRing,
  parseImageDataUrl,
  preserveReferenceArticleWithClosing,
  rewriteSelectionVariantsCore,
  rewriteSelectionWithGeminiCore,
  transcribeAudioVerbatimCore,
} from "./ai-core.mjs";

import { DEFAULT_GOOGLE_CLIENT_ID } from "./auth-core.mjs";

export {
  CHAR_APPEARANCE_PRESETS,
  buildGenerationPrompt,
  buildQuickThumbnailPromptCore,
  detectAiProviderAndModel,
  generateFunnelCopyCore,
  hasAnyAiKey,
  hydrateGenerationResult,
  isSalesLpSubType,
  isUserAbortError,
  normalizeAudioMimeType,
  normalizeGeminiModelId,
  normalizeKeyRing,
  parseImageDataUrl,
  preserveReferenceArticleWithClosing,
  rewriteSelectionVariantsCore,
};

export function buildServerKeyRing(userKeys = {}, allowServerFallback = true) {
  const ring = normalizeKeyRing(userKeys?.apiKey || null, userKeys);
  return {
    gemini: resolveGeminiKey(ring.gemini, allowServerFallback),
    anthropic: resolveAnthropicKey(ring.anthropic, allowServerFallback),
    openai: resolveOpenAIKey(ring.openai, allowServerFallback),
    xai: resolveXaiKey(ring.xai, allowServerFallback),
  };
}

export async function rewriteSelectionWithGemini(opts = {}) {
  const allowFallback = opts.allowServerFallback ?? true;
  const ring = buildServerKeyRing(opts.apiKeys || opts.apiKey, allowFallback);
  return rewriteSelectionWithGeminiCore({
    ...opts,
    apiKey: ring,
    apiKeys: ring,
  });
}

export async function draftVaultKbAnalysisWithGemini(opts = {}) {
  const allowFallback = opts.allowServerFallback ?? true;
  const ring = buildServerKeyRing(opts.apiKeys || opts.apiKey, allowFallback);
  return draftVaultKbAnalysisWithGeminiCore({
    ...opts,
    apiKey: ring,
    apiKeys: ring,
  });
}

export async function transcribeAudioVerbatim(opts = {}) {
  const allowFallback = opts.allowServerFallback ?? true;
  const ring = buildServerKeyRing(opts.apiKeys || opts.apiKey, allowFallback);
  return transcribeAudioVerbatimCore({
    ...opts,
    apiKey: ring,
    apiKeys: ring,
  });
}

export async function generateRepliesWithAi(opts = {}) {
  const allowFallback = opts.allowServerFallback ?? true;
  const ring = buildServerKeyRing(opts.apiKeys || opts.apiKey, allowFallback);
  return generateRepliesCore({
    ...opts,
    apiKey: ring,
    apiKeys: ring,
  });
}

export async function generateRepliesBatchWithAi(opts = {}) {
  const allowFallback = opts.allowServerFallback ?? true;
  const ring = buildServerKeyRing(opts.apiKeys || opts.apiKey, allowFallback);
  return generateRepliesBatchCore({
    ...opts,
    apiKey: ring,
    apiKeys: ring,
  });
}

export async function issueGeminiLiveSession(opts = {}) {
  const allowFallback = opts.allowServerFallback ?? true;
  const rawUserGemini = String(opts.userGeminiKey || opts.apiKeys?.gemini || "").trim();
  const effectiveGeminiKey = resolveGeminiKey(rawUserGemini, allowFallback);
  return issueGeminiLiveSessionCore({
    ...opts,
    geminiApiKey: effectiveGeminiKey,
    isUserOwnKey: Boolean(rawUserGemini),
  });
}

export async function expandCrossPlatformWithAi(opts = {}) {
  const allowFallback = opts.allowServerFallback ?? true;
  const ring = buildServerKeyRing(opts.apiKeys || opts.apiKey, allowFallback);
  return expandCrossPlatformCore({
    ...opts,
    apiKey: ring,
    apiKeys: ring,
  });
}

export async function generateFunnelCopy(opts = {}) {
  const allowFallback = opts.allowServerFallback ?? true;
  const ring = buildServerKeyRing(opts.apiKeys || opts.apiKey, allowFallback);
  return generateFunnelCopyCore({
    ...opts,
    apiKey: ring,
    apiKeys: ring,
  });
}

export async function analyzeTwoAxisWithAi(opts = {}) {
  const allowFallback = opts.allowServerFallback ?? true;
  const ring = buildServerKeyRing(opts.apiKeys || opts.apiKey, allowFallback);
  return analyzeTwoAxisWithAiCore({
    ...opts,
    apiKey: ring,
    apiKeys: ring,
  });
}

export function getApiConfigStatus(options = {}) {
  const publicByokOnly = Boolean(options.publicByokOnly || process.env.PUBLIC_BYOK_ONLY === "1");
  const passcodeRequired = Boolean(options.passcodeRequired || process.env.ACCESS_PASSCODE);
  const geminiKey = publicByokOnly ? "" : process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "";
  const anthropicKey = publicByokOnly ? "" : process.env.ANTHROPIC_API_KEY || "";
  const openaiKey = publicByokOnly ? "" : process.env.OPENAI_API_KEY || "";
  const xaiKey = publicByokOnly ? "" : process.env.XAI_API_KEY || "";
  const googleClientId = String(options.googleClientId || process.env.GOOGLE_CLIENT_ID || DEFAULT_GOOGLE_CLIENT_ID).trim();
  const providerRaw = String(process.env.IMAGE_PROVIDER || DEFAULT_IMAGE_PROVIDER).toLowerCase();
  return {
    publicByokOnly,
    passcodeRequired,
    googleClientId,
    serverGeminiFallback: Boolean(geminiKey),
    geminiConfigured: Boolean(geminiKey),
    geminiKeyHint: geminiKey ? `...${geminiKey.slice(-4)}` : "",
    geminiModel: normalizeGeminiModelId(process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL),
    serverAnthropicFallback: Boolean(anthropicKey),
    anthropicConfigured: Boolean(anthropicKey),
    anthropicKeyHint: anthropicKey ? `...${anthropicKey.slice(-4)}` : "",
    imageProvider: providerRaw === "openai" ? "openai" : "gemini",
    geminiImageModel: normalizeGeminiModelId(process.env.GEMINI_IMAGE_MODEL || DEFAULT_GEMINI_IMAGE_MODEL),
    serverOpenaiFallback: Boolean(openaiKey),
    openaiConfigured: Boolean(openaiKey),
    openaiKeyHint: openaiKey ? `...${openaiKey.slice(-4)}` : "",
    openaiImageModel: process.env.OPENAI_IMAGE_MODEL || DEFAULT_OPENAI_IMAGE_MODEL,
    serverXaiFallback: Boolean(xaiKey),
    xaiConfigured: Boolean(xaiKey),
    xaiKeyHint: xaiKey ? `...${xaiKey.slice(-4)}` : "",
  };
}

export function resolveGeminiKey(userApiKey, allowServerFallback = true) {
  if (userApiKey && String(userApiKey).trim()) return String(userApiKey).trim();
  if (allowServerFallback && process.env.PUBLIC_BYOK_ONLY !== "1") {
    return process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "";
  }
  return "";
}

export function resolveAnthropicKey(userApiKey, allowServerFallback = true) {
  if (userApiKey && String(userApiKey).trim()) return String(userApiKey).trim();
  if (allowServerFallback && process.env.PUBLIC_BYOK_ONLY !== "1") {
    return process.env.ANTHROPIC_API_KEY || "";
  }
  return "";
}

export function resolveXaiKey(userApiKey, allowServerFallback = true) {
  if (userApiKey && String(userApiKey).trim()) return String(userApiKey).trim();
  if (allowServerFallback && process.env.PUBLIC_BYOK_ONLY !== "1") {
    return process.env.XAI_API_KEY || "";
  }
  return "";
}

export function resolveOpenAIKey(userApiKey, allowServerFallback = true) {
  if (userApiKey && String(userApiKey).trim()) return String(userApiKey).trim();
  if (allowServerFallback && process.env.PUBLIC_BYOK_ONLY !== "1") {
    return process.env.OPENAI_API_KEY || "";
  }
  return "";
}

export async function callGemini({
  systemInstruction,
  userPrompt,
  audioBase64 = null,
  audioMimeType = null,
  referenceImages = [],
  model = null,
  temperature = 0.7,
  thinkingBudget = 2048,
  thinkingLevel = null,
  idleTimeoutMs = 45000,
  maxOutputTokens = 8192,
  apiKey = null,
  apiKeys = null,
  allowServerFallback = true,
  onProgress = null,
  signal = null,
}) {
  const ring = buildServerKeyRing(apiKeys || apiKey, allowServerFallback);
  return callGeminiCore({
    apiKey: ring,
    apiKeys: ring,
    systemInstruction,
    userPrompt,
    audioBase64,
    audioMimeType,
    referenceImages,
    model: model || process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
    temperature,
    thinkingBudget,
    thinkingLevel,
    idleTimeoutMs,
    maxOutputTokens,
    onProgress,
    signal,
  });
}

export const generateWithGemini = callGemini;

export async function extractPatternsBulkWithGemini(rawText, targetType = "post", memo = "", model = null, auth = {}) {
  const ring = buildServerKeyRing(
    auth.apiKeys || {
      gemini: auth.geminiKey,
      anthropic: auth.anthropicKey,
      openai: auth.openaiKey,
      xai: auth.xaiKey,
    },
    auth.allowServerFallback !== false
  );
  return extractPatternsBulkCore({
    apiKey: ring,
    apiKeys: ring,
    rawText,
    targetType,
    memo,
    model: model || process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
  });
}

export async function extractPatternWithGemini(postText, memo = "", model = null, auth = {}) {
  const res = await extractPatternsBulkWithGemini(postText, "post", memo, model, auth);
  const first = res.parsed?.patterns?.[0] || res.parsed || {};
  return { ...res, parsed: first };
}

export async function extractKnowledgeAssetsWithGemini(text, sourceType = "muse_reply", model = null, auth = {}) {
  const ring = buildServerKeyRing(
    auth.apiKeys || {
      gemini: auth.geminiKey,
      anthropic: auth.anthropicKey,
      openai: auth.openaiKey,
      xai: auth.xaiKey,
    },
    auth.allowServerFallback !== false
  );
  return extractKnowledgeAssetsWithAiCore({
    apiKey: ring,
    apiKeys: ring,
    text,
    sourceType,
    model: model || process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
  });
}

export async function generateArticleImage({
  provider = null,
  prompt,
  regenInstruction = "",
  referenceImages = [],
  charImageRef = null,
  size = "9:16",
  fontPreset = "",
  fontCustom = "",
  charStyle = "",
  charVisualNote = "",
  thumbMainText = "",
  thumbSubText = "",
  thumbTextNote = "",
  quality = "medium",
  model = null,
  generatedDir = null,
  geminiApiKey = null,
  openaiApiKey = null,
  allowServerFallback = true,
}) {
  const chosenProvider = String(provider || process.env.IMAGE_PROVIDER || DEFAULT_IMAGE_PROVIDER).toLowerCase();
  if (chosenProvider === "openai") {
    const out = await generateOpenAIImageCore({
      apiKey: resolveOpenAIKey(openaiApiKey, allowServerFallback),
      prompt,
      regenInstruction,
      referenceImages,
      charImageRef,
      size,
      fontPreset,
      fontCustom,
      charStyle,
      charVisualNote,
      thumbMainText,
      thumbSubText,
      thumbTextNote,
      quality,
      model: model || process.env.OPENAI_IMAGE_MODEL || DEFAULT_OPENAI_IMAGE_MODEL,
    });
    if (generatedDir) {
      await writeFile(join(generatedDir, out.filename), Buffer.from(out.base64, "base64"));
      return {
        id: out.id,
        provider: out.provider,
        model: out.model,
        size: out.size,
        quality: out.quality,
        filename: out.filename,
        imageUrl: `/generated/${out.filename}`,
        revisedPrompt: out.revisedPrompt,
        createdAt: out.createdAt,
      };
    }
    return {
      id: out.id,
      provider: out.provider,
      model: out.model,
      size: out.size,
      quality: out.quality,
      filename: out.filename,
      imageUrl: out.dataUrl,
      revisedPrompt: out.revisedPrompt,
      createdAt: out.createdAt,
    };
  }

  const out = await generateGeminiImageCore({
    apiKey: resolveGeminiKey(geminiApiKey, allowServerFallback),
    prompt,
    regenInstruction,
    referenceImages,
    charImageRef,
    size,
    fontPreset,
    fontCustom,
    charStyle,
    charVisualNote,
    thumbMainText,
    thumbSubText,
    thumbTextNote,
    model: model || process.env.GEMINI_IMAGE_MODEL || DEFAULT_GEMINI_IMAGE_MODEL,
  });
  if (generatedDir) {
    await writeFile(join(generatedDir, out.filename), Buffer.from(out.base64, "base64"));
    return {
      id: out.id,
      provider: out.provider,
      model: out.model,
      size: out.size,
      filename: out.filename,
      imageUrl: `/generated/${out.filename}`,
      createdAt: out.createdAt,
    };
  }
  return {
    id: out.id,
    provider: out.provider,
    model: out.model,
    size: out.size,
    filename: out.filename,
    imageUrl: out.dataUrl,
    createdAt: out.createdAt,
  };
}
