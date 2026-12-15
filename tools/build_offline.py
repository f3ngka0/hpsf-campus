# -*- coding: utf-8 -*-
"""把服务版标注台改造成纯离线单文件 HTML（localStorage 存储 + 文件夹导入）。"""
import csv, json, os, re, sys

ANN_JSON = r'D:\code\sfhp\annotator-service\data\annotations.json'
CSV_PATH = r'D:\code\sfhp\标注整理\标注对照表.csv'
SRC_HTML = r'D:\code\sfhp\annotator-service\annotator.html'
OUT_HTML = r'D:\code\sfhp\图片标注台-离线版.html'
MATERIAL_ROOT = r'C:\Users\fengkao\Desktop\素材'
AERIAL_ROOT = r'D:\code\sfhp\航拍截图'
FALLBACK_ROOT = r'D:\code\sfhp\标注整理'

# ---------- 1. 由标注对照表重建图片清单（含 id） ----------
def id_from_orig(orig: str):
    p = orig.replace('/', '\\')
    m = re.search(r'\\Desktop\\素材\\(.+)$', p)
    if m:
        rel = m.group(1).replace('\\', '/')
        return 'material/' + rel, rel, 'material'
    m = re.search(r'\\航拍截图\\(.+)$', p)
    if m:
        rel = m.group(1).replace('\\', '/')
        return 'aerial/' + rel, rel, 'aerial'
    name = os.path.basename(p)
    return 'material/' + name, name, 'material'

images, seen = [], set()
with open(CSV_PATH, encoding='utf-8-sig', newline='') as f:
    for row in csv.DictReader(f):
        iid, rel, source = id_from_orig(row['原路径'])
        if iid in seen:
            continue
        seen.add(iid)
        folder = rel.rsplit('/', 1)[0] if '/' in rel else ''
        images.append({
            'id': iid, 'name': row['文件名'], 'rel': rel,
            'source': source, 'folder': folder,
            'category': folder if source == 'material' else ''
        })
images.sort(key=lambda x: (x['source'] != 'material', x['rel']))
print('images:', len(images))

# ---------- 2. 标注库 ----------
ann = json.load(open(ANN_JSON, encoding='utf-8'))
print('annotations:', len(ann.get('annotations', {})))

# ---------- 3. EXIF（原路径优先，缺失则按文件名去 标注整理 找副本） ----------
def parse_exif(full):
    try:
        with open(full, 'rb') as fh:
            s = fh.read(131072).decode('latin1')
    except OSError:
        return {}
    def grab(pat):
        m = re.search(pat, s, re.I)
        try:
            return float(m.group(1))
        except (AttributeError, ValueError):
            return None
    ex = {
        'gimbalYaw': grab(r'GimbalYawDegree="(-?[\d.]+)"'),
        'flightYaw': grab(r'FlightYawDegree="(-?[\d.]+)"'),
        'relAlt': grab(r'RelativeAltitude="(-?[\d.]+)\s*m?"'),
        'gpsLat': grab(r'GpsLatitude="(-?[\d.]+)"'),
        'gpsLon': grab(r'GpsLongitude="(-?[\d.]+)"'),
    }
    return {k: v for k, v in ex.items() if v is not None}

by_base = {}
for root, _, files in os.walk(FALLBACK_ROOT):
    for fn in files:
        if fn.lower().endswith(('.jpg', '.jpeg', '.png')):
            by_base.setdefault(fn, os.path.join(root, fn))

exif_map = {}
miss = 0
for im in images:
    rel = im['rel']
    name = im['name']
    if im['source'] == 'material':
        cand = os.path.join(MATERIAL_ROOT, rel.replace('/', '\\'))
    else:
        cand = os.path.join(AERIAL_ROOT, rel.replace('/', '\\'))
    path = cand if os.path.exists(cand) else by_base.get(name)
    if not path:
        miss += 1
        continue
    ex = parse_exif(path)
    if ex:
        exif_map[im['id']] = ex
print('exif entries:', len(exif_map), 'file-missing:', miss)

# ---------- 4. 改造页面 ----------
html = open(SRC_HTML, encoding='utf-8').read()

def rep(old, new, label):
    global html
    n = html.count(old)
    assert n == 1, f'{label}: 命中 {n} 次'
    html = html.replace(old, new)
    print('patch ok:', label)

