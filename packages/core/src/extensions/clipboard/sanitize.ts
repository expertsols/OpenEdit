import { isSafeImageSrc, isSafeUrl } from '../link/url';

const REMOVED_TAGS = new Set([
  'script',
  'iframe',
  'object',
  'embed',
  'link',
  'meta',
  'style',
  'form',
  'input',
  'button',
  'textarea',
  'select',
  'option',
  'svg',
  'math',
  'base',
  'frame',
  'frameset',
  'video',
  'audio',
  'canvas',
  'noscript',
  'template',
  'applet',
]);

const UNWRAPPED_TAGS = new Set(['span', 'font', 'center', 'o:p']);

const SAFE_COLOR =
  /^(?:#[0-9a-f]{3,8}|rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)|rgba\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*(?:0|1|0?\.\d+)\s*\)|black|white|red|green|blue|yellow|orange|purple|gray|grey|navy|teal|maroon|silver)$/i;

function isSafeColor(value: string | undefined): value is string {
  if (!value) return false;
  const trimmed = value.trim();
  if (/url|expression|var\(|javascript:/i.test(trimmed)) return false;
  return SAFE_COLOR.test(trimmed);
}

function wrapChildren(element: HTMLElement, tag: string): void {
  if (element.childNodes.length === 0) return;
  const wrapper = element.ownerDocument.createElement(tag);
  while (element.firstChild) wrapper.appendChild(element.firstChild);
  element.appendChild(wrapper);
}

function promoteFormatting(element: HTMLElement): void {
  const style = element.getAttribute('style') ?? '';
  if (/font-weight\s*:\s*(?:bold|[6-9]00)/i.test(style)) wrapChildren(element, 'strong');
  if (/font-style\s*:\s*italic/i.test(style)) wrapChildren(element, 'em');
  if (/text-decoration[^;]*underline/i.test(style)) wrapChildren(element, 'u');
  if (/text-decoration[^;]*line-through/i.test(style)) wrapChildren(element, 's');
  if (element.tagName.toLowerCase() === 'center') {
    element.setAttribute('style', `${style}; text-align: center`);
  }
}

function safeStyle(style: string): string | null {
  const parts: string[] = [];
  const color = style.match(/(?:^|;)\s*color\s*:\s*([^;]+)/i)?.[1];
  const background = style.match(/background-color\s*:\s*([^;]+)/i)?.[1];
  const align = style.match(/text-align\s*:\s*(left|center|right|justify)/i)?.[1];
  if (isSafeColor(color)) parts.push(`color: ${color.trim()}`);
  if (isSafeColor(background)) parts.push(`background-color: ${background.trim()}`);
  if (align) parts.push(`text-align: ${align.toLowerCase()}`);
  return parts.length > 0 ? parts.join('; ') : null;
}

function cleanAttributes(element: HTMLElement): void {
  for (const attr of [...element.attributes]) {
    const name = attr.name.toLowerCase();
    if (name.startsWith('on') || name === 'srcdoc' || name === 'style' || name === 'class' || name === 'id') {
      element.removeAttribute(attr.name);
    }
  }

  const href = element.getAttribute('href');
  if (href !== null && !isSafeUrl(href)) element.removeAttribute('href');

  const src = element.getAttribute('src');
  if (src !== null && !isSafeImageSrc(src)) element.removeAttribute('src');
}

function replaceTag(element: Element, tag: string): HTMLElement {
  const next = element.ownerDocument.createElement(tag);
  while (element.firstChild) next.appendChild(element.firstChild);
  element.replaceWith(next);
  return next;
}

function unwrap(element: Element): void {
  const parent = element.parentNode;
  if (!parent) return;
  while (element.firstChild) parent.insertBefore(element.firstChild, element);
  element.remove();
}

function sanitizeElement(element: Element): void {
  const children = [...element.children];
  for (const child of children) {
    if (!(child instanceof HTMLElement)) {
      child.remove();
      continue;
    }

    const tag = child.tagName.toLowerCase();
    if (REMOVED_TAGS.has(tag)) {
      child.remove();
      continue;
    }

    promoteFormatting(child);
    const current = ['h4', 'h5', 'h6'].includes(tag) ? replaceTag(child, 'h3') : child;
    sanitizeElement(current);

    const style = safeStyle(current.getAttribute('style') ?? '');
    cleanAttributes(current);
    if (style) current.setAttribute('style', style);

    if (current.tagName.toLowerCase() === 'center') {
      for (const block of [...current.children]) {
        if (!(block instanceof HTMLElement)) continue;
        const existing = block.getAttribute('style') ?? '';
        block.setAttribute('style', `${existing}; text-align: center`);
      }
    }

    if (UNWRAPPED_TAGS.has(current.tagName.toLowerCase()) && !current.getAttribute('style')) {
      unwrap(current);
    }
  }
}

/** Removes active content and unsafe URLs from untrusted HTML before the schema parses it. */
export function sanitizeHtml(html: string): string {
  if (!html.trim()) return '';
  const document = new DOMParser().parseFromString(html, 'text/html');
  for (const comment of document.body.querySelectorAll('*')) {
    comment.childNodes.forEach((node) => {
      if (node.nodeType === Node.COMMENT_NODE) node.remove?.();
    });
  }
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_COMMENT);
  const comments: Comment[] = [];
  while (walker.nextNode()) comments.push(walker.currentNode as Comment);
  comments.forEach((comment) => comment.remove());
  sanitizeElement(document.body);
  return document.body.innerHTML;
}
