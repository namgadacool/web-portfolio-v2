// ============================================================================
// SYNCHRONIZED DOCUMENT-SPACE GRADIENT BACKDROP PAINTER
// Shared by <BusinessBackdropCanvas /> (visible z-0 page backdrop) and
// LiquidGlassEngine (`u_scene` WebGL2 texture) for 1-to-1 optical refraction.
// ============================================================================

function drawRotatedCapsule(ctx, cx, cy, width, height, angleRad, stops, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);
  ctx.rotate(angleRad);
  const g = ctx.createLinearGradient(-width * 0.5, 0, width * 0.5, 0);
  stops.forEach(([offset, color]) => g.addColorStop(offset, color));
  ctx.fillStyle = g;
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(-width * 0.5, -height * 0.5, width, height, height * 0.5);
  } else {
    ctx.rect(-width * 0.5, -height * 0.5, width, height);
  }
  ctx.fill();
  ctx.restore();
}

function drawRadialGlow(ctx, cx, cy, radius, innerColor, midColor, outerColor = 'rgba(250,251,253,0)') {
  const g = ctx.createRadialGradient(cx, cy, radius * 0.06, cx, cy, radius);
  g.addColorStop(0, innerColor);
  g.addColorStop(0.52, midColor);
  g.addColorStop(1, outerColor);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
}

export function paintBusinessBackdropScene(ctx, w, h, bandRects = [], includeSolidBanners = false) {
  ctx.save();
  ctx.clearRect(0, 0, w, h);

  ctx.fillStyle = '#F9FAFC';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.08)';
  const step = 28;
  for (let y = 14; y < h; y += step) {
    for (let x = 14; x < w; x += step) {
      ctx.fillRect(x, y, 1.6, 1.6);
    }
  }

  // 1. Top & Hero Gradient Shapes
  drawRadialGlow(
    ctx,
    w * 0.16,
    380,
    Math.max(260, w * 0.34),
    'rgba(251, 191, 36, 0.32)',
    'rgba(253, 224, 71, 0.14)'
  );
  drawRadialGlow(
    ctx,
    w * 0.78,
    290,
    Math.max(280, w * 0.36),
    'rgba(56, 189, 248, 0.36)',
    'rgba(29, 99, 255, 0.16)'
  );
  drawRotatedCapsule(
    ctx,
    w * 0.44,
    395,
    Math.min(1080, w * 0.88),
    96,
    -0.13,
    [
      [0, '#1D63FF'],
      [0.48, '#38BDF8'],
      [1, '#818CF8'],
    ],
    0.42
  );
  drawRotatedCapsule(
    ctx,
    w * 0.68,
    210,
    Math.min(680, w * 0.56),
    68,
    0.16,
    [
      [0, '#38BDF8'],
      [0.55, '#60A5FA'],
      [1, '#C084FC'],
    ],
    0.34
  );

  // 2. Mid-Page Shapes (behind #work Sticky Filter Pills & Experience Role Cards)
  const workBaseY = Math.min(h * 0.44, 1280);
  drawRadialGlow(
    ctx,
    w * 0.24,
    workBaseY + 90,
    Math.max(280, w * 0.35),
    'rgba(29, 99, 255, 0.28)',
    'rgba(56, 189, 248, 0.12)'
  );
  drawRotatedCapsule(
    ctx,
    w * 0.52,
    workBaseY + 40,
    Math.min(1120, w * 0.9),
    102,
    0.12,
    [
      [0, '#155EEF'],
      [0.5, '#38BDF8'],
      [1, '#6366F1'],
    ],
    0.36
  );

  const workLowerY = Math.min(h * 0.6, workBaseY + 480);
  drawRadialGlow(
    ctx,
    w * 0.76,
    workLowerY,
    Math.max(260, w * 0.32),
    'rgba(99, 102, 241, 0.28)',
    'rgba(45, 212, 191, 0.14)'
  );
  drawRotatedCapsule(
    ctx,
    w * 0.48,
    workLowerY + 30,
    Math.min(1040, w * 0.86),
    90,
    -0.11,
    [
      [0, '#6366F1'],
      [0.5, '#38BDF8'],
      [1, '#2DD4BF'],
    ],
    0.34
  );

  // 3. Lower-Page Shapes (behind #highlights Folder Pockets & #education Cards)
  const lowerY = Math.min(h * 0.78, workLowerY + 560);
  drawRadialGlow(
    ctx,
    w * 0.3,
    lowerY,
    Math.max(280, w * 0.36),
    'rgba(56, 189, 248, 0.32)',
    'rgba(29, 99, 255, 0.14)'
  );
  drawRadialGlow(
    ctx,
    w * 0.78,
    lowerY + 280,
    Math.max(260, w * 0.34),
    'rgba(245, 158, 11, 0.24)',
    'rgba(99, 102, 241, 0.14)'
  );
  drawRotatedCapsule(
    ctx,
    w * 0.5,
    lowerY + 120,
    Math.min(1100, w * 0.88),
    98,
    0.1,
    [
      [0, '#1D63FF'],
      [0.52, '#38BDF8'],
      [1, '#F59E0B'],
    ],
    0.34
  );

  // 4. WebGL2 `u_scene` only: exact #impact & #contact Cobalt banners
  if (includeSolidBanners && bandRects.length > 0) {
    bandRects.forEach((b) => {
      if (!b || b.w <= 0 || b.h <= 0) return;
      ctx.save();
      const bg = ctx.createLinearGradient(b.x, b.y, b.x + b.w, b.y + b.h);
      bg.addColorStop(0, '#071F75');
      bg.addColorStop(0.52, '#155EEF');
      bg.addColorStop(1, '#1D63FF');
      ctx.fillStyle = bg;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(b.x, b.y, b.w, b.h, 28);
      } else {
        ctx.rect(b.x, b.y, b.w, b.h);
      }
      ctx.fill();

      drawRadialGlow(
        ctx,
        b.x + b.w * 0.2,
        b.y + b.h * 0.25,
        b.w * 0.35,
        'rgba(96, 165, 250, 0.55)',
        'rgba(56, 189, 248, 0.2)',
        'rgba(21, 94, 239, 0)'
      );
      ctx.restore();
    });
  }

  ctx.restore();
}
