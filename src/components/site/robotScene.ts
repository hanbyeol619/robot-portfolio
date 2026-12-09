import * as THREE from "three";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

// OMX-F: omx_f.urdf의 관절 원점 그대로. 스크롤 진행도(0~1)에 따라 공을 집어 컵에 던진다.
type Pose = [number, number, number, number, number]; // j1..j4, grip(0 열림 ~ 1 닫힘)

let K: { p: number; q: Pose }[] = [
  { p: 0.0, q: [0.0, -0.35, 0.25, 0.55, 0] },
  { p: 0.16, q: [0.55, 0.25, 0.15, 1.05, 0] },
  { p: 0.28, q: [0.55, 0.62, 0.22, 0.95, 0] },
  { p: 0.36, q: [0.55, 0.62, 0.22, 0.95, 1] },
  { p: 0.54, q: [-0.2, -0.7, -0.15, -0.55, 1] },
  { p: 0.64, q: [-0.55, 0.15, -0.25, -0.15, 1] },
  { p: 0.67, q: [-0.6, 0.25, -0.25, -0.1, 0] },
  { p: 1.0, q: [-0.6, -0.25, 0.2, 0.45, 0] },
];
const GRASP = 0.36;
const RELEASE = 0.655;
const LAND = 0.84;
const BALL_R = 0.014; // 지름 28mm 스펀지 공
const GRIP_OPEN = 0.62;
const GRIP_CLOSED = 0.1; // 측정: 이 각도에서 양쪽 손가락-공 중심 거리 14.0mm = 공 반지름 (딱 닿음)

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function poseAt(p: number): Pose {
  let a = K[0];
  let b = K[K.length - 1];
  for (let i = 0; i < K.length - 1; i++) {
    if (p >= K[i].p && p <= K[i + 1].p) { a = K[i]; b = K[i + 1]; break; }
  }
  const t = ease(Math.min(1, Math.max(0, (p - a.p) / (b.p - a.p || 1))));
  return a.q.map((v, i) => v + (b.q[i] - v) * t) as Pose;
}

export const PHASES: [number, string][] = [
  [0.02, "Idle — scroll to run the episode"],
  [0.28, "Approach"],
  [0.4, "Grasp"],
  [0.56, "Wind-up"],
  [0.7, "Release"],
  [0.86, "Ball in flight"],
  [1.01, "Success — ball in cup"],
];

export type RobotScene = {
  render: (progress: number, mouseX: number, mouseY: number) => Pose;
  resize: () => void;
  dispose: () => void;
};

