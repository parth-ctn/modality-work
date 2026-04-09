import katex from "katex";
import { js_beautify } from "js-beautify";
import hljs from "highlight.js";
import { marked } from "marked";

export function formatTimestamp(
  timestamp: string,
  use12HourFormat: boolean = false
): string {
  const date = new Date(timestamp);

  // Day, month abbreviation, and two-digit year
  const day = date.getDate().toString().padStart(2, "0");
  const month = date.toLocaleString("en-US", { month: "short" });
  const year = date.getFullYear().toString().slice(-2);

  let hours = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, "0");

  let suffix = "";
  if (use12HourFormat) {
    suffix = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12; // convert 0 → 12 for midnight
  }

  const formattedHours = hours.toString().padStart(2, "0");
  return `${day} ${month} ${year} | ${formattedHours}:${minutes}${use12HourFormat ? " " + suffix : ""
    }`;
}

/***********************************HTML-String formatting********************************************** */

// export function renderAllFormulas(htmlString: string): string {
//   const parser = new DOMParser();
//   const doc = parser.parseFromString(htmlString, "text/html");

//   function traverse(node: Node) {
//     node.childNodes.forEach((child) => {
//       if (child.nodeType === Node.TEXT_NODE) {
//         const text = child.textContent?.trim() ?? "";
//         if (looksLikeMath(text)) {
//           try {
//             const rendered = katex.renderToString(text, {
//               displayMode: shouldDisplay(text),
//               throwOnError: false,
//             });
//             const span = document.createElement("span");
//             span.innerHTML = rendered;
//             child.parentNode?.replaceChild(span, child);
//           } catch (err) {
//             console.warn("KaTeX render error:", text, err);
//           }
//         }
//       } else if (child.nodeType === Node.ELEMENT_NODE) {
//         const el = child as HTMLElement;
//         const tag = el.tagName.toLowerCase();

//         // ✅ Special handling for code/pre blocks
//         if (tag === "code" || tag === "pre") {
//           const text = el.textContent?.trim() ?? "";

//           // only render math-like <code> content (not Java, C++, etc.)
//           if (looksLikeMath(text) && !looksLikeProgrammingCode(text)) {
//             try {
//               const rendered = katex.renderToString(text, {
//                 displayMode: shouldDisplay(text),
//                 throwOnError: false,
//               });
//               el.innerHTML = rendered;
//             } catch (err) {
//               console.warn("KaTeX render error in <code> block:", text, err);
//             }
//           }
//           return; // don’t traverse inside code blocks
//         }

//         traverse(child);
//       }
//     });
//   }

//   function looksLikeMath(text: string): boolean {
//     const mathIndicators =
//       /[\\^{}=φϕπ∞∑∫√≡≤≥αβγθμλΩω′]|\\text|\\frac|\\left|\\right|mod|sin|cos|tan|log/;
//     if (!mathIndicators.test(text)) return false;
//     if (text.length > 400) return false;
//     if (/^[A-Za-z0-9\s.,'″′;:()]+$/.test(text)) return false;
//     return true;
//   }

//   function looksLikeProgrammingCode(text: string): boolean {
//     // Detect common programming syntax
//     return /(public\s+class|#include|System\.out|int\s+\w+|for\s*\(|while\s*\(|if\s*\(|function\s+\w+|=>|console\.log)/.test(
//       text
//     );
//   }

//   function shouldDisplay(text: string): boolean {
//     return /\\frac|\\sum|\\int|\n/.test(text);
//   }

//   traverse(doc.body);
//   return doc.body.innerHTML;
// }

// export function formatCodeBlockInHTML(htmlString: string): string {
//   const rawHtml = renderAllFormulas(htmlString);
//   const formateHtml = rawHtml.replace(
//     /<pre><code(?:\s+class="[^"]*")?>([\s\S]*?)<\/code><\/pre>/g,
//     (match, code) => {
//       console.log("match==>", match);

//       const formatted = js_beautify(code, {
//         indent_size: 4,
//         preserve_newlines: true,
//         max_preserve_newlines: 2,
//         space_in_empty_paren: false,
//         jslint_happy: false,
//         indent_char: " ",
//         end_with_newline: true,
//       });
//       const highlighted = hljs.highlightAuto(formatted).value;
//       return `<pre><code class="hljs">${highlighted}</pre>`;
//     }
//   );
//   return formateHtml;
// }


