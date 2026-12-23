// The website (PHP) and the dashboard preview (JS) must turn a post into the same HTML, safely.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { postHtml } from '../src/blog-render.js';

const php = (text) => execFileSync('php', ['-r', 'require $argv[1]; echo post_html(stream_get_contents(STDIN));', '--', new URL('../public/_blog/render.php', import.meta.url).pathname], { input: text, encoding: 'utf8' });
const same = (text) => { const js = postHtml(text); assert.equal(php(text), js); return js; };

test('formats every kind of block', () => {
  const html = same('## Fares\nIt’s **₹150** now, see [the stay](/stays/sunleaf) or [news](https://example.com/a?b=1&c=2).\n\n### Tips\n\n- One\n- Two\n\n1. First\n2. Second\n\n> Check\n> again\n\n| From | Fare |\n|---|---|\n| Gachibowli | ₹150 |\n\n![A cup](/images/blog/irani-chai.jpg)\r\n\r\nLast line\nwraps');
  assert.match(html, /<h2>Fares<\/h2><p>It’s <strong>₹150<\/strong>/);
  assert.match(html, /<a href="\/stays\/sunleaf">the stay<\/a>/);
  assert.match(html, /<a href="https:\/\/example\.com\/a\?b=1&amp;c=2" target="_blank" rel="noopener">/);
  assert.match(html, /<tr><td>Gachibowli<\/td><td>₹150<\/td><\/tr>/);
  assert.match(html, /<ol><li>First<\/li>/);
  assert.match(html, /<p>Last line wraps<\/p>$/);
});

test('never lets a post inject code', () => {
  const html = same('<script>alert(1)</script> [x](javascript:alert(1)) [y](https://a"onmouseover="b)\n\n![" onerror="x](/a.jpg)');
  assert.doesNotMatch(html, /<script|href="javascript|" on\w+="/);
});

test('handles empty text', () => assert.equal(same(''), ''));
