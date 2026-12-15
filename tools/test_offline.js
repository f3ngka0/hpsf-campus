(async () => {
  const out = {};
  out.files = state.files.length;
  out.annCount = Object.keys(state.ann).length;
  // 图片显示 bug 修复验证：显示图片时 holder 里只应有一个 img，不能残留占位文字
  const cur = state.files[state.cur];
  const oldUrl = cur.url;
  cur.url = 'data:image/gif;base64,R0lGODlhAQABAIAAAMLCwgAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==';
  showCurrent();
  const holder = document.getElementById('imgHolder');
  out.holderChildren = holder.childElementCount;
  out.holderIsImgOnly = holder.childElementCount === 1 && holder.firstElementChild.tagName === 'IMG';
  cur.url = oldUrl;
  // 抽屉默认收起、点击可展开/收起
  const fp = document.getElementById('formPanel');
  out.drawerDefault = fp.classList.contains('collapsed') ? 'closed' : 'open';
  document.getElementById('btnDrawer').click();
  out.afterToggle1 = fp.classList.contains('collapsed') ? 'closed' : 'open';
  document.getElementById('btnDrawer').click();
  out.afterToggle2 = fp.classList.contains('collapsed') ? 'closed' : 'open';
  // localStorage 往返
  postJSON('/api/annotation', { id: '__smoke__', ann: { done: true } });
  persistNow();
  out.lsSaved = (localStorage.getItem('sfhp_ann_v1') || '').includes('__smoke__');
  delete state.ann['__smoke__'];
  persistNow();
  out.lsCleaned = !(localStorage.getItem('sfhp_ann_v1') || '').includes('__smoke__');
  // 滚轮缩放
  const svg = document.querySelector('#mapWrap svg');
  const vb0 = svg.getAttribute('viewBox');
  svg.dispatchEvent(new WheelEvent('wheel', { deltaY: -120, clientX: 300, clientY: 300, bubbles: true, cancelable: true }));
  out.zoomChanged = vb0 !== svg.getAttribute('viewBox');
  return JSON.stringify(out);
})()
