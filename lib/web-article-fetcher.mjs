// Pure Web-Standard Article & Sales LP Free-Part Fetcher
// Node.js 22+ & Cloudflare Workers compatible (0 external/node:* imports)

const MAX_URL_LENGTH = 2048;
const MAX_REDIRECTS = 4;
const PAYWALL_BOUNDARY_MARKER =
  "--- [ここまで無料公開パート ／ この直後に有料購入ライン・購入ボタン配置] ---";

const DEFAULT_BROWSER_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

function createFetcherError(message, statusCode = 400) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

function isPrivateOrReservedIpv4(host) {
  const parts = host.split(".");
  if (parts.length !== 4) return false;
  if (!parts.every((p) => /^\d{1,3}$/.test(p))) return false;
  const nums = parts.map((p) => Number(p));
  if (nums.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true;

  const [a, b] = nums;
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 127) return true; // 127.0.0.0/8 loopback
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local / cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
  if (a === 198 && (b === 18 || b === 19)) return true; // benchmark
  if (a >= 224) return true; // multicast & broadcast
  return false;
}

function isBlockedHostname(rawHostname) {
  const host = String(rawHostname || "")
    .trim()
    .toLowerCase()
    .replace(/\.+$/g, "");
  if (!host) return true;

  // IPv6 literal (e.g. [::1], [fe80::1], [::ffff:127.0.0.1])
  if (host.startsWith("[") || host.includes(":")) {
    const bare = host.replace(/^\[|\]$/g, "");
    if (
      bare === "::1" ||
      bare === "::" ||
      bare === "0:0:0:0:0:0:0:1" ||
      bare === "0:0:0:0:0:0:0:0" ||
      bare.startsWith("fe8") ||
      bare.startsWith("fe9") ||
      bare.startsWith("fea") ||
      bare.startsWith("feb") ||
      bare.startsWith("fc") ||
      bare.startsWith("fd") ||
      bare.includes("127.") ||
      bare.includes("10.") ||
      bare.includes("192.168.") ||
      bare.includes("169.254.") ||
      bare.startsWith("::ffff:")
    ) {
      return true;
    }
    return false;
  }

  // Exact internal hostnames & suffixes
  const blockedExact = new Set([
    "localhost",
    "0.0.0.0",
    "metadata",
    "metadata.google.internal",
    "instance-data",
    "kubernetes",
    "kubernetes.default",
  ]);
  if (blockedExact.has(host)) return true;

  const blockedSuffixes = [
    ".localhost",
    ".local",
    ".internal",
    ".intranet",
    ".corp",
    ".lan",
    ".home.arpa",
    ".localdomain",
  ];
  if (blockedSuffixes.some((sfx) => host.endsWith(sfx))) return true;

  // Single-label host without TLD (e.g. http://redis:6379 or http://2130706433)
  if (!host.includes(".")) return true;

  // Decimal/hex/octal encoded IP tricks (e.g. 0x7f.0.0.1 or 0177.0.0.1)
  const labels = host.split(".");
  if (labels.every((lbl) => /^(?:0x[0-9a-f]+|\d+)$/i.test(lbl))) {
    if (!labels.every((lbl) => /^(?:0|[1-9]\d{0,2})$/.test(lbl))) {
      return true; // Reject octal/hex/integer IP representations
    }
    if (isPrivateOrReservedIpv4(host)) {
      return true;
    }
  }

  return false;
}

/**
 * SSRF 防御付き URL 検証（http: / https: のみ許可、ローカル/プライベートIP・内部ドメイン即時拒否）
 */
export function validateSafePublicArticleUrl(rawUrl) {
  const trimmed = String(rawUrl || "").trim();
  if (!trimmed) {
    throw createFetcherError("取得する記事のURLを入力してください。", 400);
  }
  if (trimmed.length > MAX_URL_LENGTH) {
    throw createFetcherError("URLが長すぎます（2048文字以内にしてください）。", 400);
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw createFetcherError("有効なURL形式（https://...）で入力してください。", 400);
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw createFetcherError("http:// または https:// で始まる公開URLのみ取得できます。", 400);
  }
  if (parsed.username || parsed.password) {
    throw createFetcherError("認証情報を含むURLは取得できません。", 400);
  }
  if (isBlockedHostname(parsed.hostname)) {
    throw createFetcherError(
      "セキュリティ保護のため、ローカル環境や内部ネットワークのアドレスは取得できません。",
      400
    );
  }

  parsed.hash = "";
  return parsed;
}

