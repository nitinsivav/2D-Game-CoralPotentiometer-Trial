export function calibration(actualPosition, target, tolerance = 0.05) {
  const aligned = Math.abs(actualPosition - target) <= tolerance;
  return { left: aligned, right: aligned, aligned };
}
