import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { AdditiveBlending, BufferGeometry, Float32BufferAttribute } from 'three'
import type { Group, Points } from 'three'

type PointerRef = { current: { x: number; y: number } }

function PortalScene({ pointer }: { pointer: PointerRef }) {
  const portal = useRef<Group>(null)
  const sparks = useRef<Points>(null)
  const particleGeometry = useMemo(() => {
    const positions = new Float32Array(96 * 3)
    for (let i = 0; i < 96; i += 1) {
      const angle = (i / 96) * Math.PI * 2
      const radius = 1.65 + (i % 8) * 0.055
      positions[i * 3] = Math.cos(angle) * radius
      positions[i * 3 + 1] = Math.sin(angle) * radius * 0.52 + ((i % 5) - 2) * 0.035
      positions[i * 3 + 2] = ((i % 7) - 3) * 0.08
    }

    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
    return geometry
  }, [])

  useFrame(({ camera }, delta) => {
    const easing = Math.min(delta * 1.5, 1)
    camera.position.x += (pointer.current.x * 0.2 - camera.position.x) * easing
    camera.position.y += (0.22 + pointer.current.y * 0.12 - camera.position.y) * easing
    camera.lookAt(0, 0, 0)

    if (portal.current) portal.current.rotation.y += delta * 0.045
    if (sparks.current) sparks.current.rotation.z -= delta * 0.035
  })

  return (
    <>
      <ambientLight intensity={0.45} />
      <pointLight position={[2, 1, 3]} color="#397dff" intensity={3.5} distance={9} />
      <pointLight position={[-2, 1, -2]} color="#a04dff" intensity={4} distance={8} />
      <pointLight position={[2, -1, 1]} color="#318bff" intensity={2.5} distance={7} />
      <group ref={portal} position={[2.05, 0.05, 0]}>
        <mesh rotation={[0.58, 0.12, -0.24]}>
          <torusGeometry args={[1.53, 0.018, 10, 112]} />
          <meshBasicMaterial color="#a477ff" transparent opacity={0.9} />
        </mesh>
        <mesh rotation={[1.08, -0.2, 0.38]}>
          <torusGeometry args={[1.24, 0.024, 10, 112]} />
          <meshBasicMaterial color="#7d58ec" transparent opacity={0.75} />
        </mesh>
        <mesh rotation={[0.14, 0.68, 0.16]}>
          <torusGeometry args={[0.96, 0.012, 8, 112]} />
          <meshBasicMaterial color="#45a7ff" transparent opacity={0.88} />
        </mesh>
        <mesh position={[0, 0, -0.08]}>
          <circleGeometry args={[0.78, 64]} />
          <meshBasicMaterial color="#090817" />
        </mesh>
        <mesh position={[0, 0, 0.02]}>
          <sphereGeometry args={[0.18, 20, 20]} />
          <meshBasicMaterial color="#8870ff" />
        </mesh>
      </group>
      <points ref={sparks} geometry={particleGeometry} position={[2.05, 0.05, 0]}>
        <pointsMaterial
          color="#ff355f"
          size={0.035}
          sizeAttenuation
          transparent
          opacity={0.88}
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </points>
    </>
  )
}

export default function PortalCanvas({ pointer, animate }: { pointer: PointerRef; animate: boolean }) {
  return (
    <Canvas
      camera={{ position: [0, 0.22, 7.4], fov: 42 }}
      dpr={[1, 1.25]}
      frameloop={animate ? 'always' : 'demand'}
      gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }}
    >
      <PortalScene pointer={pointer} />
    </Canvas>
  )
}