export function detectArticlePlatform(urlObj) {
  const parsed = urlObj instanceof URL ? urlObj : new URL(String(urlObj));
  const host = parsed.hostname.toLowerCase();
  if (host === "note.com" || host.endsWith(".note.com") || host === "note.mu") {
    return "note";
  }
  if (host === "brain-market.com" || host.endsWith(".brain-market.com")) {
    return "brain";
  }
  if (host === "tips.jp" || host.endsWith(".tips.jp")) {
    return "tips";
  }
  return "web";
}

function createCombinedAbortController(timeoutMs = 14000, externalSignal) {
  const controller = new AbortController();
  let timer = null;
  if (externalSignal?.aborted) {
    controller.abort();
  } else if (externalSignal && typeof externalSignal.addEventListener === "function") {
    externalSignal.addEventListener("abort", () => controller.abort(), { once: true });
  }
  if (Number.isFinite(timeoutMs) && timeoutMs > 0) {
    timer = setTimeout(() => controller.abort(), timeoutMs);
  }
  return {
    signal: controller.signal,
    cleanup() {
      if (timer) clearTimeout(timer);
    },
  };
}

async function safeFetchWithSsrfGuard(
  targetUrl,
  { fetchImpl = fetch, timeoutMs = 14000, signal, headers = {} } = {}
) {
  let currentUrlObj = validateSafePublicArticleUrl(targetUrl);

  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    const { signal: combinedSignal, cleanup } = createCombinedAbortController(timeoutMs, signal);
    let res;
    try {
      res = await fetchImpl(currentUrlObj.toString(), {
        method: "GET",
        redirect: "manual",
        signal: combinedSignal,
        headers: {
          "User-Agent": DEFAULT_BROWSER_UA,
          Accept: "text/html,application/json,text/plain;q=0.9,*/*;q=0.8",
          "Accept-Language": "ja,en-US;q=0.9,en;q=0.8",
          ...headers,
        },
      });
    } catch (err) {
      cleanup();
      if (err?.name === "AbortError") {
        throw createFetcherError("記事ページの取得がタイムアウトまたは中断されました。", 504);
      }
      throw createFetcherError(
        `記事ページへ接続できませんでした: ${err?.message || "network error"}`,
        502
      );
    }
    cleanup();

    if (res && res.status >= 300 && res.status < 400 && typeof res.headers?.get === "function") {
      const loc = res.headers.get("location");
      if (loc) {
        const nextUrl = new URL(loc, currentUrlObj).toString();
        currentUrlObj = validateSafePublicArticleUrl(nextUrl);
        continue;
      }
    }

    if (res?.url) {
      validateSafePublicArticleUrl(res.url);
    }

    return { res, finalUrl: currentUrlObj.toString() };
  }

  throw createFetcherError("リダイレクト回数が上限を超えたため取得を中止しました。", 502);
}

export function decodeHtmlEntities(raw = "") {
  return String(raw || "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&yen;/gi, "¥")
    .replace(/&mdash;/gi, "-")
    .replace(/&ndash;/gi, "-")
    .replace(/&hellip;/gi, "…")
    .replace(/&bull;/gi, "・")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex) => {
      const cp = parseInt(hex, 16);
      return Number.isFinite(cp) && cp > 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : "";
    })
    .replace(/&#(\d+);/g, (_m, dec) => {
      const cp = parseInt(dec, 10);
      return Number.isFinite(cp) && cp > 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : "";
    })
    .replace(/&amp;/gi, "&");
}

function stripInlineTags(htmlFragment = "") {
  return decodeHtmlEntities(
    String(htmlFragment || "")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<[^>]+>/g, "")
  )
    .replace(/[ \t\f\v]+/g, " ")
    .trim();
}

/**
 * HTML断片を見出し・段落・箇条書き・引用構造を維持したクリーンなMarkdownへ変換する。
 */