/***********************************HTML-String formatting********************************************** */

// ─────────────────────────────────────────────────────────────────────────────
// Math extraction / injection
//
// WHY: `marked` processes raw Markdown before KaTeX sees it, which causes:
//   • \( ... \) — backslashes consumed as escape sequences → delimiters lost
//   • $...$ / $$...$$ — left as plain text; no $-delimiter support in marked
//   • looksLikeMath() heuristic can't reliably detect formulas after parsing
//
// FIX: Extract all math delimiters from Markdown FIRST, replace them with
// alphanumeric placeholders that `marked` will never touch, then inject
// KaTeX-rendered HTML in their place after `marked.parse()`.
//
// Supported notations:
//   $$...$$   →  block (display) math
//   \[...\]   →  block (display) math
//   $...$     →  inline math
//   \(...\)   →  inline math
// ─────────────────────────────────────────────────────────────────────────────

interface MathEntry {
  latex: string;
  display: boolean;
}

function extractMath(md: string): { processedMd: string; mathMap: Map<string, MathEntry> } {
  const mathMap = new Map<string, MathEntry>();
  const codeMap = new Map<string, string>();
  let mathIdx = 0;
  let codeIdx = 0;

  const mathKey = (i: number) => `XMATHX${i}XENDX`;
  const codeKey = (i: number) => `XCODEX${i}XENDX`;

  let result = md;

  // 1. Shield fenced code blocks FIRST (``` … ```)
  result = result.replace(/```[\s\S]*?```/g, (m) => {
    const k = codeKey(codeIdx++);
    codeMap.set(k, m);
    return k;
  });

  // 2. Shield inline code spans
  result = result.replace(/`[^`\n]+`/g, (m) => {
    const k = codeKey(codeIdx++);
    codeMap.set(k, m);
    return k;
  });

  // 3. Block math $$...$$
  result = result.replace(/\$\$([\s\S]+?)\$\$/g, (_, latex: string) => {
    const k = mathKey(mathIdx++);
    mathMap.set(k, { latex: latex.trim(), display: true });
    return k;
  });

  // 4. Block math \[...\]
  result = result.replace(/\\\[([\s\S]+?)\\\]/g, (_, latex: string) => {
    const k = mathKey(mathIdx++);
    mathMap.set(k, { latex: latex.trim(), display: true });
    return k;
  });

  // 5. Inline math $...$
  result = result.replace(/\$([^$\n]+?)\$/g, (_, latex: string) => {
    const k = mathKey(mathIdx++);
    mathMap.set(k, { latex: latex.trim(), display: false });
    return k;
  });

  // 6. Inline math \(...\)
  result = result.replace(/\\\(([\s\S]+?)\\\)/g, (_, latex: string) => {
    const k = mathKey(mathIdx++);
    mathMap.set(k, { latex: latex.trim(), display: false });
    return k;
  });

  // 7. Restore shielded code BEFORE marked processes it
  codeMap.forEach((original, k) => {
    result = result.split(k).join(original);
  });

  return { processedMd: result, mathMap };
}

function injectMath(html: string, mathMap: Map<string, MathEntry>): string {
  // Split HTML on <pre>...</pre> blocks and only process non-pre segments
  const parts = html.split(/(<pre[\s\S]*?<\/pre>)/g);

  const processedParts = parts.map((part, i) => {
    // Odd indices are the <pre> blocks — leave untouched
    if (i % 2 === 1) return part;

    // Even indices are outside <pre> — inject KaTeX
    mathMap.forEach(({ latex, display }, key) => {
      try {
        const rendered = katex.renderToString(latex, {
          displayMode: display,
          throwOnError: false,
          output: 'html',
        });
        const wrapClass = display ? 'katex-block' : 'katex-inline';
        const wrapper = `<span class="${wrapClass}" data-katex-rendered="true">${rendered}</span>`;

        if (display) {
          part = part.replace(new RegExp(`<p>\\s*${key}\\s*<\\/p>`, 'g'), wrapper);
        }
        part = part.split(key).join(wrapper);
      } catch (err) {
        console.warn('KaTeX render error:', latex, err);
        const safe = latex.replace(/</g, '&lt;').replace(/>/g, '&gt;');
        part = part.split(key).join(`<code class="katex-error">${safe}</code>`);
      }
    });

    return part;
  });

  return processedParts.join('');
}

const _mdRenderer = new marked.Renderer();

// _mdRenderer.code = function ({ text, lang }) {
//   const language = (lang || "").trim();
//   const escaped = text
//     .replace(/</g, "&lt;")
//     .replace(/>/g, "&gt;")
//     .replaceAll("$$", "");
//     // console.log("🚀 ~ text:", escaped)

//   return `
//       <div class="">
//         ${language ? `<div class="flex"><span class="text-[#ffffff99]  bg-[#393d44] ms-3 rounded-t-md px-4 py-1 text-xs font-medium"> ${language} </span></div>` : ""}
//         <pre><code class="language-${language}">${escaped}</code></pre>
//       </div>
//     `;
// };


_mdRenderer.code = function ({ text, lang }) {
  console.log("🚀 ~ text:", text)
  const language = (lang || "").trim();

  // Render latex code blocks as actual math output
  if (language === "latex") {
    try {
      const rendered = katex.renderToString(text.trim().replaceAll("$$", ""), {
        displayMode: true,
        throwOnError: false,
        output: "html",
      });
      return `<span class="katex-block" data-katex-rendered="true">${rendered}</span>`;
    } catch (err) {
      console.warn("KaTeX render error in code block:", text, err);
      const safe = text.replace(/</g, "&lt;").replace(/>/g, "&gt;");
      return `<code class="katex-error">${safe}</code>`;
    }
  }

  const escaped = text
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  return `
    <div class="">
      ${language ? `<div class="flex"><span class="text-[#ffffff99] bg-[#393d44] ms-3 rounded-t-md px-4 py-1 text-xs font-medium"> ${language} </span></div>` : ""}
      <pre><code class="language-${language}">${escaped}</code></pre>
    </div>
  `;
};

marked.setOptions({ gfm: true, breaks: true, renderer: _mdRenderer });

type Source = {
  id: any;
  url?: string;
  title?: string;
  [key: string]: any;
};

export function mapValidSources(ids: (string | number)[], sources: Source[]) {
  return ids
    .map((id) => {
      const target = String(id).toLowerCase().trim();

      return sources.find((s) => {
        const sourceId = String(s.id).toLowerCase().trim();
        const url = (s.url || "").trim();

        const isValidUrl = /^https?:\/\//i.test(url);

        return sourceId === target && isValidUrl;
      });
    })
    .filter(Boolean);
}

const getCleanDomain = (url:string) => {
  try {
    const host = new URL(
      url.startsWith("http") ? url : `https://${url}`
    ).hostname.replace(/^www\./, "");

    const parts = host.split(".");

    // handle cases like .co.in, .org.in
    if (parts.length >= 3 && parts[parts.length - 2].length <= 3) {
      return parts[parts.length - 3];
    }

    // normal case
    return parts.length >= 2
      ? parts[parts.length - 2]
      : parts[0];

  } catch {
    return url;
  }
};

marked.use({
  hooks: {
    postprocess(html) {
      html = html.replace(
        /(?<!<div class="responsiveTable">[\s\S]*?)<table([\s\S]*?)<\/table>/g,
        (match) => `<div class="responsiveTable">${match}</div>`
      );
      return html
        .replace(/<td>\s*- (.*?)<\/td>/g, "<td><li>$1</li></td>")
        .replace(/(\[[^\]]+\](?:\s*,?\s*\[[^\]]+\])*)/g, (match) => {
          const ids = [...match.matchAll(/\[([^\]]+)\]/g)]
            .flatMap(m =>
              m[1]
                .split(",")
                .map(x => x.trim())
                .filter(Boolean)
            )
            .map(id => String(id).toLowerCase().trim());

          const sources = window.__SOURCES__ || [];
          const mapped = mapValidSources(ids, sources);
          console.log("🚀 ~ mapped:", ids, sources)

          if (!mapped.length) return match;

          const first = mapped[0];
          const extraCount = mapped.length - 1;

          return `
              <span 
              class="citation-group my-0.5" 
              data-sources="${encodeURIComponent(JSON.stringify(mapped))}"
            >
              <span class="bg-gray-200 px-[5px] flex items-center gap-0.5  rounded-md shadow-sm">
                <span class=" text-black text-[13px]">${getCleanDomain(first?.domain)}</span>
                ${extraCount > 0 ? `<span class="text-[12px] text-[#aaa]">+${extraCount}</span>` : ""}
                <svg fill="#000000" width="12px" height="12px" viewBox="0 0 36 36" version="1.1"  preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
                    <title>link-line</title>
                    <path d="M17.6,24.32l-2.46,2.44a4,4,0,0,1-5.62,0,3.92,3.92,0,0,1,0-5.55l4.69-4.65a4,4,0,0,1,5.62,0,3.86,3.86,0,0,1,1,1.71A2,2,0,0,0,21.1,18l1.29-1.28a5.89,5.89,0,0,0-1.15-1.62,6,6,0,0,0-8.44,0L8.1,19.79a5.91,5.91,0,0,0,0,8.39,6,6,0,0,0,8.44,0l3.65-3.62c-.17,0-.33,0-.5,0A8,8,0,0,1,17.6,24.32Z" class="clr-i-outline clr-i-outline-path-1"></path><path d="M28.61,7.82a6,6,0,0,0-8.44,0l-3.65,3.62c.17,0,.33,0,.49,0h0a8,8,0,0,1,2.1.28l2.46-2.44a4,4,0,0,1,5.62,0,3.92,3.92,0,0,1,0,5.55l-4.69,4.65a4,4,0,0,1-5.62,0,3.86,3.86,0,0,1-1-1.71,2,2,0,0,0-.28.23l-1.29,1.28a5.89,5.89,0,0,0,1.15,1.62,6,6,0,0,0,8.44,0l4.69-4.65a5.92,5.92,0,0,0,0-8.39Z" class="clr-i-outline clr-i-outline-path-2"></path>
                    <rect x="0" y="0" width="36" height="36" fill-opacity="0"/>
                </svg>
              </span>
            </span>
  `;
        })
        .replace(/<a\s+(?![^>]*\btarget=)[^>]*href="([^"]+)"[^>]*>/g, (_full, href) => {
          let finalHref = href?.trim();

          let domain = "";
          try {
            domain = new URL(finalHref)?.hostname;
          } catch (e) {
            domain = "";
          }

          if (/^(https?:\/\/|\/\/)/i.test(finalHref)) {
            return `<a href="${finalHref}" target="_blank" class="source-link" data-domain="${domain}">`;
          }
          if (!finalHref.startsWith("/")) {
            finalHref = "https://" + finalHref;
          }
          return `<a href="${finalHref}" target="_blank" class="source-link" data-domain="${domain}">`;
        });
    },
  },
});

