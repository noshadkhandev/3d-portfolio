import { portraitMotion } from "./app/heroMotion.ts";
import * as T from "three";
import assert from "node:assert/strict";
const update = portraitMotion(),
  camera = new T.PerspectiveCamera(35.5, 1.24, 0.1, 100);
const base = new T.Group(),
  lid = new T.Group(),
  phone = new T.Group(),
  point = new T.Vector3();
base.add(lid);
lid.position.set(0, 0.08, -1.4);
let count = 0,
  minGap = Infinity,
  maxHead = 0,
  maxPhone = 0,
  maxScreen = 0;
for (const width of [360, 390, 768, 1024, 1440, 1920]) {
  const compact =
    (width <= 800 ? Math.min(width * 1.02, 640) : width * 0.55) < 500;
  for (const x of [-1, -0.5, 0, 0.5, 1])
    for (const y of [-1, 0, 1])
      for (let frame = 0; frame < 250; frame++) {
        const t = frame < 90 ? frame / 60 : frame * 0.16;
        for (let step = 0; step <= 10; step++) {
          const p = step / 10;
          base.position.set(-0.34, -0.74 + 0.065 * Math.sin(t * 1.3), 0);
          base.rotation.set(
            0.29 - y * 0.12,
            -0.44 + x * 0.21 + p * 0.66,
            0.075 + 0.025 * Math.sin(t * 0.62),
          );
          camera.position.z = 9.6 - p * 0.48;
          update(base, lid, phone, camera, t, x, y, p, 1 / 60, compact);
          camera.updateMatrixWorld();
          base.updateMatrixWorld();
          phone.updateMatrixWorld();
          let right = -Infinity,
            left = Infinity;
          for (const a of [-1, 1])
            for (const b of [-1, 1]) {
              point
                .set(
                  ((515 + a * 128) / 1280 - 0.5) * 4.36,
                  1.46 + (0.5 - (540 + b * 160 - 260) / 793) * 2.7,
                  0.063,
                )
                .applyMatrix4(lid.matrixWorld)
                .project(camera);
              right = Math.max(right, point.x);
              maxHead = Math.max(maxHead, Math.abs(point.x), Math.abs(point.y));
              point
                .set(a * 2.18, 1.46 + b * 1.35, 0.063)
                .applyMatrix4(lid.matrixWorld)
                .project(camera);
              maxScreen = Math.max(
                maxScreen,
                Math.abs(point.x),
                Math.abs(point.y),
              );
              for (const c of [-1, 1]) {
                point
                  .set(a * 0.55, b * 1.075, c * 0.105)
                  .applyMatrix4(phone.matrixWorld)
                  .project(camera);
                left = Math.min(left, point.x);
                maxPhone = Math.max(
                  maxPhone,
                  Math.abs(point.x),
                  Math.abs(point.y),
                );
              }
            }
          minGap = Math.min(minGap, left - right);
          count++;
        }
      }
}
console.log({ count, minGap, maxHead, maxPhone, maxScreen });
assert(minGap > 0 && maxHead < 1 && maxPhone < 1 && maxScreen < 1);
