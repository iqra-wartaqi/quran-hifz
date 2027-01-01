"""المتشابهات اللفظية: يحسب من نص المصحف نفسه (quran_search.json) الآيات التي تتشابه ألفاظها، ويكتب q/mut.json.
القاعدة: آيتان متشابهتان إن اشتركتا في 5 كلمات متتالية فأكثر، أو كانت الآية القصيرة (3 كلمات فأكثر) واردة كلها في الأخرى،
وكان المشترك ثلث الأقصر على الأقل. لا يدخل في هذا الحساب رأي ولا شرح. يُشغَّل عند تغيّر النص فقط."""
import json, re, collections
Q = json.load(open('quran_search.json'))
def nz(w): return re.sub(r'[^ء-ي]', '', re.sub(r'[إأآٱ]', 'ا', w)).replace('ة', 'ه').replace('ى', 'ي').replace('ؤ', 'ء').replace('ئ', 'ء')
A = {}
for s, (_, V) in enumerate(Q, 1):
    for a, (_, e) in enumerate(V, 1): A[(s, a)] = [w for w in (nz(x) for x in e.split()) if w]
def lcsub(x, y):
    best = 0; p = [0] * (len(y) + 1)
    for i in x:
        c = [0] * (len(y) + 1)
        for j, w in enumerate(y, 1):
            if i == w: c[j] = p[j-1] + 1; best = max(best, c[j])
        p = c
    return best
idx = collections.defaultdict(set)
for k, w in A.items():
    for i in range(len(w) - 2): idx[tuple(w[i:i+3])].add(k)
out = {}
for k, w in A.items():
    if len(w) < 3: continue
    C = collections.Counter()
    for i in range(len(w) - 2):
        S = idx[tuple(w[i:i+3])]
        if len(S) < 120:
            for o in S:
                if o != k: C[o] += 1
    R = []
    for o, _ in C.most_common(40):
        v = A[o]; m = min(len(w), len(v)); L = lcsub(w, v)
        if (L >= 5 and L >= m / 3) or (L == m and L >= 3): R.append((L / m, L, o))
    R.sort(key=lambda r: (-r[1] - 3 * r[0], abs(r[2][0] - k[0]), r[2]))
    if R: out['%d:%d' % k] = ['%d:%d' % r[2] for r in R[:4]]
json.dump(out, open('q/mut.json', 'w'), separators=(',', ':'))
print('mut:', len(out), 'ayat')
