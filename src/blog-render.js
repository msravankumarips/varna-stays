// Turns a post's simple text into HTML for the dashboard preview.
// The website itself uses public/_blog/render.php: change both together (npm test checks that they match).
// Supported: ## heading, ### small heading, - list, 1. list, > note, | table |, ![alt](picture), **bold**, [text](link)
const h = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[c]));

const inline = (s) => h(s.trim())
  .replace(/\*\*(.+?)\*\*/gu, '<strong>$1</strong>')
  .replace(/\[([^\]]+)\]\(((?:https?:\/\/|\/|#|mailto:|tel:)[^\s)]*)\)/gu, (_, text, href) => {
    const out = /^(https?:)?\/\//.test(href) && !/^https:\/\/varnastays\.com(\/|$)/.test(href);
    return `<a href="${href}"${out ? ' target="_blank" rel="noopener"' : ''}>${text}</a>`;
  });

export function postHtml(text) {
  let html = '';
  for (const block of String(text || '').replace(/\r/g, '').trim().split(/\n[ \t]*\n+/)) {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    // a heading may sit directly above its text
    for (let m; lines.length && (m = lines[0].match(/^(##|###) (.+)$/u)); lines.shift()) { const t = m[1].length === 2 ? 'h2' : 'h3'; html += `<${t}>${inline(m[2])}</${t}>`; }
    if (!lines.length) continue;
    const every = (re) => lines.every((l) => re.test(l));
    const items = (re) => lines.map((l) => `<li>${inline(l.replace(re, ''))}</li>`).join('');
    const pic = lines.length === 1 && lines[0].match(/^!\[([^\]]*)\]\(((?:https:\/\/|\/)[^\s)]+)\)$/u);
    if (every(/^- /)) html += `<ul>${items(/^- /)}</ul>`;
    else if (every(/^\d+\. /)) html += `<ol>${items(/^\d+\. /)}</ol>`;
    else if (every(/^> ?/)) html += `<blockquote><p>${inline(lines.map((l) => l.replace(/^> ?/, '')).join(' '))}</p></blockquote>`;
    else if (every(/^\|.*\|$/u)) {
      const rows = lines.filter((l) => !/^[|\s:-]+$/.test(l));
      html += `<div class="post-table"><table>${rows.map((l, i) => `<tr>${l.slice(1, -1).split('|').map((c) => (i ? `<td>${inline(c)}</td>` : `<th>${inline(c)}</th>`)).join('')}</tr>`).join('')}</table></div>`;
    } else if (pic) html += `<figure><img src="${h(pic[2])}" alt="${h(pic[1])}" loading="lazy" decoding="async"></figure>`;
    else html += `<p>${inline(lines.join(' '))}</p>`;
  }
  return html;
}
