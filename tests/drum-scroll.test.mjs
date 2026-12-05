import test from "node:test";
import assert from "node:assert/strict";
import { projectIndexAtScroll } from "../src/components/ui/drum-scroll.ts";

test("four-project runway follows scroll in either direction and clamps at the edges", () => {
  assert.deepEqual([-10, 0, 100, 200, 300, 400].map(distance => projectIndexAtScroll(distance, 300, 4)), [0, 0, 1, 2, 3, 3]);
  assert.equal(projectIndexAtScroll(200, 300, 4), 2);
  assert.equal(projectIndexAtScroll(100, 300, 4), 1);
  assert.equal(projectIndexAtScroll(5, 0, 4), 0);
  assert.equal(projectIndexAtScroll(5, 100, 1), 0);
});
