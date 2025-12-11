import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, PerspectiveCamera, Float, Stars as DreiStars } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, Noise } from '@react-three/postprocessing';
import * as THREE from 'three';
import { TreeParticles } from './TreeParticles';
import { TreeState } from '../types';
import { COLORS } from '../constants';

interface ExperienceProps {
  state: TreeState;
}

// Custom 5-Point Star Geometry
const StarGeometry = () => {
    const shape = useMemo(() => {
        const s = new THREE.Shape();
        const points = 5;
        const outerRadius = 1.2;
        const innerRadius = 0.5;
        
        for (let i = 0; i < points * 2; i++) {
            const r = (i % 2 === 0) ? outerRadius : innerRadius;
            const a = (i / (points * 2)) * Math.PI * 2;
            const x = Math.cos(a + Math.PI / 2) * r;
            const y = Math.sin(a + Math.PI / 2) * r;
            if (i === 0) s.moveTo(x, y);
            else s.lineTo(x, y);
        }
        s.closePath();
        return s;
    }, []);

    const extrudeSettings = {
        depth: 0.3,
        bevelEnabled: true,
        bevelThickness: 0.1,
        bevelSize: 0.1,
        bevelSegments: 2
    };

    return <extrudeGeometry args={[shape, extrudeSettings]} />;
};

const StarTopper = ({ state }: { state: TreeState }) => {
  const groupRef = useRef<THREE.Group>(null);
  const twinkleRef = useRef<THREE.Group>(null);
  
  useFrame((stateCtx, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.5;
      // Gentle rocking
      groupRef.current.rotation.z = Math.sin(stateCtx.clock.elapsedTime * 0.5) * 0.1;
    }
    
    // Twinkle effect for internal particles
    if (twinkleRef.current) {
        twinkleRef.current.children.forEach((child, i) => {
            const scale = 0.05 + Math.abs(Math.sin(stateCtx.clock.elapsedTime * 2 + i)) * 0.1;
            child.scale.setScalar(scale);
        });
    }
  });

  const scale = state === TreeState.TREE_SHAPE ? 1 : 0;

  // Generate some stardust points around the star
  const stardust = useMemo(() => {
    return new Array(12).fill(0).map((_, i) => {
        const angle = (i / 12) * Math.PI * 2;
        const r = 0.8 + Math.random() * 0.5;
        return [Math.cos(angle) * r, Math.sin(angle) * r, (Math.random() - 0.5) * 0.5];
    });
  }, []);

  return (
    <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
      <group ref={groupRef} position={[0, 6.5, 0]} scale={scale}>
         
         {/* Main 5-Point Star */}
         <mesh position={[0, 0, -0.15]}>
            <StarGeometry />
            <meshStandardMaterial 
              color={COLORS.GOLD_METALLIC} 
              emissive={COLORS.GOLD_HIGHLIGHT}
              emissiveIntensity={1.5}
              metalness={1}
              roughness={0.2}
              toneMapped={false}
            />
         </mesh>

         {/* Inner Stardust Lights */}
         <group ref={twinkleRef}>
            {stardust.map((pos, i) => (
                <mesh key={i} position={new THREE.Vector3(...pos)}>
                    <sphereGeometry args={[0.5, 8, 8]} /> {/* Base size adjusted by scale in frame */}
                    <meshBasicMaterial color={COLORS.GOLD_HIGHLIGHT} toneMapped={false} />
                </mesh>
            ))}
         </group>

         {/* Glow Light */}
         <pointLight distance={8} intensity={80} color={COLORS.GOLD_HIGHLIGHT} />
      </group>
    </Float>
  );
};

export const Experience: React.FC<ExperienceProps> = ({ state }) => {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 2, 28]} fov={45} />
      <OrbitControls 
        enablePan={false} 
        minDistance={10} 
        maxDistance={40} 
        autoRotate={state === TreeState.TREE_SHAPE}
        autoRotateSpeed={0.8}
        maxPolarAngle={Math.PI / 1.6}
      />

      {/* Cinematic Lighting */}
      <ambientLight intensity={0.1} color={COLORS.EMERALD_DEEP} />
      
      {/* Key Light - Warm Gold */}
      <spotLight 
        position={[15, 20, 15]} 
        angle={0.4} 
        penumbra={1} 
        intensity={300} 
        color={COLORS.GOLD_HIGHLIGHT} 
        castShadow 
      />
      
      {/* Rim Light - Cold Blueish for contrast */}
      <spotLight position={[-15, 10, -10]} angle={0.5} intensity={200} color="#cceeff" />
      
      {/* Fill Light - Magical Green Uplight */}
      <pointLight position={[0, -8, 5]} intensity={80} color={COLORS.EMERALD_VIBRANT} distance={20} />

      {/* The Crown Jewel Star */}
      <StarTopper state={state} />

      {/* Background Stars */}
      <DreiStars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

      {/* Environment Reflections */}
      <Environment preset="city" environmentIntensity={0.6} />

      {/* The Interactive Tree System */}
      <TreeParticles state={state} />

      {/* Post Processing */}
      <EffectComposer disableNormalPass>
        <Bloom 
          luminanceThreshold={1.1} 
          mipmapBlur 
          intensity={1.2} 
          radius={0.5}
        />
        <Vignette eskil={false} offset={0.1} darkness={0.65} />
        <Noise opacity={0.03} /> 
      </EffectComposer>
    </>
  );
};