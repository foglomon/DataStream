window.PacketArt = (() => {
  const { palette } = window.PacketData;

  function createBiscuitPortrait(w, h) {
    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const ctx = off.getContext('2d');

    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#fff5d9');
    bg.addColorStop(0.65, palette.gold);
    bg.addColorStop(1, '#f8be43');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(252, 252, 252, 0.45)';
    for (let y = 24; y < h; y += 44) {
      for (let x = 24; x < w; x += 44) {
        ctx.beginPath();
        ctx.arc(x + ((y % 88) ? 14 : 0), y, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const scale = Math.min(w, h) / 320;
    ctx.save();
    ctx.translate(w * 0.5, h * 0.53);
    ctx.scale(scale, scale);

    ctx.fillStyle = '#d96b27';
    ctx.beginPath();
    ctx.ellipse(0, 108, 92, 68, 0, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = palette.snow;
    ctx.beginPath();
    ctx.ellipse(0, 102, 48, 44, 0, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = palette.navy;
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 52, 54, 0.35, Math.PI - 0.35);
    ctx.stroke();

    ctx.fillStyle = palette.mint;
    ctx.beginPath();
    ctx.arc(0, 109, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = palette.navy;
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('B', 0, 110);

    [-1, 1].forEach((dir) => {
      ctx.save();
      ctx.scale(dir, 1);
      ctx.fillStyle = '#d96b27';
      ctx.beginPath();
      ctx.moveTo(22, -48);
      ctx.lineTo(74, -106);
      ctx.lineTo(80, -24);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#f8a5b8';
      ctx.beginPath();
      ctx.moveTo(35, -52);
      ctx.lineTo(67, -91);
      ctx.lineTo(70, -34);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });

    ctx.fillStyle = '#ea7b30';
    ctx.beginPath();
    ctx.ellipse(0, -10, 82, 70, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#b45016';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    [-16, 0, 16].forEach((x, idx) => {
      ctx.beginPath();
      ctx.moveTo(x, -68);
      ctx.lineTo(x * 0.7, -46 + (idx === 1 ? 5 : 0));
      ctx.stroke();
    });

    ctx.fillStyle = palette.snow;
    ctx.beginPath();
    ctx.ellipse(-22, 18, 26, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(22, 18, 26, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    [-30, 30].forEach((ex) => {
      ctx.fillStyle = palette.navy;
      ctx.beginPath();
      ctx.arc(ex, -14, 12, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = palette.snow;
      ctx.beginPath();
      ctx.arc(ex - 4, -18, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex + 4, -11, 1.8, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = 'rgba(239, 71, 111, 0.35)';
    ctx.beginPath();
    ctx.ellipse(-50, 8, 12, 7, 0, 0, Math.PI * 2);
    ctx.ellipse(50, 8, 12, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = palette.coral;
    ctx.beginPath();
    ctx.moveTo(-9, 4);
    ctx.lineTo(9, 4);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = palette.navy;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(-9, 18, 9, 0.1, Math.PI - 0.1);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(9, 18, 9, 0.1, Math.PI - 0.1);
    ctx.stroke();

    ctx.lineWidth = 2.2;
    [-1, 1].forEach((dir) => {
      [-4, 6, 16].forEach((wy, i) => {
        ctx.beginPath();
        ctx.moveTo(dir * 38, wy);
        ctx.lineTo(dir * 88, wy + (i - 1) * 7);
        ctx.stroke();
      });
    });

    ctx.restore();

    ctx.fillStyle = 'rgba(38, 84, 124, 0.88)';
    ctx.fillRect(0, h - 30, w, 30);
    ctx.fillStyle = palette.snow;
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Biscuit · fluffy.jpg (3.0 MB)', w / 2, h - 11);

    return off;
  }

  function curvePoint(startX, endX, midY, offsetY, t) {
    const x = startX + (endX - startX) * t;
    const bend = Math.sin(Math.max(0, Math.min(1, t)) * Math.PI);
    return { x, y: midY + offsetY * bend };
  }

  function strokeCurve(ctx, startX, endX, midY, offsetY, width, dashed) {
    ctx.beginPath();
    for (let i = 0; i <= 36; i++) {
      const pt = curvePoint(startX, endX, midY, offsetY, i / 36);
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    }
    ctx.strokeStyle = palette.road;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.stroke();

    if (dashed) {
      ctx.strokeStyle = palette.snow;
      ctx.lineWidth = 2;
      ctx.setLineDash([12, 10]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  function drawNode(ctx, x, y, r, label) {
    ctx.fillStyle = palette.navy;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = palette.snow;
    ctx.font = r > 25 ? 'bold 12px sans-serif' : 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x, y + 4);
  }

  function drawPacketBadge(ctx, x, y, label, fill, textColor) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x - 14, y - 10, 28, 20, 5);
    ctx.fill();
    ctx.fillStyle = textColor || palette.snow;
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(label, x, y + 3);
  }

  return { createBiscuitPortrait, curvePoint, strokeCurve, drawNode, drawPacketBadge };
})();
