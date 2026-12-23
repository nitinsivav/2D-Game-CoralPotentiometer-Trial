import { levels } from "./levels.js";
import { clamp, voltages } from "./potentiometer.js";
import { bind } from "./input.js";
import { calibration } from "./motors.js";
import { moveBarriers } from "./hazards.js";

const canvas = document.querySelector("#game");
const context = canvas.getContext("2d");
const ui = {
  level: document.querySelector("#level"),
  left: document.querySelector("#left"),
  right: document.querySelector("#right"),
  target: document.querySelector("#target"),
  progress: document.querySelector("#progress"),
  tide: document.querySelector("#tide"),
  status: document.querySelector("#status"),
  overlay: document.querySelector("#overlay"),
  start: document.querySelector("#start"),
  pause: document.querySelector("#pause"),
  restart: document.querySelector("#restart"),
  sound: document.querySelector("#sound"),
};
canvas.width = 960;
canvas.height = 540;
let game;
let last = null;
function load(index, playing = false) {
  const level = levels[index];
  game = {
    state: playing ? "playing" : "menu",
    index,
    p: 0.5,
    hold: 0,
    time: 0,
    barriers: level.barriers.map((b) => ({ ...b })),
    sound: false,
  };
  last = null;
  ui.overlay.hidden = playing;
  ui.pause.textContent = "Pause";
  ui.status.textContent = playing
    ? "Calibration started."
    : "Press Start to begin.";
  update();
}
function result(won, text) {
  if (game.state !== "playing") return;
  game.state = won ? (game.index ? "gameWon" : "levelComplete") : "gameOver";
  const action = won ? (game.index ? "Play Again" : "Next Level") : "Retry";
  ui.overlay.innerHTML = `<h2>${won ? (game.index ? "Reef restored!" : "Calibration complete!") : "Calibration disrupted"}</h2><p>${text}</p><button id="result">${action}</button>`;
  ui.overlay.hidden = false;
  const button = document.querySelector("#result");
  button.onclick = () => {
    if (won && game.index === 0) load(1, true);
    else if (won) load(0, false);
    else load(game.index, true);
  };
}
function targetOK() {
  return calibration(game.p, levels[game.index].target).aligned;
}
function update() {
  const level = levels[game.index],
    v = voltages(level.supply, game.p),
    tide = level.tide
      ? `${Math.floor(game.time / 5) % 2 ? "Flood ←" : "Ebb →"} · ${5 - Math.floor(game.time % 5)}s`
      : "Still water";
  ui.level.textContent = level.name;
  ui.left.textContent = `${v.left.toFixed(1)}V`;
  ui.right.textContent = `${v.right.toFixed(1)}V`;
  ui.target.textContent = `${(12 * level.target).toFixed(1)}V / ${(12 * (1 - level.target)).toFixed(1)}V`;
  ui.progress.textContent = `${Math.round(Math.min(1, game.hold / level.hold) * 100)}%`;
  ui.tide.textContent = tide;
  ui.status.textContent = targetOK()
    ? "Both motors aligned — hold steady."
    : "Match the target voltage split.";
}
function step(delta) {
  const level = levels[game.index];
  game.time += delta;
  if (level.tide) {
    const direction = Math.floor(game.time / 5) % 2 ? -0.012 : 0.012;
    game.p = clamp(game.p + direction * delta);
    moveBarriers(game.barriers, delta);
    const blocked = game.barriers.some(
      (b) => Math.abs(180 + 600 * game.p - b.x) < 25,
    );
    if (blocked) {
      game.hold = 0;
      ui.status.textContent = "A calcifying barrier interrupts calibration.";
    }
  }
  game.hold = targetOK() ? game.hold + delta : 0;
  if (game.hold >= level.hold)
    result(true, "Both motors are receiving the target voltage.");
}
function draw() {
  const level = levels[game.index],
    v = voltages(level.supply, game.p);
  context.fillStyle = "#06243a";
  context.fillRect(0, 0, 960, 540);
  for (let x = 0; x < 960; x += 120) {
    context.fillStyle = "#0c5670";
    context.beginPath();
    context.arc(x, 90 + (x % 4) * 45, 70, 0, Math.PI * 2);
    context.fill();
  }
  context.strokeStyle = "#70f0e8";
  context.lineWidth = 12;
  context.beginPath();
  context.moveTo(180, 410);
  context.lineTo(780, 410);
  context.stroke();
  game.barriers.forEach((b) => {
    context.fillStyle = "#ff8e7e";
    context.fillRect(b.x, b.y, b.w, b.h);
  });
  context.fillStyle = "#ffd27c";
  context.beginPath();
  context.arc(180 + 600 * game.p, 410, 18, 0, Math.PI * 2);
  context.fill();
  [
    [140, "LEFT", v.left],
    [820, "RIGHT", v.right],
  ].forEach(([x, name, value]) => {
    context.fillStyle = targetOK() ? "#98e6c2" : "#ff8e7e";
    context.beginPath();
    context.arc(x, 250, 44, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#06243a";
    context.font = "700 13px system-ui";
    context.textAlign = "center";
    context.fillText(`${name} ${value.toFixed(1)}V`, x, 255);
  });
}
function frame(now) {
  const delta = Math.min(
    0.1,
    Math.max(0, last === null ? 0 : (now - last) / 1000),
  );
  last = now;
  if (game.state === "playing") step(delta);
  update();
  draw();
  requestAnimationFrame(frame);
}
function setWiper(value, relative = false) {
  if (game.state === "playing")
    game.p = clamp(relative ? game.p + value : value);
}
bind(canvas, setWiper);
ui.start.onclick = () => {
  if (game.state === "menu") {
    game.state = "playing";
    ui.overlay.hidden = true;
    last = null;
    ui.status.textContent = "Calibration started.";
  }
};
ui.pause.onclick = () => {
  if (game.state === "playing" || game.state === "paused") {
    game.state = game.state === "playing" ? "paused" : "playing";
    ui.pause.textContent = game.state === "paused" ? "Resume" : "Pause";
    last = null;
    ui.status.textContent =
      game.state === "paused" ? "Calibration paused." : "Calibration resumed.";
  }
};
ui.restart.onclick = () => load(game.index, true);
ui.sound.onclick = () => {
  game.sound = !game.sound;
  ui.sound.textContent = game.sound ? "Sound on" : "Sound off";
  ui.sound.setAttribute("aria-pressed", game.sound);
};
addEventListener("keydown", (e) => {
  if (e.target.matches("button")) return;
  if (
    [
      "ArrowLeft",
      "ArrowRight",
      "a",
      "d",
      "A",
      "D",
      "p",
      "P",
      "r",
      "R",
      "Escape",
    ].includes(e.key)
  )
    e.preventDefault();
  if (e.key.toLowerCase() === "p" || e.key === "Escape") ui.pause.click();
  if (e.key.toLowerCase() === "r") load(game.index, true);
});
addEventListener("blur", () => {
  last = null;
});
load(0);
requestAnimationFrame(frame);