P1_old = """/* ---------- 与本地服务通信 ---------- */
function postJSON(url, data) {
  return fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(r => r.json());
}"""
P1_new = """/* ---------- 离线本地库（localStorage 自动存） ---------- */
const LS_KEY = 'sfhp_ann_v1';
function persistNow() {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify({ annotations: state.ann, meta: state._meta || {} }));
  } catch (e) { toast('本地存储空间不足，请点「⬇ 备份数据」导出保存'); }
}
let persistTimer = null;
function persistSoon() {
  clearTimeout(persistTimer);
  persistTimer = setTimeout(persistNow, 300);
}
function postJSON(url, data) {
  if (url === '/api/annotation' && data && data.id !== undefined) {
    if (data.ann) state.ann[data.id] = data.ann;
    persistSoon();
  } else if (url === '/api/meta') {
    state._meta = Object.assign({}, state._meta, data || {});
    persistSoon();
  }
  return Promise.resolve({ ok: true });
}"""

P2_old = """async function boot() {
  const imgs = await (await fetch('/api/images')).json();
  const st = await (await fetch('/api/annotations')).json();
  state.ann = st.annotations || {};
  state.files = imgs.map(x => ({
    ...x,
    url: '/img/' + encodeURIComponent(x.id),
    thumb: null,
    exif: undefined
  }));
  document.getElementById('folderBadge').textContent =
    '素材 ' + state.files.filter(f => f.source === 'material').length +
    ' ｜ 航拍 ' + state.files.filter(f => f.source === 'aerial').length;
  // 恢复上次位置，否则定位到第一张未标注
  let idx = state.files.findIndex(f => f.id === (st.meta && st.meta.lastId));
  if (idx < 0) idx = state.files.findIndex(f => !(state.ann[f.id] && state.ann[f.id].done));
  if (idx < 0) idx = 0;
  state.cur = idx;
  renderThumbs();
  showCurrent();
  updateCurHighlight();
  startThumbQueue();
  toast('已加载 ' + state.files.length + ' 张图片，进度已衔接');
}"""
P2_new = """async function boot() {
  const imgs = window.__IMAGES__ || [];
  const embedded = (window.__ANN__ && window.__ANN__.annotations) || {};
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(LS_KEY) || 'null'); } catch (e) {}
  const savedAnn = (saved && saved.annotations) || {};
  state.ann = Object.assign({}, embedded, savedAnn);
  state._meta = Object.assign({}, (window.__ANN__ && window.__ANN__.meta) || {}, (saved && saved.meta) || {});
  state.files = imgs.map(x => ({
    ...x,
    url: null,
    file: null,
    thumb: null,
    exif: undefined
  }));
  document.getElementById('folderBadge').textContent =
    '清单 ' + state.files.length + ' 张（素材 ' + state.files.filter(f => f.source === 'material').length +
    ' ｜ 航拍 ' + state.files.filter(f => f.source === 'aerial').length + '）';
  let idx = state.files.findIndex(f => f.id === state._meta.lastId);
  if (idx < 0) idx = state.files.findIndex(f => !(state.ann[f.id] && state.ann[f.id].done));
  if (idx < 0) idx = 0;
  state.cur = idx;
  renderThumbs();
  showCurrent();
  updateCurHighlight();
  toast('已加载 ' + state.files.length + ' 张清单，进度已衔接；请点右上「📂 导入图片文件夹」显示原图');
}"""

P3_old = """      try {
        const blob = await (await fetch(f.url)).blob();
        const bmp = await createImageBitmap(blob, { resizeWidth: 240, resizeQuality: 'low' });"""
P3_new = """      try {
        if (!f.file || f.thumb) throw 0;
        const bmp = await createImageBitmap(f.file, { resizeWidth: 240, resizeQuality: 'low' });"""

P4_old = """function loadExif(f) {
  if (f.exif !== undefined) return;
  f.exif = null;
  fetch('/api/exif?id=' + encodeURIComponent(f.id)).then(r => r.json()).then(ex => {
    f.exif = ex || null;
    const a = annOf(f.id);
    if (a.cam == null && ex && ex.gimbalYaw != null) {
      a.cam = { x: null, z: null, yaw: ((ex.gimbalYaw % 360) + 360) % 360, source: 'exif' };
    }
    if (state.files[state.cur] && state.files[state.cur].id === f.id) showCurrent();
  }).catch(() => {});
}"""
P4_new = """function loadExif(f) {
  if (f.exif !== undefined) return;
  const ex = (window.__EXIF__ || {})[f.id] || null;
  f.exif = ex;
  const a = annOf(f.id);
  if (a.cam == null && ex && ex.gimbalYaw != null) {
    a.cam = { x: null, z: null, yaw: ((ex.gimbalYaw % 360) + 360) % 360, source: 'exif' };
    if (state.files[state.cur] && state.files[state.cur].id === f.id) state.cam = { ...a.cam };
  }
}"""

P5_old = """  let big = holder.querySelector('img');
  if (!big) {
    big = document.createElement('img');
    big.alt = '预览';
    big.style.maxWidth = '100%';
    big.style.maxHeight = '100%';
    big.style.display = 'block';
    big.decoding = 'async';
    holder.appendChild(big);
  }
  big.src = f.url;"""
