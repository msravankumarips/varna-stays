<?php
// Turns a post's simple text into HTML. src/blog-render.js does the same for the dashboard preview:
// change both together (npm test checks that they match).
// Supported: ## heading, ### small heading, - list, 1. list, > note, | table |, ![alt](picture), **bold**, [text](link)

function h(string $s): string { return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }

function inline_html(string $s): string {
  $s = h(trim($s));
  $s = preg_replace('/\*\*(.+?)\*\*/u', '<strong>$1</strong>', $s);
  return preg_replace_callback('/\[([^\]]+)\]\(((?:https?:\/\/|\/|#|mailto:|tel:)[^\s)]*)\)/u', function ($m) {
    $out = preg_match('#^(https?:)?//#', $m[2]) && !preg_match('#^https://varnastays\.com(/|$)#', $m[2]);
    return '<a href="' . $m[2] . '"' . ($out ? ' target="_blank" rel="noopener"' : '') . '>' . $m[1] . '</a>';
  }, $s);
}

function post_html(string $text): string {
  $html = '';
  foreach (preg_split('/\n[ \t]*\n+/', trim(str_replace("\r", '', $text))) as $block) {
    $lines = array_values(array_filter(array_map('trim', explode("\n", $block)), fn($l) => $l !== ''));
    // a heading may sit directly above its text
    while ($lines && preg_match('/^(##|###) (.+)$/u', $lines[0], $m)) { $t = strlen($m[1]) === 2 ? 'h2' : 'h3'; $html .= "<$t>" . inline_html($m[2]) . "</$t>"; array_shift($lines); }
    if (!$lines) continue;
    $every = fn($re) => count(preg_grep($re, $lines)) === count($lines);
    $items = fn($re) => implode('', array_map(fn($l) => '<li>' . inline_html(preg_replace($re, '', $l)) . '</li>', $lines));
    if ($every('/^- /')) $html .= '<ul>' . $items('/^- /') . '</ul>';
    elseif ($every('/^\d+\. /')) $html .= '<ol>' . $items('/^\d+\. /') . '</ol>';
    elseif ($every('/^> ?/')) $html .= '<blockquote><p>' . inline_html(implode(' ', preg_replace('/^> ?/', '', $lines))) . '</p></blockquote>';
    elseif ($every('/^\|.*\|$/u')) {
      $rows = array_values(array_filter($lines, fn($l) => !preg_match('/^[|\s:-]+$/', $l)));
      $html .= '<div class="post-table"><table>';
      foreach ($rows as $i => $l) { $t = $i ? 'td' : 'th'; $html .= '<tr>' . implode('', array_map(fn($c) => "<$t>" . inline_html($c) . "</$t>", explode('|', substr($l, 1, -1)))) . '</tr>'; }
      $html .= '</table></div>';
    } elseif (count($lines) === 1 && preg_match('/^!\[([^\]]*)\]\(((?:https:\/\/|\/)[^\s)]+)\)$/u', $lines[0], $m)) $html .= '<figure><img src="' . h($m[2]) . '" alt="' . h($m[1]) . '" loading="lazy" decoding="async"></figure>';
    else $html .= '<p>' . inline_html(implode(' ', $lines)) . '</p>';
  }
  return $html;
}
