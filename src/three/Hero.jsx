import { Suspense, forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { RoundedBox, Environment, Lightformer, ContactShadows, MeshReflectorMaterial, Grid, PerspectiveCamera } from '@react-three/drei'
import { EffectComposer, Bloom, N8AO, Vignette, SMAA, Noise } from '@react-three/postprocessing'
import { sampleAt, smooth, clamp01 } from './kin'

/* 어두운 스튜디오 속 산업용 로봇팔. 금속 블록을 집어 옮기는 작업을 반복하고,
   스크롤하면 카메라가 돌아가며 마우스를 따라 살짝 움직여요. */

const BG = '#0c0d0e'
const ACCENT = '#ff6b2c'
const D = { H0: 0.92, L1: 1.42, L2: 1.26, L3: 0.5 }

const M = {
  paint: new THREE.MeshPhysicalMaterial({ color: '#d7d8d6', roughness: 0.42, metalness: 0.05, clearcoat: 0.35, clearcoatRoughness: 0.4 }),
  graphite: new THREE.MeshStandardMaterial({ color: '#1c1f23', roughness: 0.34, metalness: 0.7 }),
  dark: new THREE.MeshStandardMaterial({ color: '#121417', roughness: 0.55, metalness: 0.4 }),
  steel: new THREE.MeshStandardMaterial({ color: '#b7bcc2', roughness: 0.2, metalness: 1 }),
  rubber: new THREE.MeshStandardMaterial({ color: '#0e0f11', roughness: 0.9 }),
  accent: new THREE.MeshStandardMaterial({ color: ACCENT, roughness: 0.4, metalness: 0.2 }),
  led: new THREE.MeshStandardMaterial({ color: ACCENT, emissive: ACCENT, emissiveIntensity: 3, toneMapped: false }),
  ledCool: new THREE.MeshStandardMaterial({ color: '#cfe3ff', emissive: '#cfe3ff', emissiveIntensity: 1.6, toneMapped: false }),
  block: new THREE.MeshStandardMaterial({ color: '#8d939a', roughness: 0.28, metalness: 1 }),
  pad: new THREE.MeshStandardMaterial({ color: '#16181b', roughness: 0.6, metalness: 0.5 }),
}

/* 역기구학: 그리퍼가 아래를 향한 채 (yaw, 반지름 r, 높이 y)에 닿는 자세 */
function ik(yaw, r, y, g) {
  const dx = r, dy = y + D.L3 - D.H0
  const dist = Math.min(D.L1 + D.L2 - 1e-3, Math.hypot(dx, dy))
  const el = Math.acos(THREE.MathUtils.clamp((dist * dist - D.L1 * D.L1 - D.L2 * D.L2) / (2 * D.L1 * D.L2), -1, 1))
  const sh = Math.atan2(dx, dy) - Math.atan2(D.L2 * Math.sin(el), D.L1 + D.L2 * Math.cos(el))
  return { yaw, sh, el, wr: Math.PI - sh - el, g }
}

const PAD_R = 1.95, PAD_H = 0.22, BLOCK = 0.26
const A = 0.95, B = -0.75 // 두 작업대의 방향
const GRAB_Y = PAD_H + BLOCK * 0.55
const HOVER_Y = PAD_H + 0.75
const HOME = { yaw: 0.1, sh: 0.15, el: 1.05, wr: 1.25, g: 0 }

// 한 사이클(14초): A에서 집어 B에 놓기. 다음 사이클은 반대로.
function cycleKeys(from, to) {
  const k = (t, p) => ({ t, ...p })
  return [
    k(0, HOME),
    k(1.8, ik(from, PAD_R, HOVER_Y, 0)),
    k(2.9, ik(from, PAD_R, GRAB_Y, 0)),
    k(3.5, ik(from, PAD_R, GRAB_Y, 1)),
    k(4.6, ik(from, PAD_R, HOVER_Y, 1)),
    k(6.8, ik(to, PAD_R, HOVER_Y, 1)),
    k(7.9, ik(to, PAD_R, GRAB_Y, 1)),
    k(8.5, ik(to, PAD_R, GRAB_Y, 0)),
    k(9.6, ik(to, PAD_R, HOVER_Y, 0)),
    k(12, HOME),
    k(14, HOME),
  ]
}
const CYCLES = [cycleKeys(A, B), cycleKeys(B, A)]
const HOLD_DY = GRAB_Y - (PAD_H + BLOCK / 2)
const GRAB_T = 3.5, RELEASE_T = 8.5, PERIOD = 14

/* ───────── 로봇팔 ───────── */
function Joint({ r, len, ring }) {
  return (
    <group rotation-x={Math.PI / 2}>
      <mesh material={M.graphite}>
        <cylinderGeometry args={[r, r, len, 48]} />
      </mesh>
      {[1, -1].map((s) => (
        <mesh key={s} material={M.steel} position-y={(s * len) / 2}>
          <cylinderGeometry args={[r * 0.66, r * 0.7, 0.03, 40]} />
        </mesh>
      ))}
      {ring && (
        <mesh material={ring} position-y={len / 2 + 0.018} rotation-x={Math.PI / 2}>
          <torusGeometry args={[r * 0.8, 0.008, 8, 48]} />
        </mesh>
      )}
    </group>
  )
}

function Bolts({ r, y, n = 12, size = 0.025 }) {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2
    return (
      <mesh key={i} material={M.steel} position={[Math.cos(a) * r, y, Math.sin(a) * r]}>
        <cylinderGeometry args={[size, size, 0.02, 8]} />
      </mesh>
    )
  })
}

