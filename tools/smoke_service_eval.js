(async () => {
  await new Promise(r => setTimeout(r, 5000));
  const total = state.files.length;
  const thumbs = document.querySelectorAll('.thumbs .t').length;
  const loaded = document.querySelectorAll('.thumbs .t img[src]').length;
  const plan = !!document.getElementById('plan');
  const layer = !!document.getElementById('annoLayer');
  // 模拟一次「确定入库」
  const id = state.files[state.cur] ? state.files[state.cur].id : null;
  document.getElementById('fSubject').value = '冒烟测试';
  document.getElementById('fSubject').dispatchEvent(new Event('change'));
  await new Promise(r => setTimeout(r, 300));
  document.getElementById('btnConfirm').click();
  await new Promise(r => setTimeout(r, 1000));
  const done = Object.values(state.ann).filter(a => a.done).length;
  return JSON.stringify({ total, thumbs, loaded, plan, layer, done, testId: id });
})()
