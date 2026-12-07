import { clampTaskPanelWidth, maxTaskPanelWidth } from '../taskPanelWidth';

function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`[FAIL] ${message}`);
    throw new Error(message);
  }
  console.log(`[PASS] ${message}`);
}

console.log('--- Verifying task panel width clamp ---');
assert(clampTaskPanelWidth(100, 1200) === 260, 'clamps up to the 260px minimum');
assert(clampTaskPanelWidth(5000, 1200) === 720, 'caps at 60% of a wide container');
assert(maxTaskPanelWidth(700, 12) === 368, 'keeps 320px for the editor on narrow containers');
assert(clampTaskPanelWidth(400, 1200) === 400, 'leaves in-range widths unchanged');
assert(clampTaskPanelWidth(400, 500) === 260, 'minimum wins when the container is too small for both');
