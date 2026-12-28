"""أيقونات التطبيق وصورة المشاركة من شعار bustan.mark: python3 src/icons.py (يحتاج node وplaywright، ويُشغَّل عند تغيير الشعار فقط)."""
import json, os, subprocess, tempfile
import bustan
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, 'assets')
G, I = '#176b50', '#f8f5eb'
INV = bustan.mark(I, '#b9c99f', '#d9bd7e', G)
STAR = 'M50 -6l12 18 21-5-5 21 18 12-18 12 5 21-21-5-12 18-12-18-21 5 5-21-18-12 18-12-5-21 21 5z'

def icon(size, rx, sc):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="0 0 100 100"><rect width="100" height="100" rx="{rx}" fill="{G}"/>'
            f'<path d="{STAR}" transform="translate(0 8)" fill="{I}" opacity=".09"/><g transform="translate({50 - 20 * sc} {50 - 19.2 * sc}) scale({sc})">{INV}</g></svg>')

font = 'file://' + os.path.join(OUT, 'fonts')
og = (f'<div style="width:1200px;height:630px;background:{I};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;border-bottom:18px solid {G};box-sizing:border-box">'
      f'<svg width="250" viewBox="2 2 36 36">{bustan.mark()}</svg><div style="font:700 104px/1.35 \'Noto Naskh Arabic\';color:{G}">اقرأ وارتقِ</div>'
      '<div style="font:500 38px/1.6 \'IBM Plex Sans Arabic\';color:#6b5843">احفظ القرآن، وسمّعه من ذاكرتك، وافهم ما تحفظ</div></div>')
css = open(os.path.join(OUT, 'fonts.css'), encoding='utf-8').read().replace('url(fonts/', f'url({font}/').replace('url("fonts/', f'url("{font}/')
jobs = [('icon-192.png', 192, 192, icon(192, 22, 1.75)), ('icon-512.png', 512, 512, icon(512, 22, 1.75)), ('icon-maskable-512.png', 512, 512, icon(512, 0, 1.45)),
        ('apple-touch-icon.png', 180, 180, icon(180, 0, 1.6)), ('og.png', 1200, 630, og)]
open(os.path.join(OUT, 'favicon.svg'), 'w', encoding='utf-8').write(icon(100, 22, 1.95) + '\n')
with tempfile.TemporaryDirectory() as d:
    for n, w, h, body in jobs:
        open(f'{d}/{n}.html', 'w', encoding='utf-8').write(f'<!doctype html><html dir="rtl" lang="ar"><meta charset="utf-8"><style>{css}body{{margin:0}}svg{{display:block}}</style>{body}')
    js = ("const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();for(const [n,w,h] of %s){const p=await b.newPage({viewport:{width:w,height:h}});"
          "await p.goto('file://%s/'+n+'.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);await p.screenshot({path:'%s/'+n,omitBackground:true})}await b.close()})()") % (json.dumps([j[:3] for j in jobs]), d, OUT)
    subprocess.run(['node', '-e', js], check=True)
print('icons:', ', '.join(j[0] for j in jobs))
