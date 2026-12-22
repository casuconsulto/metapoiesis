#!/usr/bin/env python3
"""static fallback: one self-contained html file (css+js inlined).
same renderer/logic as the deployed terminal; open from disk, no server.
regenerate: python3 scripts/build-fallback.py"""
import pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
html = (root/'index.html').read_text()
css = (root/'assets/style.css').read_text()
js_parts = []
for name in ['signatures.js','builder.js','sandbox.js','kernel.js','app.js']:
    src = (root/'src'/name).read_text()
    src = re.sub(r'^import .*;$', '', src, flags=re.M)
    src = re.sub(r'^export (const|function|async function)', r'\1', src, flags=re.M)
    js_parts.append(f'// ---- {name} ----\n' + src)
js = '\n'.join(js_parts)
html = html.replace('<link rel="stylesheet" href="/assets/style.css">',
                    f'<style>\n{css}\n</style>')
html = html.replace('<script type="module" src="/src/app.js"></script>',
                    f'<script>\n{js}\n</script>')
# fallback is a local file: drop manifest/canonical asset links that 404
html = re.sub(r'<link rel="manifest"[^>]*>\n', '', html)
out = root/'fallback.html'
out.write_text(html)
print(f'wrote {out} ({len(html)} bytes)')
