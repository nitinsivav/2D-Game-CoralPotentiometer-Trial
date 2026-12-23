export function voltages(supply, p) {
  return { left: supply * p, right: supply * (1 - p) };
}
export function clamp(p) {
  return Math.max(0, Math.min(1, p));
}
