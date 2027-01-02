"""إطار صفحة المصحف: يرسم الزخرفة ويضعها في hifz.html صورة واحدة (border-image) مكان /*FRAME*/.
الرسم من عندنا لا منقول. الوحدة 1/48 من الصورة: ركن 12، ثم وحدة مكررة 24، ثم ركن 12. لوّن كل وضع من PAL."""
from math import cos, sin, pi
from urllib.parse import quote

# الأرضية، الزخرفة، الزهرة، خيط الحافتين، خيط دقيق
PAL = {'light': ('#176b50', '#d9b970', '#fbf3dc', '#b08a45', '#8fb39f'),
       'dark': ('#12402f', '#b3935a', '#e9dcb8', '#8f7440', '#4c7a66')}


def petals(n, r0, r1, w, off=0):
    """زهرة بـ n ورقات حول الأصل"""
    o = ''
    for i in range(n):
        a = off + 2 * pi * i / n
        p = lambda r, d: f'{r * cos(a) - d * sin(a):.2f} {r * sin(a) + d * cos(a):.2f}'
        m = (r0 + r1) / 2
        o += f'M{p(r0, 0)}Q{p(m, w)} {p(r1, 0)}Q{p(m, -w)} {p(r0, 0)}Z'
    return o


def svg(pal):
    bg, orn, flo, edge, thin = PAL[pal] if isinstance(pal, str) else pal
    # وحدة الضلع: زهرة في الوسط، وورقتان ملتفتان من كل جهة، وعقدة عند التقاء الوحدتين
    half = (f'<path d="M4.3 0C6 -3.4 9 -3.7 12 -2.9C10.6 -1.9 9.6 -1.7 8.6 -1.9C7 -2 5.6 -1.3 4.3 0ZM4.3 0C6 3.4 9 3.7 12 2.9C10.6 1.9 9.6 1.7 8.6 1.9C7 2 5.6 1.3 4.3 0Z" fill="{orn}"/>'
            f'<path d="M12 -1.5L10.3 0L12 1.5Z" fill="{flo}"/><circle cx="7.6" r=".62" fill="{flo}"/>')
    unit = (half + f'<g transform="scale(-1 1)">{half}</g>'
            f'<path d="{petals(8, .8, 4.1, 1.7)}" fill="{flo}"/><circle r="1.15" fill="{orn}"/>')
    side = (f'<g transform="translate(24 6)"><path d="M-12 -4.75H12M-12 4.75H12" stroke="{thin}" stroke-width=".3"/>{unit}</g>')
    corner = (f'<path d="M1.25 12V1.25H12M12 10.75H10.75V12" fill="none" stroke="{thin}" stroke-width=".3"/>'
              f'<path d="M6 1.9L10.1 6L6 10.1L1.9 6Z" fill="none" stroke="{orn}" stroke-width=".55"/>'
              f'<g transform="translate(6 6)"><path d="{petals(8, .9, 3.5, 1.5)}" fill="{flo}"/><circle r="1" fill="{orn}"/></g>')
    R = lambda s: ''.join(f'<g transform="rotate({a} 24 24)">{s}</g>' for a in (0, 90, 180, 270))
    return ('<svg xmlns="http://www.w3.org/2000/svg" width="768" height="768" viewBox="0 0 48 48">'
            f'<path fill-rule="evenodd" fill="{bg}" d="M0 0H48V48H0ZM12 12V36H36V12Z"/>{R(side)}{R(corner)}'
            f'<path fill="none" stroke="{edge}" stroke-width=".9" d="M.45 .45H47.55V47.55H.45ZM11.55 11.55H36.45V36.45H11.55Z"/></svg>')


def css():
    u = lambda p: 'url("data:image/svg+xml,' + quote(svg(p), safe=" =:/'(),.-;") + '")'
    return f':root{{--frame:{u("light")}}}:root[data-theme=dark]{{--frame:{u("dark")}}}'
