import assert from "node:assert/strict";
import { levels } from "../js/levels.js";
import { clamp, voltages } from "../js/potentiometer.js";
import { calibration } from "../js/motors.js";
import { moveBarriers, wiperBlocked } from "../js/hazards.js";

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log(`ok - ${name}`);
}
test("voltage divider conserves supply", () => {
  const value = voltages(12, 0.6);
  assert.equal(value.left + value.right, 12);
});
test("wiper clamps at both endpoints", () => {
  assert.equal(clamp(-2), 0);
  assert.equal(clamp(2), 1);
});
test("both motors calibrate at target tolerance", () => {
  assert(calibration(0.6, 0.6).left);
  assert(!calibration(0.2, 0.6).aligned);
});
test("level one is barrier-free and level two has moving barriers", () => {
  assert.equal(levels[0].barriers.length, 0);
  const barriers = levels[1].barriers.map((b) => ({ ...b }));
  const before = barriers[0].x;
  moveBarriers(barriers, 1);
  assert.notEqual(barriers[0].x, before);
});
test("barrier interrupts the potentiometer track", () => {
  assert(wiperBlocked(0.233, [{ x: 320 }]));
});
console.log(`${passed} production gameplay tests passed`);
