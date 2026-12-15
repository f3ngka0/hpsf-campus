(async () => {
  const svg = document.getElementById('plan');
  const before = svg.getAttribute('viewBox');
  svg.dispatchEvent(new WheelEvent('wheel', { deltaY: -120, clientX: 700, clientY: 400, bubbles: true, cancelable: true }));
  await new Promise(r => setTimeout(r, 100));
  const after1 = svg.getAttribute('viewBox');
  svg.dispatchEvent(new WheelEvent('wheel', { deltaY: 120, clientX: 700, clientY: 400, bubbles: true, cancelable: true }));
  await new Promise(r => setTimeout(r, 100));
  const after2 = svg.getAttribute('viewBox');
  const r = svg.getBoundingClientRect();
  svg.dispatchEvent(new MouseEvent('click', { clientX: r.x + r.width / 2, clientY: r.y + r.height / 2, bubbles: true, cancelable: true }));
  await new Promise(r2 => setTimeout(r2, 300));
  return JSON.stringify({ before, after1, after2, zoomIn: before !== after1, zoomOut: after1 !== after2, cam: state.cam, mode: state.mode });
})()