export function formatCodeBlockInHTML(md_response: string): string {
  const rawHtml = renderMarkdown(md_response);

  const parser = new DOMParser();
  const doc = parser.parseFromString(rawHtml, 'text/html');

  const codeBlocks = doc.querySelectorAll('pre > code');

  // Languages where js_beautify must NOT run — it corrupts their syntax
  const SKIP_BEAUTIFY_LANGS = new Set([
    'latex', 'tex', 'html', 'xml', 'svg', 'markdown', 'md',
    'bash', 'sh', 'shell', 'zsh', 'fish',
    'python', 'py', 'ruby', 'rb', 'rust', 'go', 'java', 'c', 'cpp',
    'yaml', 'yml', 'toml', 'ini', 'csv',
  ]);

  codeBlocks.forEach((codeElement) => {
    const preElement = codeElement.parentElement;
    if (!preElement || preElement.tagName.toLowerCase() !== 'pre') return;
    if (codeElement.classList.contains('hljs')) return;

    const codeText = codeElement.textContent || '';

    try {
      const languageMatch = codeElement.className.match(/language-(\w+)/);
      const language = languageMatch ? languageMatch[1].toLowerCase() : null;

      // ✅ KEY FIX: Only beautify JS/CSS, never LaTeX or other langs
      const shouldBeautify = language
        ? !SKIP_BEAUTIFY_LANGS.has(language) && ['javascript', 'js', 'typescript', 'ts', 'css', 'scss', 'less', 'json'].includes(language)
        : false;

      const textToHighlight = shouldBeautify
        ? js_beautify(codeText, {
          indent_size: 4,
          preserve_newlines: true,
          max_preserve_newlines: 2,
          space_in_empty_paren: false,
          jslint_happy: false,
          indent_char: ' ',
          end_with_newline: true,
        })
        : codeText; // ✅ Pass raw text directly for LaTeX/etc.

      const highlighted = language && hljs.getLanguage(language)
        ? hljs.highlight(textToHighlight, { language, ignoreIllegals: true })
        : hljs.highlightAuto(textToHighlight);

      codeElement.className = `hljs${highlighted.language ? ` language-${highlighted.language}` : ''}`;
      codeElement.innerHTML = highlighted.value;

      if (!preElement.classList.contains('hljs')) {
        preElement.classList.add('hljs');
      }

      addCopyButton(preElement);
    } catch (error) {
      console.error('Error formatting code block:', error);
      if (!codeElement.classList.contains('hljs')) {
        codeElement.classList.add('hljs');
      }
    }
  });

  return doc.body.innerHTML;
}