export function createRobotScene(canvas: HTMLCanvasElement): RobotScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 20);
  const camBase = new THREE.Vector3(1.02, 0.56, 1.16);
  const lookAt = new THREE.Vector3(0.0, 0.15, 0.2);

  const key = new THREE.DirectionalLight(0xfff1e8, 2.4);
  key.position.set(0.6, 1.4, 0.8);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2 });
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xff4d1c, 3.2); // Stokt 주황 역광
  rim.position.set(-0.6, 0.4, -1);
  scene.add(rim);
  const fill = new THREE.PointLight(0xff6a33, 1.2, 3);
  fill.position.set(0.4, 0.1, 0.5);
  scene.add(fill);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ opacity: 0.5 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // URDF는 Z-up → three는 Y-up
  const robot = new THREE.Group();
  robot.rotation.x = -Math.PI / 2;
  scene.add(robot);

  const matBody = new THREE.MeshPhysicalMaterial({ color: 0x222222, roughness: 0.32, metalness: 0.55, clearcoat: 0.5, clearcoatRoughness: 0.35 });
  const matFrame = new THREE.MeshPhysicalMaterial({ color: 0x9c9890, roughness: 0.28, metalness: 0.85 });

  const node = (parent: THREE.Object3D, xyz: [number, number, number]) => {
    const g = new THREE.Group();
    g.position.set(...xyz);
    parent.add(g);
    return g;
  };
  const link0 = node(robot, [0, 0, 0]);
  const j1 = node(link0, [-0.01125, 0, 0.034]);
  const j2 = node(j1, [0, 0, 0.0635]);
  const j3 = node(j2, [0.0415, 0, 0.11315]);
  const j4 = node(j3, [0.162, 0, 0]);
  const j5 = node(j4, [0.0287, 0, 0]);
  const g1 = node(j5, [0.0295, 0.0075, 0]);
  const g2 = node(j5, [0.0295, -0.0108, 0]);
  // 손가락 사이 실제로 공을 쥐는 지점 (손가락 축 29.5mm + 안쪽 오목한 곳 ~41mm, URDF y 중심 -1.6mm)
  const grasp = node(j5, [0.0705, -0.0016, 0]);

  const parts: [THREE.Object3D, string, THREE.Material][] = [
    [link0, "follower_01_base", matBody],
    [j1, "follower_02_base_tilt_Revised", matBody],
    [j2, "follower_03_middle_verticle", matFrame],
    [j3, "follower_04_middle_horizontal", matBody],
    [j4, "follower_05_tip", matFrame],
    [j5, "follower_06_pan_Revised", matBody],
    [g1, "follower_07_gripper_motorized", matBody],
    [g2, "follower_08_gripper_gear", matBody],
  ];
  const loader = new STLLoader();
  const fingers: THREE.Mesh[] = [];
  let loadedCount = 0;
  let onAllLoaded = () => {};
  const geos: THREE.BufferGeometry[] = [];
  for (const [parent, name, mat] of parts) {
    loader.load(`/meshes/${name}.stl`, (geo) => {
      geo.computeVertexNormals();
      geos.push(geo);
      const m = new THREE.Mesh(geo, mat);
      m.scale.setScalar(0.001);
      m.castShadow = true;
      m.receiveShadow = true;
      parent.add(m);
      if (parent === g1 || parent === g2) fingers.push(m);
      if (++loadedCount === parts.length) onAllLoaded();
    });
  }

  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(BALL_R, 48, 32),
    new THREE.MeshPhysicalMaterial({ color: 0xff4d1c, roughness: 0.3, clearcoat: 0.7, emissive: 0x3a0a00 }),
  );
  ball.castShadow = true;
  scene.add(ball);

  const profile = [[0, 0], [0.036, 0], [0.04, 0.003], [0.046, 0.07], [0.043, 0.07], [0.037, 0.004], [0, 0.004]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  const cup = new THREE.Mesh(
    new THREE.LatheGeometry(profile, 64),
    new THREE.MeshPhysicalMaterial({ color: 0xece6dc, roughness: 0.25, clearcoat: 0.9, side: THREE.DoubleSide }),
  );
  cup.castShadow = true;
  cup.receiveShadow = true;
  scene.add(cup);

  const apply = (q: Pose) => {
    j1.rotation.set(0, 0, q[0]);
    j2.rotation.set(0, q[1], 0);
    j3.rotation.set(0, q[2], 0);
    j4.rotation.set(0, q[3], 0);
    const g = GRIP_OPEN + (GRIP_CLOSED - GRIP_OPEN) * q[4];
    g1.rotation.set(0, 0, g);
    g2.rotation.set(0, 0, -g);
  };
  const graspAt = (q: Pose) => {
    apply(q);
    robot.updateMatrixWorld(true);
    return grasp.getWorldPosition(new THREE.Vector3());
  };

  // ── IK: j1을 고정하고 j2~j4를 조정해 '집기 지점'을 target에, 그리퍼를 수직 아래로 ──
  const down = new THREE.Vector3(0, -1, 0);
  const wrist = new THREE.Vector3();
  const pg = new THREE.Vector3();
  const cost = (q: Pose, target: THREE.Vector3) => {
    apply(q);
    robot.updateMatrixWorld(true);
    grasp.getWorldPosition(pg);
    j5.getWorldPosition(wrist);
    const dir = pg.clone().sub(wrist).normalize();
    return pg.distanceToSquared(target) + 0.0004 * dir.distanceToSquared(down);
  };
  const solve = (j1a: number, target: THREE.Vector3, seed: Pose, grip: number): Pose => {
    const q: Pose = [j1a, seed[1], seed[2], seed[3], grip];
    let best = cost(q, target);
    let step = 0.2;
    for (let it = 0; it < 600 && step > 1e-5; it++) {
      let improved = false;
      for (const i of [1, 2, 3]) {
        for (const d of [step, -step]) {
          const t = [...q] as Pose;
          t[i] += d;
          const c = cost(t, target);
          if (c < best) { best = c; q[i] = t[i]; improved = true; }
        }
      }
      if (!improved) step *= 0.6;
    }
    return q;
  };

  // 공 위치: 바닥 위, j1 = 0.55 rad 방향으로 기둥에서 20cm
  const J1_PICK = -0.5; // 공은 컵 반대편
  const R = 0.2;
  const baseX = -0.01125;
  const ballRest = new THREE.Vector3(baseX + R * Math.cos(J1_PICK), BALL_R, -(R * Math.sin(J1_PICK)));
  const above = ballRest.clone().add(new THREE.Vector3(0, 0.07, 0));
  const seed: Pose = [J1_PICK, 0.6, 0.2, 0.9, 0];
  const qAbove = solve(J1_PICK, above, seed, 0);
  const qAt = solve(J1_PICK, ballRest, qAbove, 0);
  const qGrip: Pose = [...qAt.slice(0, 4), 1] as Pose;
  const qLift = solve(J1_PICK, above, qAt, 1);
  qLift[4] = 1;
  // 컵: 기둥에서 약 35cm. 던지는 동안 j1을 컵 방향으로 돌린다
  cup.position.set(0.41, 0, 0.0);
  const J1_CUP = Math.atan2(-cup.position.z, cup.position.x - baseX); // URDF y = -world z
  const qWind: Pose = [J1_CUP, -0.55, -0.05, -1.25, 1];   // 팔을 뒤로, 손목을 젖힘 (그리퍼 위·뒤)
  const qRelease: Pose = [J1_CUP, -0.3, -0.2, -0.15, 1];   // j2+j3+j4 = -0.6 → 그리퍼가 컵 쪽 35° 위를 향함
  const qOpen: Pose = [J1_CUP, -0.22, -0.18, -0.08, 0];    // 놓는 순간 손가락 열림
  const qFollow: Pose = [J1_CUP, -0.3, -0.1, 0.1, 0];    // 팔로스루
  K = [
    { p: 0.0, q: [0.0, -0.35, 0.25, 0.55, 0] },
    { p: 0.16, q: qAbove },
    { p: 0.27, q: qAt },
    { p: GRASP, q: qGrip },
    { p: 0.42, q: qLift },
    { p: 0.55, q: qWind },
    { p: 0.64, q: qRelease },
    { p: 0.67, q: qOpen },
    { p: 0.8, q: qFollow },
    { p: 1.0, q: [J1_CUP, -0.25, 0.05, 0.45, 0] },
  ];
  if (typeof window !== "undefined" && new URLSearchParams(window.location.search).has("ik")) {
    console.log("IK err(mm)", graspAt(qAt).distanceTo(ballRest) * 1000, "above", graspAt(qAbove).distanceTo(above) * 1000, qAt);
  }
  const fingerReport = (q: Pose, label: string) => {
    const c = graspAt(q);
    const v = new THREE.Vector3();
    const out: string[] = [];
    for (const m of fingers) {
      const pos = m.geometry.getAttribute("position");
      let min = Infinity, inside = 0;
      let minLocal = new THREE.Vector3();
      for (let i = 0; i < pos.count; i += 3) {
        v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
        const d = v.distanceTo(c);
        if (d < min) { min = d; minLocal = v.clone(); }
        if (d < BALL_R) inside++;
      }
      const loc = j5.worldToLocal(minLocal.clone());
      out.push(`${m.parent === g1 ? "g1" : "g2"} min=${(min * 1000).toFixed(1)}mm inside=${inside} nearest(link5 mm)=${(loc.x * 1000).toFixed(1)},${(loc.y * 1000).toFixed(1)},${(loc.z * 1000).toFixed(1)}`);
    }
    console.log(`IK ${label}: ` + out.join(" | "));
  };
  if (typeof window !== "undefined" && new URLSearchParams(window.location.search).has("ik")) {
    onAllLoaded = () => {
      robot.updateMatrixWorld(true);
      fingerReport(qAt, "open@ball");
      fingerReport(qGrip, "closed@ball");
      (window as unknown as { fingerReport: unknown }).fingerReport = (g: number, gx: number) => {
        grasp.position.x = gx;
        const q: Pose = [...qAt.slice(0, 4), 0] as Pose;
        apply(q);
        g1.rotation.set(0, 0, g); g2.rotation.set(0, 0, -g);
        robot.updateMatrixWorld(true);
        const c = grasp.getWorldPosition(new THREE.Vector3());
        const v = new THREE.Vector3();
        return fingers.map((m) => {
          const pos = m.geometry.getAttribute("position");
          let min = Infinity, inside = 0;
          for (let i = 0; i < pos.count; i += 3) { v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld); const d = v.distanceTo(c); if (d < min) min = d; if (d < BALL_R) inside++; }
          return [Math.round(min * 10000) / 10, inside];
        });
      };
    };
  }
  const releasePos = graspAt(poseAt(RELEASE));
  // 놓는 순간 그리퍼가 가리키는 방향 → 공의 첫 비행 방향
  const releaseDir = (() => { graspAt(poseAt(RELEASE)); const w = j5.getWorldPosition(new THREE.Vector3()); return releasePos.clone().sub(w).normalize(); })();
  const cupIn = cup.position.clone().setY(0.004 + BALL_R);
  const flightCtrl = releasePos.clone().addScaledVector(releaseDir, releasePos.distanceTo(cupIn) * 0.55);
  if (typeof window !== "undefined" && new URLSearchParams(window.location.search).has("ik")) {
    const toCup = cupIn.clone().sub(releasePos).setY(0).normalize();
    const flat = releaseDir.clone().setY(0).normalize();
    console.log(`IK release: 놓는 점-컵 수평거리 ${(Math.hypot(cupIn.x - releasePos.x, cupIn.z - releasePos.z) * 1000).toFixed(0)}mm, 높이 ${(releasePos.y * 1000).toFixed(0)}mm, 그리퍼-컵 수평각 ${(Math.acos(Math.min(1, flat.dot(toCup))) * 180 / Math.PI).toFixed(1)}°, 상향각 ${(Math.asin(releaseDir.y) * 180 / Math.PI).toFixed(1)}°`);
  }
  const tmp = new THREE.Vector3();
  // 확인용: ?cam=front / ?cam=side 로 공 근처 클로즈업
  const camParam = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("cam") : null;
  const closeCam = camParam === "front" ? new THREE.Vector3(0.12, 0.06, 0.1) : camParam === "side" ? new THREE.Vector3(-0.05, 0.05, -0.14) : null;

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();

  const render = (p: number, mx: number, my: number): Pose => {
    if (canvas.width !== Math.floor(canvas.clientWidth * renderer.getPixelRatio())) resize();
    const q = poseAt(p);
    apply(q);
    if (p < GRASP) ball.position.copy(ballRest);
    else if (p < RELEASE) { robot.updateMatrixWorld(true); grasp.getWorldPosition(ball.position); }
    else {
      const s = Math.min(1, (p - RELEASE) / (LAND - RELEASE));
      // 2차 베지어: 출발 접선 = 그리퍼가 가리키는 방향 → 공이 그리퍼 방향으로 날아가 컵으로 떨어짐
      const u = 1 - s;
      ball.position.set(0, 0, 0)
        .addScaledVector(releasePos, u * u)
        .addScaledVector(flightCtrl, 2 * u * s)
        .addScaledVector(cupIn, s * s);
    }
    if (closeCam) {
      camera.position.copy(ballRest).add(closeCam);
      camera.lookAt(ballRest.x, ballRest.y + 0.02, ballRest.z);
    } else {
      camera.position.copy(camBase).add(tmp.set(mx * 0.08, -my * 0.05, 0));
      camera.lookAt(lookAt);
    }
    renderer.render(scene, camera);
    return q;
  };

  const dispose = () => {
    geos.forEach((g) => g.dispose());
    renderer.dispose();
    pmrem.dispose();
  };

  return { render, resize, dispose };
}
