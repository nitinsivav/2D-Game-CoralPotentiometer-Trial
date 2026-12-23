export function moveBarriers(barriers, delta) {
  barriers.forEach((b) => {
    b.x += b.dx * delta;
    if (b.x < 240 || b.x > 680) b.dx *= -1;
  });
  return barriers;
}
export function wiperBlocked(position, barriers) {
  return barriers.some((b) => Math.abs(180 + 600 * position - b.x) < 25);
}