export function renderMarkdown(markdownText: string): string {
  // Step 1: Extract math expressions before marked processes the Markdown
  const { processedMd, mathMap } = extractMath(markdownText);

  // Step 2: Markdown → HTML (math placeholders survive untouched)
  const html = marked.parse(processedMd || "") as string;

  // Step 3: Replace placeholders with KaTeX-rendered HTML
  return injectMath(html, mathMap);
}


/***************************************************** Copy-Code ******************************************************************** */

// Helper function to add copy button to code blocks
function addCopyButton(preElement: HTMLElement): void {
  // Check if copy button already exists
  if (preElement.querySelector(".code-copy-btn")) {
    return;
  }

  // Make pre element relative for absolute positioning of button
  preElement.style.position = "relative";

  // Create copy button (event listener will be attached in React component)
  const copyButton = document.createElement("button");
  copyButton.className = "code-copy-btn";
  copyButton.innerHTML = `
    <svg class="copy-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
    </svg>
    <span class="copy-text">Copy</span>
  `;

  // Append button to pre element
  preElement.appendChild(copyButton);
}

// 

// export async function filterImagesBySize(images: any[]) {
//   const MIN_PX = 80; // minimum intrinsic size
//   const validImages: any[] = [];

//   for (const obj of images) {
//     const url = obj.imgsrc;
//     if (!url) continue;