const Arm = forwardRef(function Arm(_, ref) {
  const yaw = useRef(), sh = useRef(), el = useRef(), wr = useRef(), fl = useRef(), fr = useRef(), tip = useRef()
  useImperativeHandle(ref, () => ({
    apply(p) {
      yaw.current.rotation.y = p.yaw
      sh.current.rotation.z = -p.sh
      el.current.rotation.z = -p.el
      wr.current.rotation.z = -p.wr
      const x = 0.16 - 0.052 * p.g
      fl.current.position.x = -x
      fr.current.position.x = x
    },
    tip: () => tip.current,
  }))

  const cable = useMemo(() => {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.17, 0.08, -0.2), new THREE.Vector3(-0.24, D.L1 * 0.35, -0.2),
      new THREE.Vector3(-0.22, D.L1 * 0.72, -0.2), new THREE.Vector3(-0.12, D.L1 - 0.08, -0.2),
    ])
    return new THREE.TubeGeometry(c, 48, 0.022, 10, false)
  }, [])

  return (
    <group>
      {/* 바닥 고정판 */}
      <mesh material={M.dark} position-y={0.04}>
        <cylinderGeometry args={[0.62, 0.66, 0.08, 64]} />
      </mesh>
      <Bolts r={0.55} y={0.085} />
      <mesh material={M.graphite} position-y={0.14}>
        <cylinderGeometry args={[0.46, 0.5, 0.12, 64]} />
      </mesh>

      <group ref={yaw} position-y={0.2}>
        {/* 회전 몸통 */}
        <mesh material={M.paint} position-y={0.24}>
          <cylinderGeometry args={[0.36, 0.42, 0.48, 64]} />
        </mesh>
        <mesh material={M.accent} position-y={0.015}>
          <cylinderGeometry args={[0.425, 0.425, 0.03, 64]} />
        </mesh>
        <mesh material={M.dark} position-y={0.5}>
          <cylinderGeometry args={[0.37, 0.37, 0.04, 64]} />
        </mesh>
        <RoundedBox args={[0.5, 0.34, 0.62]} radius={0.04} smoothness={3} position-y={0.62} material={M.paint} />

        <group ref={sh} position-y={D.H0 - 0.2}>
          <Joint r={0.25} len={0.7} ring={M.led} />
          {/* 위팔 */}
          <RoundedBox args={[0.3, D.L1 + 0.1, 0.34]} radius={0.035} smoothness={3} position-y={D.L1 / 2} material={M.paint} />
          <mesh material={M.dark} position={[0, D.L1 * 0.5, 0.172]}>
            <boxGeometry args={[0.2, D.L1 * 0.56, 0.01]} />
          </mesh>
          <mesh material={M.accent} position={[0, D.L1 * 0.82, 0.172]}>
            <boxGeometry args={[0.2, 0.018, 0.012]} />
          </mesh>
          <mesh material={M.ledCool} position={[0.151, D.L1 * 0.25, 0]}>
            <boxGeometry args={[0.006, 0.18, 0.012]} />
          </mesh>
          <mesh geometry={cable} material={M.rubber} />

          <group ref={el} position-y={D.L1}>
            <Joint r={0.2} len={0.56} />
            {/* 아래팔 */}
            <mesh material={M.paint} position-y={D.L2 / 2}>
              <cylinderGeometry args={[0.1, 0.135, D.L2 - 0.1, 48]} />
            </mesh>
            <mesh material={M.dark} position-y={D.L2 * 0.2}>
              <cylinderGeometry args={[0.142, 0.142, 0.07, 48]} />
            </mesh>
            <mesh material={M.graphite} position-y={D.L2 - 0.08}>
              <cylinderGeometry args={[0.12, 0.11, 0.12, 48]} />
            </mesh>

            <group ref={wr} position-y={D.L2}>
              <Joint r={0.13} len={0.34} ring={M.led} />
              <mesh material={M.steel} position-y={0.12}>
                <cylinderGeometry args={[0.1, 0.11, 0.08, 40]} />
              </mesh>
              <mesh material={M.graphite} position-y={0.2}>
                <cylinderGeometry args={[0.085, 0.1, 0.1, 40]} />
              </mesh>
              {/* 그리퍼 */}
              <RoundedBox args={[0.44, 0.12, 0.2]} radius={0.02} smoothness={3} position-y={0.29} material={M.dark} />
              <mesh material={M.accent} position={[0, 0.29, 0.101]}>
                <boxGeometry args={[0.08, 0.02, 0.004]} />
              </mesh>
              {[fl, fr].map((r, i) => (
                <group key={i} ref={r} position-y={0.42}>
                  <mesh material={M.steel}>
                    <boxGeometry args={[0.04, 0.2, 0.13]} />
                  </mesh>
                  <mesh material={M.rubber} position={[i ? -0.024 : 0.024, -0.04, 0]}>
                    <boxGeometry args={[0.01, 0.1, 0.11]} />
                  </mesh>
                </group>
              ))}
              <object3D ref={tip} position-y={D.L3} />
            </group>
          </group>
        </group>
      </group>
    </group>
  )
})

