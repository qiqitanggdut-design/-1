import React, { useMemo, useRef, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TreeState } from '../types';
import { CONFIG, COLORS, GOLD_MATERIAL_PROPS, EMERALD_MATERIAL_PROPS } from '../constants';

interface TreeParticlesProps {
  state: TreeState;
}

// Helper to generate scatter/tree positions
const generateTransformData = (count: number, type: 'needle' | 'ornament' | 'gift', radiusMod = 1) => {
  const data = [];
  for (let i = 0; i < count; i++) {
    const p = i / count; // 0 to 1
    
    // --- Tree Shape Math ---
    const angleOffset = Math.random() * Math.PI * 2;
    
    // Golden angle for ornaments, linear noise for needles
    // Gifts are concentrated at the bottom (p is low)
    let phi = i * 2.39996 + angleOffset;
    if (type === 'needle') phi = i * 0.15 + angleOffset;

    let y, r;

    if (type === 'gift') {
        // Gifts sit at the base of the tree
        y = -CONFIG.TREE_HEIGHT / 2 + (Math.random() * 2); 
        r = CONFIG.TREE_RADIUS * 0.8 + (Math.random() * 2);
    } else {
        y = (p * CONFIG.TREE_HEIGHT) - (CONFIG.TREE_HEIGHT / 2) + (Math.random() * 0.5);
        // Radius varies by height (Cone shape)
        r = (1 - p) * CONFIG.TREE_RADIUS * radiusMod;
        
        // Add randomness to radius
        if (type === 'needle') r += (Math.random() - 0.5) * 1.5;
        else r += (Math.random() * 0.8); // Ornaments sit slightly outside
    }

    const x = Math.cos(phi) * r;
    const z = Math.sin(phi) * r;

    // --- Scatter Shape Math ---
    const theta = Math.random() * Math.PI * 2;
    const spherePhi = Math.acos((Math.random() * 2) - 1);
    const scatterR = Math.cbrt(Math.random()) * CONFIG.SCATTER_RADIUS;
    
    const sx = scatterR * Math.sin(spherePhi) * Math.cos(theta);
    const sy = scatterR * Math.sin(spherePhi) * Math.sin(theta);
    const sz = scatterR * Math.cos(spherePhi);

    // --- Attributes ---
    // Color logic
    let color = new THREE.Color();
    if (type === 'needle') {
        const isGold = Math.random() > 0.85;
        color.set(isGold ? COLORS.GOLD_METALLIC : COLORS.EMERALD_VIBRANT);
    } else if (type === 'gift') {
        const rnd = Math.random();
        if (rnd < 0.33) color.set(COLORS.RED_VELVET);
        else if (rnd < 0.66) color.set(COLORS.GOLD_METALLIC);
        else color.set(COLORS.GIFT_WRAP_1);
    } else {
        // Ornament/Bow Color Distribution
        const rnd = Math.random();
        if (rnd < 0.5) color.set(COLORS.GOLD_METALLIC); 
        else if (rnd < 0.8) color.set(COLORS.RED_VELVET); 
        else color.set(COLORS.SILVER_ACCENT); 
    }

    data.push({
      tree: new THREE.Vector3(x, y, z),
      scatter: new THREE.Vector3(sx, sy, sz),
      rotation: new THREE.Euler(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI),
      scale: type === 'needle' ? Math.random() * 0.5 + 0.5 : Math.random() * 0.4 + 0.4,
      color,
      appearOffset: Math.random(), 
      speed: 0.5 + Math.random() * 0.5 
    });
  }
  return data;
};