//     try {
//       const img = new Image();
//       img.src = url;

//       await new Promise((resolve, reject) => {
//         img.onload = resolve;
//         img.onerror = reject;
//       });

//       if (img.naturalWidth >= MIN_PX && img.naturalHeight >= MIN_PX) {
//         validImages.push(obj); // keep full object
//       }
//     } catch (error) {
//       console.warn("Failed to load image:", url);
//     }
//   }

//   return validImages;
// }

export async function filterImagesBySize(images: any[]) {
  const MIN_PX = 80; // minimum intrinsic size allowed
  const FAVICON_MAX = 64; // max size that is considered favicon
  const validImages: any[] = [];

  for (const obj of images) {
    const url = obj.imgsrc;
    if (!url) continue;

    // skip obvious favicon URLs
    const lowerUrl = url.toLowerCase();
    if (
      lowerUrl.includes("favicon") ||
      lowerUrl.endsWith("favicon.ico") ||
      lowerUrl.endsWith(".ico")
    ) {
      continue;
    }

    try {
      const img = new Image();
      img.src = url;

      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });

      const { naturalWidth: w, naturalHeight: h } = img;

      // Skip favicon-like small icons
      if ((w <= FAVICON_MAX && h <= FAVICON_MAX) || (w === h && w <= FAVICON_MAX)) {
        continue;
      }

      // Skip images too small
      if (w < MIN_PX || h < MIN_PX) {
        continue;
      }

      // Keep only valid images
      validImages.push(obj);

    } catch (error) {
      console.warn("Failed to load image:", url);
    }
  }

  return validImages;
}

