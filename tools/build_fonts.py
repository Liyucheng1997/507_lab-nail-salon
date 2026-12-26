"""把界面用到的汉字从开源字体里裁出来，生成 src/fonts.css（内嵌 woff2）。改了文案后重跑一次。"""
import re, os, glob, base64, io, logging; logging.disable(50)
from fontTools import subset; from fontTools.ttLib import TTFont
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(R)
txt = ''.join(open(f, encoding='utf8').read() for f in glob.glob('src/**/*.js', recursive=True) + ['index.html'])
need = {ord(c) for c in txt if ord(c) > 0x2000 and ord(c) not in (0x3000, 0x3001000)} | set(range(32, 127)); out = []
def rng(s):
    o = set()
    for p in s.split(','):
        a = p.strip()[2:].split('-'); o |= set(range(int(a[0], 16), int(a[-1], 16) + 1))
    return o
def go(css, fam, w):
    base = os.path.dirname(css); left = set(need); n = 0
    for b in re.findall(r'@font-face\s*{(.*?)}', open(css, encoding='utf8').read(), re.S):
        ur = re.search(r'unicode-range:\s*([^;]+)', b); f = re.search(r'url\([\'"]?([^)\'"]+\.woff2)', b)
        if not ur or not f: continue
        hit = rng(ur[1]) & left
        if not hit: continue
        font = TTFont(os.path.join(base, f[1])); hit &= set(font.getBestCmap()); hit = set() if hit <= {32, 0xA0} else hit
        if not hit: continue
        o = subset.Options(); o.flavor = 'woff2'; o.layout_features = []; o.hinting = False; s = subset.Subsetter(o); s.populate(unicodes=hit); s.subset(font); font.flavor = 'woff2'; bio = io.BytesIO(); font.save(bio); left -= hit; n += len(bio.getvalue())
        u = ','.join('U+%X' % c for c in sorted(hit)); out.append(f'@font-face{{font-family:"{fam}";font-weight:{w};font-display:block;unicode-range:{u};src:url(data:font/woff2;base64,{base64.b64encode(bio.getvalue()).decode()}) format("woff2")}}')
    print(fam, w, 'KB', n // 1024, 'missing', ''.join(map(chr, sorted(left)))[:40])
import sys
go('node_modules/@fontsource/noto-serif-sc/700.css', 'KD Serif', '600 700'); go('node_modules/@fontsource/noto-serif-sc/900.css', 'KD Serif', 900)
k = [f for f in glob.glob('node_modules/lxgw-wenkai-webfont/*.css') if re.search(r'wenkai-regular\.css|lxgwwenkai-regular\.css', f)]; print(k); go(k[0], 'KD Kai', '400 700')
open('src/fonts.css', 'w', encoding='utf8').write('\n'.join(out))
