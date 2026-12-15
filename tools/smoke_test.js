(async () => {
  const dt = new DataTransfer();
  for (let i = 0; i < 30; i++) {
    const c = document.createElement('canvas'); c.width = 800; c.height = 600;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#3388aa'; ctx.fillRect(0, 0, 800, 600);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(i * 20, 0, 40, 600);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.7));
    dt.items.add(new File([blob], 'test_' + String(i).padStart(3, '0') + '.jpg', { type: 'image/jpeg' }));
  }
  const inp = document.getElementById('folderInput');
  inp.files = dt.files;
  inp.dispatchEvent(new Event('change'));
  await new Promise(r => setTimeout(r, 3000));
  goto(5);
  await new Promise(r => setTimeout(r, 300));
  return JSON.stringify({
    files: state.files.length,
    thumbs: state.files.filter(f => !!f.thumb).length,
    cells: document.querySelectorAll('#thumbs .t').length,
    bigLoaded: !!document.querySelector('#imgHolder img'),
    curIdx: state.cur,
    curCell: !!document.querySelector('#thumbs .t.cur')
  });
})()
