/**
 * Allowlist HTML sanitiser for blog content written in the admin rich text editor.
 * Every tag outside the allowlist is dropped (its text is kept), every attribute is
 * dropped except a safe href on links, and any stray "<" or ">" left in text is
 * escaped, so the output can never form a tag we did not emit ourselves.
 */

const ALLOWED_TAGS = new Set([
  "p", "br", "h2", "h3", "h4", "strong", "b", "em", "i", "u", "s",
  "ul", "ol", "li", "blockquote", "pre", "code", "a", "hr",
]);
const VOID_TAGS = new Set(["br", "hr"]);
/** Elements whose content is never text the author meant to publish. */
const DROP_WITH_CONTENT = /<(script|style|iframe|object|embed|noscript|template|svg|math)\b[\s\S]*?<\/\1\s*>/gi;
const TAG = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)\b([^<>]*)>/g;
const HREF = /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/i;
const SAFE_URL = /^(https?:\/\/|mailto:|\/(?!\/)|#)/i;

function escapeText(text: string): string {
  return text.replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function escapeAttr(value: string): string {
  return value.replace(/&(?!(?:amp|lt|gt|quot|#\d+);)/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

function decodeEntities(value: string): string {
  return value
    .replace(/&#(\d+);?/g, (_, n: string) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);?/gi, (_, n: string) => String.fromCharCode(parseInt(n, 16)))
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
}

function safeHref(attrs: string): string | null {
  const match = HREF.exec(attrs);
  const raw = match ? (match[1] ?? match[2] ?? match[3] ?? "") : "";
  // Decode entities and strip control/whitespace characters before checking the scheme,
  // so "jav&#x61;script:" or "java\tscript:" cannot slip through.
  const url = decodeEntities(raw).replace(/[\u0000- \u007f]+/g, "");
  return url && SAFE_URL.test(url) ? url : null;
}

export function sanitizeBlogHtml(input: string): string {
  const source = input.replace(/<!--[\s\S]*?-->/g, "").replace(DROP_WITH_CONTENT, "");
  let out = "";
  let last = 0;
  for (const match of source.matchAll(TAG)) {
    out += escapeText(source.slice(last, match.index));
    last = match.index + match[0].length;
    const closing = match[1] === "/";
    const tag = (match[2] ?? "").toLowerCase();
    if (!ALLOWED_TAGS.has(tag)) continue;
    if (closing) {
      if (!VOID_TAGS.has(tag)) out += `</${tag}>`;
      continue;
    }
    if (tag === "a") {
      const href = safeHref(match[3] ?? "");
      const external = href !== null && /^https?:\/\//i.test(href);
      out += href
        ? `<a href="${escapeAttr(href)}"${external ? ' target="_blank" rel="noopener noreferrer nofollow"' : ""}>`
        : "<a>";
      continue;
    }
    out += `<${tag}>`;
  }
  out += escapeText(source.slice(last));
  return out.trim();
}

/** Plain text of sanitised HTML, for word counts. */
export function htmlToText(html: string): string {
  return decodeEntities(html.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}

const WORDS_PER_MINUTE = 200;

export function readMinutes(html: string): number {
  const words = htmlToText(html).split(" ").filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}