export const TreeParticles: React.FC<TreeParticlesProps> = ({ state }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const baubleRef = useRef<THREE.InstancedMesh>(null);
  const starRef = useRef<THREE.InstancedMesh>(null);
  const giftRef = useRef<THREE.InstancedMesh>(null);
  const bowRef = useRef<THREE.InstancedMesh>(null);
  
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // 1. Generate Data
  const { needles, baubles, stars, gifts, bows } = useMemo(() => {
    return {
      needles: generateTransformData(CONFIG.NEEDLE_COUNT, 'needle'),
      baubles: generateTransformData(CONFIG.BAUBLE_COUNT, 'ornament', 1.05),
      stars: generateTransformData(CONFIG.STAR_COUNT, 'ornament', 1.1),
      bows: generateTransformData(CONFIG.BOW_COUNT, 'ornament', 1.15),
      gifts: generateTransformData(CONFIG.GIFT_COUNT, 'gift'),
    };
  }, []);

  // 2. Apply Colors
  useLayoutEffect(() => {
    const applyColors = (ref: React.RefObject<THREE.InstancedMesh | null>, data: any[]) => {
      if (ref.current) {
        data.forEach((d, i) => ref.current!.setColorAt(i, d.color));
        ref.current.instanceColor!.needsUpdate = true;
      }
    };

    applyColors(meshRef, needles);
    applyColors(baubleRef, baubles);
    applyColors(starRef, stars);
    applyColors(giftRef, gifts);
    
    // Bows are mostly Red or Gold
    if (bowRef.current) {
        bows.forEach((d, i) => {
            const c = Math.random() > 0.5 ? new THREE.Color(COLORS.RIBBON_RED) : new THREE.Color(COLORS.GOLD_METALLIC);
            bowRef.current!.setColorAt(i, c);
        });
        bowRef.current.instanceColor!.needsUpdate = true;
    }

  }, [needles, baubles, stars, gifts, bows]);

  // 3. Animation Loop
  const tRef = useRef(0);

  useFrame((stateCtx, delta) => {
    const target = state === TreeState.TREE_SHAPE ? 1 : 0;
    tRef.current = THREE.MathUtils.lerp(tRef.current, target, delta * 1.5);
    const t = tRef.current;
    const easedT = t * t * (3 - 2 * t);
    const time = stateCtx.clock.getElapsedTime();

    const animateMesh = (ref: React.RefObject<THREE.InstancedMesh | null>, data: any[], type: 'needle' | 'decor') => {
        if (!ref.current) return;
        
        data.forEach((d, i) => {
            dummy.position.lerpVectors(d.scatter, d.tree, easedT);
            
            if (type === 'decor' && t > 0.8) {
                dummy.position.y += Math.sin(time * d.speed + i) * 0.05;
            } else if (type === 'needle' && t < 0.95) {
                dummy.position.y += Math.sin(time + i) * 0.02 * (1 - t);
            }

            if (type === 'decor') {
                 // Spin decor
                 dummy.rotation.set(time * 0.2, time * 0.5 + d.rotation.y, 0);
                 
                 // Twinkle in logic
                 const appearance = THREE.MathUtils.smoothstep(t, d.appearOffset * 0.3, d.appearOffset * 0.3 + 0.2);
                 dummy.scale.setScalar(d.scale * appearance);
            } else {
                 dummy.rotation.set(d.rotation.x + time * 0.1, d.rotation.y + time * 0.1, d.rotation.z);
                 dummy.scale.setScalar(d.scale * (0.5 + 0.5 * easedT));
            }

            dummy.updateMatrix();
            ref.current!.setMatrixAt(i, dummy.matrix);
        });
        ref.current.instanceMatrix.needsUpdate = true;
    };

    animateMesh(meshRef, needles, 'needle');
    animateMesh(baubleRef, baubles, 'decor');
    animateMesh(starRef, stars, 'decor');
    animateMesh(giftRef, gifts, 'decor');
    animateMesh(bowRef, bows, 'decor');
  });

  return (
    <group>
      {/* 1. Needles */}
      <instancedMesh ref={meshRef} args={[undefined, undefined, CONFIG.NEEDLE_COUNT]}>
        <tetrahedronGeometry args={[0.15, 0]} />
        <meshStandardMaterial {...EMERALD_MATERIAL_PROPS} flatShading />
      </instancedMesh>

      {/* 2. Baubles (Spheres) */}
      <instancedMesh ref={baubleRef} args={[undefined, undefined, CONFIG.BAUBLE_COUNT]}>
        <sphereGeometry args={[0.6, 32, 32]} />
        <meshStandardMaterial metalness={0.9} roughness={0.1} />
      </instancedMesh>

      {/* 3. Starlight Crystals (Diamonds) */}
      <instancedMesh ref={starRef} args={[undefined, undefined, CONFIG.STAR_COUNT]}>
        <octahedronGeometry args={[0.5, 0]} />
        <meshStandardMaterial {...GOLD_MATERIAL_PROPS} emissiveIntensity={0.5} />
      </instancedMesh>

      {/* 4. Ribbon Bows (Torus Knots) */}
      <instancedMesh ref={bowRef} args={[undefined, undefined, CONFIG.BOW_COUNT]}>
        <torusKnotGeometry args={[0.4, 0.1, 64, 8, 2, 3]} />
        <meshStandardMaterial metalness={0.6} roughness={0.3} emissive={new THREE.Color(COLORS.RIBBON_RED)} emissiveIntensity={0.2} />
      </instancedMesh>

      {/* 5. Gift Boxes (Cubes) */}
      <instancedMesh ref={giftRef} args={[undefined, undefined, CONFIG.GIFT_COUNT]}>
        <boxGeometry args={[0.9, 0.9, 0.9]} />
        <meshStandardMaterial metalness={0.5} roughness={0.5} />
      </instancedMesh>
    </group>
  );
};