"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment } from "@react-three/drei";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { StudioHeadphones3D } from "./StudioModels";
import WebGLGuard, { useReducedMotion } from "./WebGLGuard";
import { Move3d } from "lucide-react";

interface TiltRigProps {
  tiltRef: React.MutableRefObject<{ x: number; y: number }>;
  scrollRotationRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}

function HeroProductRig({
  tiltRef,
  scrollRotationRef,
  reducedMotion,
}: TiltRigProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const g = groupRef.current;
    if (!g) return;

    const targetY = tiltRef.current.x * 0.45 + scrollRotationRef.current;
    const targetX = tiltRef.current.y * 0.25;

    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, targetY, 0.08);
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, targetX, 0.08);

    if (!reducedMotion) {
      const t = state.clock.getElapsedTime();
      g.position.y = Math.sin(t * 1.4) * 0.06 + 0.08;
    } else {
      g.position.y = 0.08;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.08, 0]}>
      <StudioHeadphones3D scale={1.42} />
    </group>
  );
}

interface Hero3DStageProps {
  fallbackImage: string;
  fallbackAlt: string;
}

export default function Hero3DStage({
  fallbackImage,
  fallbackAlt,
}: Hero3DStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef({ x: 0, y: 0 });
  const scrollRotationRef = useRef(0.35);
  const reducedMotion = useReducedMotion();
  const [isHovered, setIsHovered] = useState(false);

  // GSAP ScrollTrigger scroll-driven rotation
  useEffect(() => {
    if (reducedMotion) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const proxy = { rot: 0.35 };
      gsap.to(proxy, {
        rot: Math.PI * 1.25,
        ease: "none",
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 0.8,
        },
        onUpdate: () => {
          scrollRotationRef.current = proxy.rot;
        },
      });
    }, containerRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    tiltRef.current = { x: nx, y: ny };
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    tiltRef.current = { x: 0, y: 0 };
  };

  const staticFallback = (
    <img
      src={fallbackImage}
      alt={fallbackAlt}
      className="w-full h-full object-cover object-center"
      onError={(e) => {
        (e.target as HTMLImageElement).src =
          "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=1000&auto=format&fit=crop&q=80";
      }}
    />
  );

  return (
    <div
      ref={containerRef}
      onPointerEnter={() => setIsHovered(true)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="w-full h-full relative bg-gradient-to-b from-ivory-50 via-ivory-100 to-[#E4E4DC]"
    >
      <WebGLGuard fallback={staticFallback} loadingFallback={staticFallback}>
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [0, 0.25, 3.4], fov: 36 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          className="w-full h-full"
        >
          <ambientLight intensity={0.65} />
          <directionalLight
            position={[3.5, 5, 4]}
            intensity={1.4}
            castShadow
            shadow-mapSize={[1024, 1024]}
          />
          <directionalLight position={[-3, 2, -2]} intensity={0.55} color="#E6F4C8" />
          <Environment preset="studio" />

          <HeroProductRig
            tiltRef={tiltRef}
            scrollRotationRef={scrollRotationRef}
            reducedMotion={reducedMotion}
          />

          <ContactShadows
            position={[0, -0.95, 0]}
            opacity={0.42}
            scale={4.2}
            blur={2.4}
            far={2.5}
          />
        </Canvas>

        {/* Subtle Interactive Studio Indicator */}
        <div
          className={`absolute top-4 left-4 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wide transition-opacity duration-200 pointer-events-none ${
            isHovered
              ? "bg-charcoal text-lime opacity-100 shadow-sm"
              : "bg-white/85 text-charcoal/80 border border-borderNeutral opacity-90"
          }`}
        >
          <Move3d className="w-3 h-3" />
          <span>Interactive 3D Stage</span>
        </div>
      </WebGLGuard>
    </div>
  );
}
