# Coral Potentiometer

Coral Potentiometer is a vanilla Canvas arcade game about calibrating a two-node voltage divider in a bioluminescent reef.

## Run locally

Serve this folder through a static HTTP server:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000`.

## Controls and rules

Use A/D or the left/right arrow keys, or drag the amber wiper with mouse/touch. The left and right motor voltages always sum to the 12V supply. Hold the displayed target split until calibration completes. P or Escape pauses/resumes; R or Restart resets the current level; Sound toggles the optional feedback state.

Reef Calibration is an introductory level with no barriers. Calcifying Tide adds two moving barriers and a predictable five-second Ebb/Flood reversal cycle; the HUD displays the current tide and time until reversal. Both levels are winnable by holding their visible target position.

## Tests

```sh
node tests/tests.mjs
for f in js/*.js; do node --check "$f"; done
```

The production-module tests verify voltage conservation, endpoint clamping, motor calibration, barrier movement and barrier interruption. Browser automation was not available for this run, so manual pointer/touch playthrough remains a recommended final check.