function Pad({ yaw }) {
  const x = Math.cos(yaw) * PAD_R, z = -Math.sin(yaw) * PAD_R
  return (
    <group position={[x, 0, z]} rotation-y={yaw}>
      <RoundedBox args={[0.62, PAD_H, 0.62]} radius={0.02} smoothness={2} position-y={PAD_H / 2} material={M.pad} />
      <mesh material={M.accent} position-y={PAD_H + 0.002} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.2, 0.21, 4, 1, Math.PI / 4]} />
      </mesh>
    </group>
  )
}

/* 카메라: 스크롤에 따라 궤도를 돌고 마우스를 살짝 따라가요 */
function Rig({ progress, wide, reduce }) {
  const cam = useRef()
  const { pointer } = useThree()
  const look = useMemo(() => new THREE.Vector3(), [])
  const pos = useMemo(() => new THREE.Vector3(), [])
  const s = useRef(0)
  useFrame((_, dt) => {
    s.current += (progress.current - s.current) * (1 - Math.exp(-dt * 5))
    const p = s.current
    const px = reduce ? 0 : pointer.x, py = reduce ? 0 : pointer.y
    const a = -0.5 + p * 1.1 + px * 0.12
    const dist = (wide ? 11 : 9.6) - p * 2
    pos.set(Math.sin(a) * dist, 3.4 + p * 1.8 + py * 0.4, Math.cos(a) * dist)
    look.set(wide ? -2.1 : 0, wide ? 1.2 : 1.35, 0)
    cam.current.position.lerp(pos, 1 - Math.exp(-dt * 4))
    cam.current.lookAt(look)
  })
  return <PerspectiveCamera ref={cam} makeDefault position={[-4, 2.6, 6.5]} fov={32} near={0.1} far={60} />
}

