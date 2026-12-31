import * as T from "three";

// Project the whole head (including hair and a safety margin) and all eight
// corners of the phone. The camera looks straight down -Z throughout the hero.
export function portraitMotion() {
  const point = new T.Vector3();
  const matrix = new T.Matrix4();
  const corners = [-1, 1];
  // Exact critically damped spring, stable even after a background tab resumes.
  function spring(value: number) {
    let speed = 0;
    return (target: number, dt: number) => {
      const offset = value - target,
        drift = speed + 12 * offset,
        decay = Math.exp(-12 * dt);
      speed = (speed - 12 * drift * dt) * decay;
      return (value = target + (offset + drift * dt) * decay);
    };
  }
  const yaw = spring(-0.32),
    pitch = spring(0.05);
  return (
    base: T.Group,
    lid: T.Group,
    phone: T.Group,
    camera: T.Camera,
    t: number,
    u: number,
    v: number,
    progress: number,
    dt: number,
    compact: boolean,
  ) => {
    const p = T.MathUtils.clamp(progress, 0, 1);
    lid.rotation.x = 0.19 - 0.64 * Math.pow(1 - Math.min(1, t / 1.45), 4);
    phone.rotation.set(
      pitch(0.05 + v * 0.12, dt),
      yaw(-0.32 + u * 0.34, dt),
      -0.15 + 0.035 * Math.sin(t),
    );
    phone.position.set(
      1.75 - p * 0.38,
      -0.58 + 0.12 * Math.cos(t * 1.25),
      2.34 + p * 0.32,
    );
    base.position.z = -p * 0.85;
    const z = camera.position.z + (compact ? 0.32 : 0);
    camera.position.z = z;
    base.updateMatrix();
    lid.updateMatrix();
    phone.updateMatrix();
    matrix.multiplyMatrices(base.matrix, lid.matrix);
    let right = -Infinity;
    for (const x of [380, 658])
      for (const y of [375, 706]) {
        point
          .set(
            (x / 1280 - 0.5) * 4.36,
            1.46 + (0.5 - (y - 260) / 793) * 2.7,
            0.063,
          )
          .applyMatrix4(matrix);
        right = Math.max(right, point.x / (z - point.z));
      }
    let shift = 0;
    for (const a of corners)
      for (const b of corners)
        for (const c of corners) {
          point.set(0.56 * a, 1.075 * b, 0.106 * c).applyMatrix4(phone.matrix);
          shift = Math.max(shift, (right + 0.014) * (z - point.z) - point.x);
        }
    phone.position.x += shift;
  };
}
