export function smoothClosed(ctx, P) {
  const n = P.length;
  ctx.moveTo((P[n - 1].x + P[0].x) / 2, (P[n - 1].y + P[0].y) / 2);
  for (let i = 0; i < n; i++) {
    const p = P[i], q = P[(i + 1) % n];
    ctx.quadraticCurveTo(p.x, p.y, (p.x + q.x) / 2, (p.y + q.y) / 2);
  }
  ctx.closePath();
}
