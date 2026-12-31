"""Inline the offline game. No npm, web server, tracking or downloaded assets."""
from pathlib import Path
root = Path(__file__).resolve().parents[1]
src = root / 'game'
html = (src / 'index.html').read_text(encoding="utf-8")
for path in ['style.css', 'optics.js', 'art.js', 'play.js']:
    css = path.endswith('.css')
    key = f'<link rel="stylesheet" href="{path}">' if css else f'<script src="{path}"></script>'
    assert html.count(key) == 1
    text = (src / path).read_text(encoding="utf-8")
    assert '</script>' not in text
    html = html.replace(key, '<style>'+text+'</style>' if css else '<script>'+text+'</script>')
(root / '潮汐邮局.html').write_text(html, encoding="utf-8")
print("已生成离线试玩页")