function Scene({ progress, reduce }) {
  const arm = useRef(), block = useRef()
  const { size } = useThree()
  const wide = size.width / size.height > 1.1
  const mobile = size.width < 768
  const tmp = useMemo(() => new THREE.Vector3(), [])
  const t0 = useRef(null)

  useFrame((state) => {
    if (t0.current === null) t0.current = state.clock.elapsedTime
    const t = reduce ? 0 : state.clock.elapsedTime - t0.current
    const n = Math.floor(t / PERIOD)
    const lt = t - n * PERIOD
    const keys = CYCLES[n % 2]
    const from = n % 2 ? B : A, to = n % 2 ? A : B
    arm.current.apply(sampleAt(keys, lt))

    // 블록: 집은 동안에는 그리퍼를 따라가고, 아니면 작업대 위에
    const held = lt >= GRAB_T && lt < RELEASE_T
    if (held) {
      arm.current.tip().getWorldPosition(tmp)
      block.current.position.set(tmp.x, tmp.y - HOLD_DY, tmp.z)
      block.current.rotation.y = sampleAt(keys, lt).yaw
    } else {
      const yaw = lt < GRAB_T ? from : to
      block.current.position.set(Math.cos(yaw) * PAD_R, PAD_H + BLOCK / 2, -Math.sin(yaw) * PAD_R)
      block.current.rotation.y = yaw
    }
  })

  return (
    <>
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 9, 22]} />
      <Rig progress={progress} wide={wide} reduce={reduce} />

      <ambientLight intensity={0.25} />
      <directionalLight position={[4, 7, 4]} intensity={2.2} color="#fff6ee" />
      <spotLight position={[-5, 4, -4]} angle={0.6} penumbra={1} intensity={40} color={ACCENT} distance={14} />
      <spotLight position={[3, 8, -2]} angle={0.4} penumbra={1} intensity={30} color="#dfe9ff" distance={16} />
      <Environment resolution={256} frames={1} environmentIntensity={0.85}>
        <Lightformer form="rect" intensity={2.4} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[8, 1.2, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[-6, 2.5, 1]} rotation-y={Math.PI / 2} scale={[6, 0.6, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[6, 2, -1]} rotation-y={-Math.PI / 2} scale={[6, 0.6, 1]} />
        <Lightformer form="rect" intensity={1.4} color={ACCENT} position={[-2, 2, -6]} scale={[4, 0.4, 1]} />
      </Environment>

      <group>
        <Arm ref={arm} />
        <Pad yaw={A} />
        <Pad yaw={B} />
        <mesh ref={block} material={M.block}>
          <boxGeometry args={[BLOCK * 0.62, BLOCK, BLOCK * 0.62]} />
        </mesh>
        <ContactShadows position-y={0.003} scale={9} resolution={512} blur={2.2} far={3.5} opacity={0.75} color="#000" frames={Infinity} />
      </group>

      <Grid
        position-y={0.002}
        infiniteGrid
        cellSize={0.5}
        sectionSize={2.5}
        cellThickness={0.6}
        sectionThickness={1}
        cellColor="#1f2226"
        sectionColor="#34383e"
        fadeDistance={18}
        fadeStrength={2}
      />
      {mobile ? (
        <mesh rotation-x={-Math.PI / 2}>
          <planeGeometry args={[60, 60]} />
          <meshStandardMaterial color="#0b0c0e" roughness={0.6} metalness={0.4} />
        </mesh>
      ) : (
        <mesh rotation-x={-Math.PI / 2}>
          <planeGeometry args={[60, 60]} />
          <MeshReflectorMaterial
            resolution={1024}
            blur={[300, 80]}
            mixBlur={1}
            mixStrength={2.2}
            mirror={0.75}
            roughness={0.85}
            depthScale={1}
            minDepthThreshold={0.5}
            maxDepthThreshold={1.4}
            color="#0b0c0e"
            metalness={0.5}
          />
        </mesh>
      )}

      <EffectComposer multisampling={0} disableNormalPass={mobile}>
        {!mobile && <N8AO aoRadius={0.5} intensity={2} distanceFalloff={0.6} />}
        <Bloom mipmapBlur luminanceThreshold={1} intensity={0.9} radius={0.6} />
        <SMAA />
        <Noise opacity={0.03} premultiply />
        <Vignette offset={0.25} darkness={0.7} />
      </EffectComposer>
    </>
  )
}

export default function HeroCanvas({ progress }) {
  const reduce = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, [])
  const wrap = useRef(null)
  const [visible, setVisible] = useState(true)
  // 화면 밖에 있으면 렌더링을 멈춰요
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '100px' })
    io.observe(wrap.current)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={wrap} className="hero-canvas" aria-hidden="true">
      <Canvas
        frameloop={visible ? 'always' : 'never'}
        dpr={[1, window.innerWidth < 768 ? 1.5 : 1.75]}
        gl={{ antialias: false, powerPreference: 'high-performance' }}
        eventSource={document.getElementById('root')}
        eventPrefix="client"
      >
        <Suspense fallback={null}>
          <Scene progress={progress} reduce={reduce} />
        </Suspense>
      </Canvas>
    </div>
  )
}