P5_new = """  if (!f.url) {
    holder.innerHTML = '<div style="color:#8a957f;font-size:13px;line-height:2;text-align:center;padding:12px">📷 点右上「📂 导入图片文件夹」显示原图<br>可选 素材 / 航拍截图 / 标注整理 任一根目录<br><b style="color:#5c6b5f">' + esc(f.rel) + '</b></div>';
  } else {
  let big = holder.querySelector('img');
  if (!big || holder.childElementCount !== 1) {
    holder.innerHTML = '';
    big = document.createElement('img');
    big.alt = '预览';
    big.style.maxWidth = '100%';
    big.style.maxHeight = '100%';
    big.style.display = 'block';
    big.decoding = 'async';
    holder.appendChild(big);
  }
  big.src = f.url;
  }"""

P6_old = """  <button class="ghost" id="btnExportJson">导出 JSON</button>
  <button class="ghost" id="btnExportMd">导出 Markdown</button>"""
P6_new = """  <button class="ghost" id="btnImportDir">📂 导入图片文件夹</button>
  <input type="file" id="dirInput" webkitdirectory multiple hidden>
  <button class="ghost" id="btnExportJson">导出 JSON</button>
  <button class="ghost" id="btnExportMd">导出 Markdown</button>
  <button class="ghost" id="btnExportBak">⬇ 备份数据</button>
  <button class="ghost" id="btnImportBak">⬆ 恢复备份</button>
  <input type="file" id="bakInput" accept="application/json,.json" hidden>"""

P7_anchor = "document.getElementById('btnExportJson').addEventListener('click', () => {"
P7_new = """/* ---------- 离线文件夹导入（按 id / 文件名匹配清单） ---------- */
document.getElementById('btnImportDir').addEventListener('click', () => document.getElementById('dirInput').click());
document.getElementById('dirInput').addEventListener('change', (e) => {
  const files = Array.from(e.target.files || []).filter(f => /\\.(jpe?g|png|webp|bmp|gif)$/i.test(f.name));
  e.target.value = '';
  if (!files.length) return;
  const byBase = {};
  state.files.forEach(f => { (byBase[f.name] = byBase[f.name] || []).push(f); });
  const claimed = new Set(state.files.filter(f => f.file).map(f => f.id));
  let hit = 0, miss = 0;
  files.forEach(file => {
    const rel = (file.webkitRelativePath || file.name).replace(/\\\\/g, '/');
    const seg = rel.split('/');
    const rel2 = seg.length > 1 ? seg.slice(1).join('/') : seg[0];
    const cands = [];
    if (seg[0] === 'frames') cands.push('aerial/frames/' + seg.slice(1).join('/'));
    if (rel2.startsWith('frames/')) cands.push('aerial/' + rel2);
    cands.push('material/' + rel2, rel2);
    let target = null;
    for (const c of cands) {
      const hitF = state.files.find(x => x.id === c && !claimed.has(c));
      if (hitF) { target = hitF; break; }
    }
    if (!target) {
      const pool = (byBase[file.name] || []).filter(x => !claimed.has(x.id));
      if (pool.length === 1) target = pool[0];
    }
    if (target) {
      claimed.add(target.id);
      target.file = file;
      target.url = URL.createObjectURL(file);
      hit++;
    } else { miss++; }
  });
  renderThumbs();
  startThumbQueue();
  showCurrent();
  updateCurHighlight();
  toast('已关联 ' + hit + ' 张图片' + (miss ? '，' + miss + ' 个文件不在清单里，已忽略' : ''));
});

/* ---------- 备份 / 恢复（JSON 文件，防浏览器清数据） ---------- */
document.getElementById('btnExportBak').addEventListener('click', () => {
  download('图片标注备份.json', JSON.stringify({ annotations: state.ann, meta: state._meta || {} }, null, 2), 'application/json');
  toast('备份已导出');
});
document.getElementById('btnImportBak').addEventListener('click', () => document.getElementById('bakInput').click());
document.getElementById('bakInput').addEventListener('change', (e) => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  file.text().then(txt => {
    try {
      const j = JSON.parse(txt.replace(/^\\uFEFF/, ''));
      if (j && j.annotations) {
        state.ann = Object.assign({}, state.ann, j.annotations);
        if (j.meta) state._meta = Object.assign({}, state._meta, j.meta);
        persistNow();
        renderThumbs();
        showCurrent();
        updateCurHighlight();
        toast('备份已恢复');
      } else toast('备份文件格式不对');
    } catch (err) { toast('备份文件解析失败'); }
  });
});

""" + P7_anchor