export function htmlToStructuredMarkdown(rawHtml = "", { stripNavFooter = false } = {}) {
  let html = String(rawHtml || "");
  if (!html.trim()) return "";

  // スクリプト・スタイル・SVG等の非表示要素を除去
  html = html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, "")
    .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, "")
    .replace(/<canvas\b[^>]*>[\s\S]*?<\/canvas>/gi, "")
    .replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, "");

  if (stripNavFooter) {
    html = html
      .replace(/<nav\b[^>]*>[\s\S]*?<\/nav>/gi, "")
      .replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/gi, "")
      .replace(/<aside\b[^>]*>[\s\S]*?<\/aside>/gi, "");
  }

  // 見出し (h1〜h4)
  html = html
    .replace(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi, (_m, inner) => {
      const txt = stripInlineTags(inner).replace(/\n+/g, " ").trim();
      return txt ? `\n\n# ${txt}\n\n` : "\n\n";
    })
    .replace(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi, (_m, inner) => {
      const txt = stripInlineTags(inner).replace(/\n+/g, " ").trim();
      return txt ? `\n\n## ${txt}\n\n` : "\n\n";
    })
    .replace(/<h3\b[^>]*>([\s\S]*?)<\/h3>/gi, (_m, inner) => {
      const txt = stripInlineTags(inner).replace(/\n+/g, " ").trim();
      return txt ? `\n\n### ${txt}\n\n` : "\n\n";
    })
    .replace(/<h4\b[^>]*>([\s\S]*?)<\/h4>/gi, (_m, inner) => {
      const txt = stripInlineTags(inner).replace(/\n+/g, " ").trim();
      return txt ? `\n\n#### ${txt}\n\n` : "\n\n";
    });

  // 引用 (blockquote)
  html = html.replace(/<blockquote\b[^>]*>([\s\S]*?)<\/blockquote>/gi, (_m, inner) => {
    const clean = stripInlineTags(inner);
    if (!clean) return "\n\n";
    const quoted = clean
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => `> ${line}`)
      .join("\n");
    return `\n\n${quoted}\n\n`;
  });

  // 箇条書き (li)
  html = html.replace(/<li\b[^>]*>([\s\S]*?)<\/li>/gi, (_m, inner) => {
    const txt = stripInlineTags(inner).replace(/\n+/g, " ").trim();
    return txt ? `\n- ${txt}` : "";
  });

  // 強調ボタン・CTAリンク（セールスLPの購入・申込ボタンを視覚的に残す）
  html = html.replace(/<(button|a)\b[^>]*>([\s\S]*?)<\/\1>/gi, (full, tag, inner) => {
    const txt = stripInlineTags(inner).replace(/\n+/g, " ").trim();
    if (!txt) return "";
    if (
      tag.toLowerCase() === "button" ||
      /(?:購入|申し込|申込|参加する|手に入れる|受け取る|登録する|カートに入れ|続きを読む|今すぐ)/.test(txt)
    ) {
      return `\n\n[${txt}]\n\n`;
    }
    return txt;
  });

  // 太字
  html = html.replace(/<(?:strong|b)\b[^>]*>([\s\S]*?)<\/(?:strong|b)>/gi, (_m, inner) => {
    const txt = stripInlineTags(inner).replace(/\n+/g, " ").trim();
    return txt ? `**${txt}**` : "";
  });

  // 水平線・改行・段落ブロック
  html = html
    .replace(/<hr\b[^>]*\/?>/gi, "\n\n---\n\n")
    .replace(/<br\b[^>]*\/?>/gi, "\n")
    .replace(/<\/(?:p|div|section|article|ul|ol|table|tr|figure|figcaption|header|main)>/gi, "\n\n")
    .replace(/<(?:p|div|section|article|ul|ol|table|tr|figure|figcaption|header|main)\b[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, "");

  const decoded = decodeHtmlEntities(html);
  const cleanedLines = decoded
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.replace(/[ \t\f\v]+/g, " ").trim());

  return cleanedLines
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function extractMetaFromHtml(html = "") {
  const src = String(html || "");

  const findMeta = (patterns) => {
    for (const re of patterns) {
      const m = src.match(re);
      if (m && m[1]) {
        const val = decodeHtmlEntities(m[1]).trim();
        if (val) return val;
      }
    }
    return "";
  };

  const ogTitle = findMeta([
    /<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:title["']/i,
    /<title[^>]*>([\s\S]*?)<\/title>/i,
  ]);

  const author = findMeta([
    /<meta[^>]+name=["']author["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+name=["']author["']/i,
    /<meta[^>]+name=["']note:creator_name["'][^>]+content=["']([^"']+)["']/i,
  ]);

  return {
    title: ogTitle.replace(/\s*[|｜\-―]\s*(?:note|Brain|Tips).*$/i, "").trim(),
    author,
  };
}

function extractNextDataJson(html = "") {
  const match = String(html || "").match(
    /<script\b[^>]*id=["']__NEXT_DATA__["'][^>]*>([\s\S]*?)<\/script>/i
  );
  if (!match || !match[1]) return null;
  try {
    return JSON.parse(match[1].trim());
  } catch {
    return null;
  }
}

function appendPaywallMarkerIfNeeded(markdown, hasPaywallBoundary) {
  const clean = String(markdown || "").trim();
  if (!clean) return "";
  if (!hasPaywallBoundary) return clean;
  if (clean.includes("ここまで無料公開パート")) return clean;
  return `${clean}\n\n${PAYWALL_BOUNDARY_MARKER}`;
}

/**
 * ペイウォール境界文言またはLPフッター雑音の位置を検知して無料パート・CTA直後でクリーンに切る。
 */
function trimAtPaywallOrFooterNoise(markdown = "", { platform = "web" } = {}) {
  const lines = String(markdown || "").split("\n");
  const out = [];
  let detectedPaywall = false;
  let detectedPrice = "";

  const paywallLinePatterns = [
    /^\[?(?:この続きを(?:見る|読む)には|続きを(?:見る|読む)には購入|ここから先は有料|有料部分|記事を購入する|購入して続きを(?:見る|読む)|この記事の続きは有料)/,
    /この続きを見るには購入する必要があります/,
    /ここから先は有料(?:パート|記事|エリア|会員限定)です/,
    /残り\s*[\d,]+\s*文字.*購入/,
  ];

  const hardFooterNoisePatterns = [
    /^(?:#+\s*)?(?:人気記事ランキング|おすすめの記事|関連記事|あわせて読みたい|新着記事一覧|同じカテゴリーの記事)$/,
    /^特定商取引法に基づく表記$/,
    /^Copyright\s*(?:©|\(c\))/i,
    /^All\s+Rights\s+Reserved\.?$/i,
  ];

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i].trim();

    if (!detectedPrice) {
      const priceMatch = line.match(/(?:価格|販売価格|料金)?\s*[¥￥]\s*([1-9][\d,]{2,6})(?:\s*円|\s*（税込）|\b)/);
      if (priceMatch) {
        detectedPrice = `¥${Number(priceMatch[1].replace(/,/g, "")).toLocaleString()}`;
      }
    }

    if (paywallLinePatterns.some((re) => re.test(line))) {
      detectedPaywall = true;
      break;
    }

    // すでに本文を取得済みの状態で明確なランキング/特商法フッターに入ったら打ち切る
    const joinedLen = out.join("\n").length;
    if (
      joinedLen >= 80 &&
      hardFooterNoisePatterns.some((re) => re.test(line))
    ) {
      break;
    }

    out.push(lines[i]);
  }

  const trimmed = out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  return {
    markdown: trimmed,
    detectedPaywall,
    detectedPrice,
  };
}

async function fetchJinaReaderFallback(
  targetUrl,
  { fetchImpl = fetch, timeoutMs = 14000, signal } = {}
) {
  validateSafePublicArticleUrl(targetUrl);
  const jinaUrl = `https://r.jina.ai/${targetUrl}`;
  const { signal: combinedSignal, cleanup } = createCombinedAbortController(timeoutMs, signal);
  try {
    const res = await fetchImpl(jinaUrl, {
      method: "GET",
      signal: combinedSignal,
      headers: {
        Accept: "text/plain, text/markdown;q=0.9",
        "X-Return-Format": "markdown",
      },
    });
    cleanup();
    if (!res || !res.ok) return "";
    const text = await res.text();
    if (!text) return "";
    // Jina Reader ヘッダメタ行 (Title: / URL Source: / Markdown Content:) を整形
    const markerIdx = text.indexOf("Markdown Content:");
    const bodyPart = markerIdx >= 0 ? text.slice(markerIdx + "Markdown Content:".length) : text;
    if (/^\s*<(?:!doctype\s+html|html)\b/i.test(bodyPart)) {
      return htmlToStructuredMarkdown(bodyPart, { stripNavFooter: true });
    }
    return bodyPart.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  } catch {
    cleanup();
    return "";
  }
}

async function fetchNoteArticle(urlObj, opts) {
  const keyMatch = urlObj.pathname.match(/\/n\/([a-zA-Z0-9_-]+)/);
  const noteKey = keyMatch ? keyMatch[1] : "";

  if (noteKey) {
    const apiUrl = `https://note.com/api/v3/notes/${encodeURIComponent(noteKey)}`;
    try {
      const { res } = await safeFetchWithSsrfGuard(apiUrl, {
        ...opts,
        headers: { Accept: "application/json" },
      });
      if (res && res.ok) {
        const rawText = await res.text();
        const parsedJson = rawText ? JSON.parse(rawText) : null;
        const noteData = parsedJson?.data && typeof parsedJson.data === "object" ? parsedJson.data : parsedJson;

        if (noteData && (noteData.body || noteData.free_body || noteData.name || noteData.title)) {
          const title = String(noteData.name || noteData.title || "").trim();
          const author = String(
            noteData.user?.nickname ||
              noteData.user?.name ||
              noteData.user?.urlname ||
              noteData.author ||
              ""
          ).trim();
          const priceNum = Number(noteData.price || 0);
          const hasPaywallBoundary = Boolean(
            priceNum > 0 ||
              noteData.is_limited ||
              noteData.separator !== null && noteData.separator !== undefined ||
              Number(noteData.remained_char_num || 0) > 0 ||
              Number(noteData.pay_char_count || 0) > 0 ||
              noteData.can_read === false
          );
          const priceLabel =
            priceNum > 0
              ? `¥${Math.round(priceNum).toLocaleString()}`
              : hasPaywallBoundary
                ? "有料記事"
                : "無料公開";

          const rawBodyHtml = String(
            noteData.body || noteData.free_body || noteData.body_preview || ""
          );
          let md = htmlToStructuredMarkdown(rawBodyHtml, { stripNavFooter: false });
          if (title && !md.startsWith(`# ${title}`)) {
            md = `# ${title}\n\n${md}`.trim();
          }
          const finalMd = appendPaywallMarkerIfNeeded(md, hasPaywallBoundary);

          if (finalMd.length >= 20) {
            return {
              ok: true,
              url: urlObj.toString(),
              platform: "note",
              title,
              author,
              hasPaywallBoundary,
              priceLabel,
              charCount: finalMd.length,
              contentMarkdown: finalMd,
            };
          }
        }
      }
    } catch {
      // API失敗時は下のHTMLフォールバックへ進む
    }
  }

  return fetchHtmlOrNextDataArticle(urlObj, "note", opts);
}

function findArticlePayloadInNextData(nextData) {
  const pageProps = nextData?.props?.pageProps;
  if (!pageProps || typeof pageProps !== "object") return null;

  const directKeys = [
    "article",
    "content",
    "post",
    "item",
    "note",
    "brain",
    "tip",
    "product",
    "articleDetail",
    "data",
  ];
  for (const key of directKeys) {
    const cand = pageProps[key];
    if (cand && typeof cand === "object" && !Array.isArray(cand)) {
      if (
        cand.title ||
        cand.name ||
        cand.freeContent ||
        cand.free_content ||
        cand.freeBody ||
        cand.free_body ||
        cand.body ||
        cand.content ||
        cand.description
      ) {
        return cand;
      }
    }
  }
  if (pageProps.title && (pageProps.body || pageProps.freeContent || pageProps.free_body)) {
    return pageProps;
  }
  return null;
}

function extractMainHtmlContainer(fullHtml = "") {
  const src = String(fullHtml || "");
  const articleMatch = src.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i);
  if (articleMatch && stripInlineTags(articleMatch[1]).length >= 160) {
    return articleMatch[1];
  }
  const mainMatch = src.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  if (mainMatch && stripInlineTags(mainMatch[1]).length >= 160) {
    return mainMatch[1];
  }
  const bodyMatch = src.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
  return bodyMatch ? bodyMatch[1] : src;
}

async function fetchHtmlOrNextDataArticle(urlObj, platform, opts) {
  const { res, finalUrl } = await safeFetchWithSsrfGuard(urlObj.toString(), opts);
  if (!res.ok) {
    throw createFetcherError(
      `記事ページの取得に失敗しました（HTTP ${res.status}）。公開URLかご確認ください。`,
      res.status >= 400 && res.status < 500 ? 400 : 502
    );
  }

  const html = await res.text();
  const meta = extractMetaFromHtml(html);

  let title = meta.title;
  let author = meta.author;
  let hasPaywallBoundary = false;
  let priceLabel = "";
  let bodyMarkdown = "";

  let hasNextDataBody = false;

  // 1. Brain / Tips / Next.js 系 __NEXT_DATA__ 解析
  const nextData = extractNextDataJson(html);
  const articleObj = nextData ? findArticlePayloadInNextData(nextData) : null;
  if (articleObj) {
    title = String(articleObj.title || articleObj.name || title || "").trim();
    author = String(
      articleObj.user?.name ||
        articleObj.user?.nickname ||
        articleObj.author?.name ||
        articleObj.creator?.name ||
        articleObj.writer?.name ||
        author ||
        ""
    ).trim();

    const rawPrice = Number(articleObj.price ?? articleObj.amount ?? 0);
    if (Number.isFinite(rawPrice) && rawPrice > 0) {
      hasPaywallBoundary = true;
      priceLabel = `¥${Math.round(rawPrice).toLocaleString()}`;
    } else if (
      articleObj.isPaid ||
      articleObj.is_paid ||
      articleObj.hasPaywall ||
      articleObj.freeContent ||
      articleObj.free_content ||
      articleObj.freeBody ||
      articleObj.free_body
    ) {
      hasPaywallBoundary = true;
      priceLabel = "有料記事";
    }

    const rawContent = String(
      articleObj.freeContent ||
        articleObj.free_content ||
        articleObj.freeBody ||
        articleObj.free_body ||
        articleObj.previewBody ||
        articleObj.body ||
        articleObj.content ||
        articleObj.descriptionHtml ||
        articleObj.description ||
        ""
    );

    if (rawContent) {
      const looksLikeHtml = /<[a-z][\s\S]*>/i.test(rawContent);
      bodyMarkdown = looksLikeHtml
        ? htmlToStructuredMarkdown(rawContent, { stripNavFooter: false })
        : rawContent.replace(/\r\n/g, "\n").trim();
      if (bodyMarkdown.length >= 20) {
        hasNextDataBody = true;
      }
    }
  }

  // 2. HTML <article> / <main> / <body> からの構造維持抽出
  if (!hasNextDataBody && bodyMarkdown.length < 100) {
    const mainHtml = extractMainHtmlContainer(html);
    const extracted = htmlToStructuredMarkdown(mainHtml, { stripNavFooter: true });
    if (extracted.length > bodyMarkdown.length) {
      bodyMarkdown = extracted;
    }
    if (
      /この続きを(?:見る|読む)には|ここから先は有料|購入して続きを|記事を購入する/.test(html)
    ) {
      hasPaywallBoundary = true;
    }
  }

  // 3. クライアントサイドSPA等で本文が極端に短い場合は Jina Reader フォールバック
  if (!hasNextDataBody && bodyMarkdown.length < 120) {
    const jinaMd = await fetchJinaReaderFallback(finalUrl, opts);
    if (jinaMd.length > bodyMarkdown.length) {
      bodyMarkdown = jinaMd;
    }
  }

  const trimmedResult = trimAtPaywallOrFooterNoise(bodyMarkdown, { platform });
  bodyMarkdown = trimmedResult.markdown;
  if (trimmedResult.detectedPaywall) {
    hasPaywallBoundary = true;
  }
  if (!priceLabel && trimmedResult.detectedPrice) {
    priceLabel = trimmedResult.detectedPrice;
  }
  if (!priceLabel && hasPaywallBoundary) {
    priceLabel = "有料記事";
  }

  if (!bodyMarkdown || bodyMarkdown.length < 15) {
    throw createFetcherError(
      "ページから本文テキストを抽出できませんでした。ログイン必須ページでないかご確認ください。",
      422
    );
  }

  if (title && !bodyMarkdown.startsWith(`# ${title}`) && !bodyMarkdown.startsWith("# ")) {
    bodyMarkdown = `# ${title}\n\n${bodyMarkdown}`.trim();
  }

  const contentMarkdown = appendPaywallMarkerIfNeeded(bodyMarkdown, hasPaywallBoundary);

  return {
    ok: true,
    url: finalUrl,
    platform,
    title: title || "取得した記事",
    author,
    hasPaywallBoundary,
    priceLabel,
    charCount: contentMarkdown.length,
    contentMarkdown,
  };
}

/**
 * note / Brain / Tips / 一般Web記事・セールスLP のURLから、
 * 無料公開パート（購入ライン・申込CTA直前まで）を綺麗な構造化Markdownとして取得する。
 */
export async function fetchWebArticleFreePartCore(
  rawUrl,
  { fetchImpl = fetch, timeoutMs = 14000, signal } = {}
) {
  const urlObj = validateSafePublicArticleUrl(rawUrl);
  const platform = detectArticlePlatform(urlObj);
  const opts = { fetchImpl, timeoutMs, signal };

  if (platform === "note") {
    return fetchNoteArticle(urlObj, opts);
  }
  return fetchHtmlOrNextDataArticle(urlObj, platform, opts);
}