// fetchMarkdownData
export async function fetchMarkdownData(url: string) {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch markdown: ${response.status} ${response.statusText}`);
    }

    const markdownText = await response.text();
    return markdownText;
  } catch (error) {
    console.error("Error fetching markdown:", error);
    return null;
  }
}

// -------------------Convert Formula Only -------------------
// Utility: render a string that may contain \( ... \) and \[ ... \] math

// Replace step 5 with this recursive approach
function renderNestedEnvironments(input: string): string {
  const beginPattern = /\\begin\{([^}]+)\}/;

  function findMatchingEnd(str: string, env: string, startIdx: number): number {
    let depth = 1;
    let i = startIdx;

    while (i < str.length && depth > 0) {
      const beginMatch = str.slice(i).match(/^\\begin\{([^}]+)\}/);
      const endMatch = str.slice(i).match(/^\\end\{([^}]+)\}/);

      if (beginMatch) {
        depth++;
        i += beginMatch[0].length;
      } else if (endMatch) {
        depth--;
        if (depth === 0) {
          return i + endMatch[0].length;
        }
        i += endMatch[0].length;
      } else {
        i++;
      }
    }
    return -1;
  }

  let result = "";
  let remaining = input;

  while (remaining.length > 0) {
    const match = remaining.match(beginPattern);
    if (!match || match.index === undefined) {
      result += remaining;
      break;
    }

    // Add everything before the \begin
    result += remaining.slice(0, match.index);

    const env = match[1];
    const afterBegin = match.index + match[0].length;
    const endIdx = findMatchingEnd(remaining, env, afterBegin);

    if (endIdx === -1) {
      // No matching \end found, leave as-is
      result += remaining.slice(match.index);
      break;
    }

    const fullLatex = remaining.slice(match.index, endIdx);

    try {
      result += katex.renderToString(fullLatex.trim(), {
        displayMode: true,
        throwOnError: false,
      });
    } catch {
      result += fullLatex;
    }

    remaining = remaining.slice(endIdx);
  }

  return result;
}

const normalizeLatex = (input: string) => {
  return input
    .replace(/\\begin\{align\}/g, '\\begin{aligned}')
    .replace(/\\end\{align\}/g, '\\end{aligned}');
};


export const renderMathString = (text: string): string => {
  if (!text) return "";

  let result = normalizeLatex(text);

  // 1. Display math: $$...$$
  result = result.replace(/\$\$([\s\S]+?)\$\$/g, (_, math) => {
    try {
      return katex.renderToString(math.trim(), { displayMode: true, throwOnError: false });
    } catch {
      return _;
    }
  });

  // 2. Display math: \[...\] or \\[...\\]
  result = result.replace(/\\\\?\[([\s\S]*?)\\\\?\]/g, (_, math) => {
    try {
      return katex.renderToString(math.trim(), { displayMode: true, throwOnError: false });
    } catch {
      return _;
    }
  });

  // 3. Inline math: $...$
  result = result.replace(/\$([^$\n]+?)\$/g, (_, math) => {
    try {
      return katex.renderToString(math.trim(), { displayMode: false, throwOnError: false });
    } catch {
      return _;
    }
  });

  // 4. Inline math: \(...\) or \\(...\\)
  result = result.replace(/\\\\?\(([\s\S]*?)\\\\?\)/g, (_, math) => {
    try {
      return katex.renderToString(math.trim(), { displayMode: false, throwOnError: false });
    } catch {
      return _;
    }
  });

  // 5. Raw \begin{...}...\end{...} environments (no delimiters)
  result = renderNestedEnvironments(result);
  // result = result.replace(/\\begin\{([^}]+)\}([\s\S]*?)\\end\{\1\}/g, (_, env, body) => {
  //   try {
  //     const latex = `\\begin{${env}}${body}\\end{${env}}`;
  //     return katex.renderToString(latex.trim(), { displayMode: true, throwOnError: false });
  //   } catch {
  //     return _;
  //   }

  // });
  // // 6. Fallback: raw LaTeX commands like \int, \frac, \sum, \alpha etc.
  // result = result.replace(
  //   /(?<![\w])(\\(?:int|sum|prod|frac|sqrt|lim|infty|alpha|beta|gamma|delta|epsilon|theta|lambda|mu|pi|sigma|omega|phi|psi|nabla|partial|mathrm|mathbf|mathit|vec|hat|bar|dot|ddot|overline|underline|left|right|cdot|times|div|pm|leq|geq|neq|approx|equiv|in|notin|subset|supset|cup|cap|forall|exists)[^$\n]*)/g,
  //   (match) => {
  //     try {
  //       return katex.renderToString(match.trim(), { displayMode: false, throwOnError: false });
  //     } catch {
  //       return match;
  //     }
  //   }
  // );

  return result;
};

// Small component that safely injects KaTeX-rendered HTML
export const MathText = ({ text }: { text: string }) => (
  <span dangerouslySetInnerHTML={{ __html: renderMathString(text) }} />
);

// --------------------------------------------------------- Right to left Text 
export const isRtlLanguage = (text = "") => {
  return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(text);
};