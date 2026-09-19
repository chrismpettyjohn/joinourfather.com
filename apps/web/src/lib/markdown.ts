import { marked } from 'marked';
import DOMPurify from 'dompurify';

marked.setOptions({
  // Prayers are laid out line-by-line, so a newline is a real line break.
  breaks: true,
  gfm: true,
});

/**
 * Renders admin-authored Markdown to HTML that is safe to drop into the DOM.
 * Prayer bodies are editable from the admin overlay, so the output is always
 * sanitised even though the authors are trusted.
 */
export function renderMarkdown(source: string): string {
  if (!source) return '';
  const html = marked.parse(source, { async: false }) as string;
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [
      'p',
      'br',
      'strong',
      'em',
      'del',
      'blockquote',
      'hr',
      'h1',
      'h2',
      'h3',
      'h4',
      'h5',
      'h6',
      'ul',
      'ol',
      'li',
      'a',
      'code',
      'pre',
    ],
    ALLOWED_ATTR: ['href', 'title'],
  });
}

/** Strips Markdown syntax down to plain text, for previews and summaries. */
export function markdownToPlainText(source: string): string {
  if (!source) return '';
  return source
    .replace(/^---[\s\S]*?---/, '')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_~`>]/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}
