// Roulette wheel logic for draft pick
// This file will export a function to render and spin the wheel

export function createRouletteWheel(container, names, onPick) {
  // Create canvas
  const canvas = document.createElement('canvas');
  canvas.width = 340;
  canvas.height = 340;
  canvas.style.background = 'transparent';
  canvas.style.display = 'block';
  canvas.style.margin = '0 auto';
  container.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  let angle = 0;
  let spinning = false;
  let currentNames = names.slice();

  function drawWheel(highlightIdx = null) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const cx = canvas.width / 2, cy = canvas.height / 2, r = 140;
    const n = currentNames.length;
    for (let i = 0; i < n; i++) {
      const start = angle + (i * 2 * Math.PI / n);
      const end = angle + ((i + 1) * 2 * Math.PI / n);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, end);
      ctx.closePath();
      ctx.fillStyle = i % 2 === 0 ? '#fc575e' : '#f7b42c';
      if (highlightIdx === i) ctx.fillStyle = '#fff6e0';
      ctx.globalAlpha = highlightIdx === i ? 0.95 : 0.85;
      ctx.fill();
      ctx.globalAlpha = 1;
      // Draw name
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(start + (end - start) / 2);
      ctx.textAlign = 'right';
      ctx.font = 'bold 1.1rem sans-serif';
      ctx.fillStyle = highlightIdx === i ? '#fc575e' : '#23232b';
      ctx.fillText(currentNames[i], r - 18, 8);
      ctx.restore();
    }
    // Draw pointer
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(0);
    ctx.beginPath();
    ctx.moveTo(0, -r - 8);
    ctx.lineTo(12, -r + 18);
    ctx.lineTo(-12, -r + 18);
    ctx.closePath();
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#fc575e';
    ctx.lineWidth = 3;
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  drawWheel();

  // Spin animation
  function spinTo(name, cb) {
    if (spinning) return;
    spinning = true;
    const idx = currentNames.indexOf(name);
    if (idx === -1) { spinning = false; cb && cb(); return; }
    const n = currentNames.length;
    const targetAngle = (3 * Math.PI / 2) - (idx * 2 * Math.PI / n) - (Math.PI / n);
    let spins = 5 + Math.floor(Math.random() * 2);
    let totalAngle = spins * 2 * Math.PI + ((targetAngle - angle + 2 * Math.PI) % (2 * Math.PI));
    let duration = 1800 + Math.random() * 400;
    let start = null;
    let lastFrame = null;
    function animate(ts) {
      if (!start) start = ts;
      let elapsed = ts - start;
      let progress = Math.min(elapsed / duration, 1);
      let ease = 1 - Math.pow(1 - progress, 3);
      let current = angle + totalAngle * ease;
      angle = current % (2 * Math.PI);
      drawWheel();
      if (progress < 1) {
        lastFrame = requestAnimationFrame(animate);
      } else {
        angle = targetAngle % (2 * Math.PI);
        drawWheel(idx);
        setTimeout(() => {
          spinning = false;
          cb && cb(name);
        }, 600);
      }
    }
    lastFrame = requestAnimationFrame(animate);
  }

  return {
    spinTo,
    destroy() { if (canvas.parentNode) canvas.parentNode.removeChild(canvas); },
  };
}
