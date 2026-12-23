export function bind(canvas, set) {
  let drag = false;
  const point = (e) => {
    const r = canvas.getBoundingClientRect();
    set((e.clientX - r.left) / r.width);
  };
  canvas.addEventListener("pointerdown", (e) => {
    drag = true;
    canvas.setPointerCapture(e.pointerId);
    point(e);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (drag) point(e);
  });
  canvas.addEventListener("pointerup", () => (drag = false));
  addEventListener("keydown", (e) => {
    if (["ArrowLeft", "ArrowRight", "a", "d", "A", "D"].includes(e.key))
      e.preventDefault();
    if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") set(-0.025, true);
    if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") set(0.025, true);
  });
}