P10_old = '标注自动写入本地数据库（annotations.json），随时关闭随时续标。'
P10_new = '离线版：标注自动存浏览器本地库，随时关闭随时续标；建议偶尔点「⬇ 备份数据」存档。'

P11_old = '        所有修改即时写入本地数据库，关闭浏览器 / 重启服务都不丢进度。'
P11_new = '        所有修改即时写入浏览器本地库，关闭浏览器不丢进度；换电脑前先「⬇ 备份数据」。'

P12_old = '  .form { flex: 1; overflow-y: auto; padding: 10px 12px; }'
P12_new = """  /* ---- 标注信息栏抽屉 ---- */
  .drawer-btn {
    border: 1px solid var(--line); background: #fff; border-radius: 6px;
    cursor: pointer; font-size: 11px; padding: 2px 10px; margin-left: 4px;
    font-family: inherit; flex: none;
  }
  .drawer-btn:hover { background: #f0ece0; }
  .layout.drawer-closed { grid-template-columns: minmax(0, 1.8fr) minmax(0, 1.05fr) 48px; }
  #formPanel.collapsed { cursor: pointer; }
  #formPanel.collapsed .form, #formPanel.collapsed #annBadge { display: none; }
  #formPanel.collapsed h2 {
    flex: 1; writing-mode: vertical-rl; border-bottom: none;
    justify-content: flex-start; padding: 14px 6px; letter-spacing: 6px;
    font-size: 13px; cursor: pointer;
  }
  #formPanel.collapsed h2 .drawer-btn {
    writing-mode: horizontal-tb; letter-spacing: normal;
    margin: 12px 0 0; padding: 6px 3px;
  }
  .form { flex: 1; overflow-y: auto; padding: 10px 12px; }"""

P13_old = '    <h2>标注信息<span class="badge" id="annBadge">—</span></h2>'
P13_new = '    <h2>标注信息<span class="badge" id="annBadge">—</span><button class="drawer-btn" id="btnDrawer">收起</button></h2>'

P14_old = 'initMap();\nboot();'
P14_new = """initMap();
/* ---------- 标注信息栏抽屉 ---------- */
const formPanel = document.getElementById('formPanel');
const drawerBtn = document.getElementById('btnDrawer');
function setDrawer(expanded) {
  formPanel.classList.toggle('collapsed', !expanded);
  document.querySelector('.layout').classList.toggle('drawer-closed', !expanded);
  drawerBtn.textContent = expanded ? '收起' : '展开';
  try { localStorage.setItem('sfhp_drawer', expanded ? '1' : '0'); } catch (e) {}
}
drawerBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  setDrawer(formPanel.classList.contains('collapsed'));
});
formPanel.addEventListener('click', () => {
  if (formPanel.classList.contains('collapsed')) setDrawer(true);
});
let drawerExpanded = true;
try { drawerExpanded = localStorage.getItem('sfhp_drawer') === '1'; } catch (e) {}
setDrawer(drawerExpanded);
boot();"""

rep(P1_old, P1_new, 'P1 本地存储层')
rep(P2_old, P2_new, 'P2 boot')
rep(P3_old, P3_new, 'P3 缩略图取文件')
rep(P4_old, P4_new, 'P4 EXIF 内嵌')
rep(P5_old, P5_new, 'P5 大图占位')
rep(P6_old, P6_new, 'P6 工具栏按钮')
rep(P7_anchor, P7_new, 'P7 导入/备份逻辑')
rep(P10_old, P10_new, 'P10 提示文案')
rep(P11_old, P11_new, 'P11 底部提示')
rep(P12_old, P12_new, 'P12 抽屉CSS')
rep(P13_old, P13_new, 'P13 抽屉按钮')
rep(P14_old, P14_new, 'P14 抽屉JS')

# ---------- 5. 注入数据 ----------
data = ('window.__IMAGES__ = ' + json.dumps(images, ensure_ascii=False) + ';\n'
        'window.__ANN__ = ' + json.dumps(ann, ensure_ascii=False) + ';\n'
        'window.__EXIF__ = ' + json.dumps(exif_map, ensure_ascii=False) + ';\n').replace('</', '<\\/')
rep('<script>', '<script>\n' + data, 'P8 数据注入')

# charset / title 修正
if '<meta charset' not in html.lower():
    html = html.replace('<head>', '<head>\n<meta charset="utf-8">', 1)
    print('added charset meta')
html = re.sub(r'<title>[^<]*</title>', '<title>校园图片标注台 · 离线版</title>', html, count=1)

open(OUT_HTML, 'w', encoding='utf-8').write(html)
print('OUT:', OUT_HTML, os.path.getsize(OUT_HTML), 'bytes')
