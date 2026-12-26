// Rich Chinese/English text formatting, exact title highlight, and keyword sweep markup

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Splits a title cleanly around an exact highlight substring so highlight spans
 * NEVER split a word/brand awkwardly.
 */
export function renderHighlightedTitle(title, highlightPhrase, className = 'title-accent') {
  const safeTitle = String(title ?? '');
  const phrase = String(highlightPhrase ?? '').trim();
  if (!phrase) return escapeHtml(safeTitle);
  const idx = safeTitle.indexOf(phrase);
  if (idx === -1) return escapeHtml(safeTitle);
  const before = escapeHtml(safeTitle.slice(0, idx));
  const mid = escapeHtml(safeTitle.slice(idx, idx + phrase.length));
  const after = escapeHtml(safeTitle.slice(idx + phrase.length));
  return `${before}<span class="${className}">${mid}</span>${after}`;
}

/**
 * Wraps exact keyword phrases inside a segment body with indexed <mark> spans
 * so each keyword can animate sequentially as the segment plays.
 */
export function renderPromptBody(text, keywords = []) {
  const raw = String(text ?? '');
  const cleanKws = (keywords || [])
    .map((k) => String(k).trim())
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);

  if (cleanKws.length === 0) return escapeHtml(raw);

  // Build non-overlapping matches in order of appearance
  const matches = [];
  for (const kw of cleanKws) {
    let start = 0;
    while (start < raw.length) {
      const pos = raw.indexOf(kw, start);
      if (pos === -1) break;
      const end = pos + kw.length;
      const overlaps = matches.some((m) => !(end <= m.pos || pos >= m.end));
      if (!overlaps) {
        matches.push({ pos, end, kw });
      }
      start = end;
    }
  }
  matches.sort((a, b) => a.pos - b.pos);

  let html = '';
  let cursor = 0;
  matches.forEach((m, i) => {
    if (m.pos > cursor) html += escapeHtml(raw.slice(cursor, m.pos));
    html += `<mark class="kw" data-kw-index="${i}">${escapeHtml(raw.slice(m.pos, m.end))}</mark>`;
    cursor = m.end;
  });
  if (cursor < raw.length) html += escapeHtml(raw.slice(cursor));
  return html;
}
