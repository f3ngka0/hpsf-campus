(async () => {
  const cs = el => getComputedStyle(el).order;
  const r = {
    orders: [cs(document.getElementById('mapPanel')), cs(document.getElementById('leftPanel')), cs(document.getElementById('formPanel'))].join(','),
    thumbHiddenAtStart: document.getElementById('thumbPanel').hasAttribute('hidden')
  };
  document.getElementById('btnToggleThumbs').click();
  r.thumbShownAfterToggle = !document.getElementById('thumbPanel').hasAttribute('hidden');
  r.thumbCells = document.querySelectorAll('.thumbs .t').length;
  document.getElementById('btnEditMode').click();
  r.editOn = state.editMode === true;
  document.getElementById('btnEditMode').click();
  r.editOff = state.editMode === false;
  // 无机位点确定 -> 应按未标注处理
  const f = state.files[state.cur];
  const id = f.id;
  document.getElementById('btnConfirm').click();
  await new Promise(x => setTimeout(x, 700));
  r.notDoneAfterEmptyConfirm = !(state.ann[id] && state.ann[id].done);
  // 只填机位 -> 应允许入库
  const f2 = state.files[(state.cur + 1) % state.files.length];
  state.cur = state.files.indexOf(f2);
  const a2 = state.ann[f2.id] || (state.ann[f2.id] = { done: false, visible: [] });
  a2.cam = { x: 10, z: 20, yaw: null, source: 'manual' };
  showCurrent();
  document.getElementById('btnConfirm').click();
  await new Promise(x => setTimeout(x, 700));
  r.camOnlyDone = !!(state.ann[f2.id] && state.ann[f2.id].done);
  r.annCount = Object.keys(state.ann).length;
  r.touched = [id, f2.id];
  return JSON.stringify(r);
})()
