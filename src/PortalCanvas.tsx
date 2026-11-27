
import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import {
  AdditiveBlending,
  BufferGeometry,
  Float32BufferAttribute,
} from 'three'
import type { Group, Points, Mesh } from 'three'

type PointerRef = {
  current: { x: number; y: number }
}

function createParticleGeometry(count: number, spread: number) {
  const positions = new Float32Array(count * 3)

  for (let i = 0; i < count; i += 1) {
    const angle = i * 2.39996
    const radius = Math.sqrt(i / count) * spread

    positions[i * 3] = Math.cos(angle) * radius
    positions[i * 3 + 1] = Math.sin(angle) * radius * 0.62
    positions[i * 3 + 2] = Math.sin(i * 1.73) * 0.5
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute(
    'position',
    new Float32BufferAttribute(positions, 3),
  )

  return geometry
}

function PortalScene({ pointer }: { pointer: PointerRef }) {
  const portal = useRef<Group>(null)
  const orbit = useRef<Group>(null)
  const core = useRef<Mesh>(null)
  const dust = useRef<Points>(null)
  const sparks = useRef<Points>(null)

  const dustGeometry = useMemo(
    () => createParticleGeometry(420, 4.5),
    [],
  )

  const sparkGeometry = useMemo(
    () => createParticleGeometry(120, 1.8),
    [],
  )

  useFrame(({ camera }, delta) => {
    const easing = Math.min(delta * 1.6, 1)

    camera.position.x +=
      (pointer.current.x * 0.22 - camera.position.x) * easing

    camera.position.y +=
      (0.22 + pointer.current.y * 0.14 - camera.position.y) * easing

    camera.lookAt(0, 0, 0)

    if (portal.current) {
      portal.current.rotation.y += delta * 0.055
      portal.current.rotation.z += delta * 0.012
    }

    if (orbit.current) {
      orbit.current.rotation.z -= delta * 0.075
      orbit.current.rotation.x = Math.sin(performance.now() * 0.0003) * 0.04
    }

    if (core.current) {
      const pulse = 1 + Math.sin(performance.now() * 0.0012) * 0.045
      core.current.scale.setScalar(pulse)
    }

    if (dust.current) {
      dust.current.rotation.z += delta * 0.008
    }

    if (sparks.current) {
      sparks.current.rotation.z -= delta * 0.045
    }
  })

  return (
    <>
      <ambientLight intensity={0.35} />
      <pointLight position={[2, 1, 3]} color="#397dff" intensity={3.5} distance={9} />
      <pointLight position={[-2, 1, -2]} color="#a04dff" intensity={4} distance={8} />
      <pointLight position={[2, -1, 1]} color="#ff355f" intensity={1.5} distance={7} />

      {/* Main portal structure */}
      <group ref={portal} position={[2.05, 0.05, 0]}>
        <group ref={orbit}>
          <mesh rotation={[0.58, 0.12, -0.24]}>
            <torusGeometry args={[1.53, 0.035, 12, 144]} />
            <meshStandardMaterial
              color="#9d70ff"
              emissive="#783cff"
              emissiveIntensity={2.4}
              metalness={0.65}
              roughness={0.25}
            />
          </mesh>

          <mesh rotation={[1.08, -0.2, 0.38]}>
            <torusGeometry args={[1.28, 0.018, 10, 128]} />
            <meshBasicMaterial color="#7d58ec" transparent opacity={0.8} />
          </mesh>

          <mesh rotation={[0.14, 0.68, 0.16]}>
            <torusGeometry args={[0.98, 0.026, 10, 128]} />
            <meshStandardMaterial
              color="#45a7ff"
              emissive="#267bff"
              emissiveIntensity={2}
            />
          </mesh>

          <mesh rotation={[0.4, 0.2, 0]}>
            <torusGeometry args={[1.68, 0.009, 8, 144]} />
            <meshBasicMaterial color="#ff456e" transparent opacity={0.65} />
          </mesh>
        </group>

        {/* Inner vortex layers */}
        <mesh position={[0, 0, -0.12]}>
          <circleGeometry args={[0.86, 96]} />
          <meshBasicMaterial
            color="#100b29"
            transparent
            opacity={0.96}
          />
        </mesh>

        <mesh ref={core} position={[0, 0, -0.04]}>
          <circleGeometry args={[0.67, 96]} />
          <meshBasicMaterial
            color="#4823a0"
            transparent
            opacity={0.48}
            blending={AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        <mesh position={[0, 0, 0.02]}>
          <circleGeometry args={[0.43, 80]} />
          <meshBasicMaterial
            color="#090817"
            transparent
            opacity={0.95}
          />
        </mesh>

        <mesh position={[0, 0, 0.08]}>
          <sphereGeometry args={[0.17, 32, 32]} />
          <meshBasicMaterial
            color="#b69aff"
            blending={AdditiveBlending}
          />
        </mesh>

        {/* Orbital shards */}
        {Array.from({ length: 18 }, (_, index) => {
          const angle = (index / 18) * Math.PI * 2
          const radius = 1.82 + (index % 3) * 0.12

          return (
            <mesh
              key={index}
              position={[
                Math.cos(angle) * radius,
                Math.sin(angle) * radius * 0.58,
                Math.sin(index * 2) * 0.2,
              ]}
              rotation={[angle, angle * 0.7, angle * 0.4]}
              scale={[
                0.035 + (index % 3) * 0.012,
                0.11,
                0.035,
              ]}
            >
              <octahedronGeometry args={[1, 0]} />
              <meshBasicMaterial
                color={index % 2 === 0 ? '#a77aff' : '#4b9fff'}
              />
            </mesh>
          )
        })}
      </group>

      {/* Ambient cosmic dust */}
      <points ref={dust} geometry={dustGeometry}>
        <pointsMaterial
          color="#a99bff"
          size={0.022}
          sizeAttenuation
          transparent
          opacity={0.52}
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </points>

      {/* Portal energy sparks */}
      <points
        ref={sparks}
        geometry={sparkGeometry}
        position={[2.05, 0.05, 0.1]}
      >
        <pointsMaterial
          color="#ff456e"
          size={0.035}
          sizeAttenuation
          transparent
          opacity={0.85}
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </points>
    </>
  )
}

export default function PortalCanvas({
  pointer,
  animate,
}: {
  pointer: PointerRef
  animate: boolean
}) {
  return (
    <Canvas
      camera={{ position: [0, 0.22, 7.4], fov: 42 }}
      dpr={[1, 1.25]}
      frameloop={animate ? 'always' : 'demand'}
      gl={{
        alpha: true,
        antialias: false,
        powerPreference: 'low-power',
      }}
    >
      <PortalScene pointer={pointer} />
    </Canvas>
  )
}
