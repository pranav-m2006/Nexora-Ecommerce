"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { AtelierSculpture3D } from "./StudioModels";
import { AtelierFinishId } from "./pbr-textures";
import WebGLGuard from "./WebGLGuard";
import {
  Maximize2,
  Minimize2,
  RotateCcw,
  Sparkles,
  ZoomIn,
  ZoomOut,
  Check,
  ArrowRight,
} from "lucide-react";

interface FinishOption {
  id: AtelierFinishId;
  name: string;
  tagline: string;
  metalness: string;
  roughness: string;
  swatchClass: string;
}

const FINISH_OPTIONS: FinishOption[] = [
  {
    id: "brushed-titanium",
    name: "Brushed Titanium",
    tagline: "Aerospace Grade 5 Ti-6Al-4V with directional micro-brushing",
    metalness: "0.92",
    roughness: "0.28",
    swatchClass: "bg-gradient-to-br from-[#D6D9D5] via-[#AEB2AD] to-[#7D807C]",
  },
  {
    id: "forged-carbon",
    name: "Forged Carbon",
    tagline: "High-modulus chopped carbon composite sealed in satin resin",
    metalness: "0.38",
    roughness: "0.42",
    swatchClass: "bg-gradient-to-br from-[#2B2E2D] via-[#171A18] to-[#0E100F]",
  },
  {
    id: "smoked-oak",
    name: "Smoked Oak",
    tagline: "Kiln-cured European white oak treated with organic hardwax oil",
    metalness: "0.04",
    roughness: "0.68",
    swatchClass: "bg-gradient-to-br from-[#8B6A4F] via-[#5E4431] to-[#3B291C]",
  },
  {
    id: "matte-obsidian",
    name: "Matte Obsidian",
    tagline: "Micro-blasted anodized ceramic with velvety light absorption",
    metalness: "0.25",
    roughness: "0.52",
    swatchClass: "bg-gradient-to-br from-[#232724] via-[#171A18] to-[#111312]",
  },
];

export default function AtelierExperience() {
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControlsImpl>(null);

  const [activeFinish, setActiveFinish] =
    useState<AtelierFinishId>("brushed-titanium");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [canFullscreen, setCanFullscreen] = useState(false);

  const currentOption =
    FINISH_OPTIONS.find((f) => f.id === activeFinish) ?? FINISH_OPTIONS[0];

  useEffect(() => {
    setCanFullscreen(
      typeof document !== "undefined" && Boolean(document.fullscreenEnabled)
    );
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const handleResetCamera = () => {
    const controls = controlsRef.current;
    if (!controls) return;
    controls.object.position.set(1.8, 1.15, 3.3);
    controls.target.set(0, 0, 0);
    controls.update();
  };

  const handleZoom = (factor: number) => {
    const controls = controlsRef.current;
    if (!controls) return;
    const cam = controls.object;
    const dir = cam.position.clone().sub(controls.target);
    const nextLen = Math.min(6.0, Math.max(1.8, dir.length() * factor));
    dir.setLength(nextLen);
    cam.position.copy(controls.target).add(dir);
    controls.update();
  };

  const handleToggleFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore if blocked
    }
  };

  const webglFallback = (
    <div className="p-8 bg-ivory-100 rounded-brand-xl border border-borderNeutral text-center space-y-4">
      <img
        src="https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=1000&auto=format&fit=crop&q=80"
        alt="NEXORA Atelier Studio Material Showcase"
        className="w-64 h-64 mx-auto rounded-brand-lg object-cover border border-borderNeutral"
      />
      <p className="text-xs text-muted">
        WebGL is unavailable on this device. Material preview requires 3D hardware acceleration.
      </p>
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Left: Live 3D Studio Viewport */}
      <div
        ref={containerRef}
        className="lg:col-span-8 relative min-h-[520px] h-[72vh] rounded-brand-xl overflow-hidden border border-borderNeutral shadow-card bg-gradient-to-b from-[#F5F4EE] via-[#ECEBE3] to-[#DFDDD2]"
      >
        <WebGLGuard fallback={webglFallback}>
          <Canvas
            shadows
            dpr={[1, 2]}
            camera={{ position: [1.8, 1.15, 3.3], fov: 36 }}
            gl={{ antialias: true, powerPreference: "high-performance" }}
          >
            <ambientLight intensity={0.55} />
            <directionalLight
              position={[4, 6, 4]}
              intensity={1.55}
              castShadow
              shadow-mapSize={[1024, 1024]}
            />
            <directionalLight position={[-4, 2, -3]} intensity={0.75} color="#E6F4C8" />
            <spotLight position={[0, 5, 2]} angle={0.5} penumbra={0.8} intensity={0.9} />
            <Environment preset="studio" />

            <AtelierSculpture3D finish={activeFinish} />

            <ContactShadows
              position={[0, -0.96, 0]}
              opacity={0.45}
              scale={5}
              blur={2.4}
              far={2.5}
            />

            <OrbitControls
              ref={controlsRef}
              makeDefault
              enableDamping
              dampingFactor={0.07}
              minDistance={1.8}
              maxDistance={6.0}
              enablePan={false}
            />
          </Canvas>

          {/* Top Left Active Finish Pill */}
          <div className="absolute top-4 left-4 z-10 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-charcoal text-white text-xs font-semibold shadow-sm">
            <span className="w-2 h-2 rounded-full bg-lime" />
            <span>{currentOption.name}</span>
          </div>

          {/* Bottom Viewport Controls */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-borderNeutral shadow-dropdown">
            <button
              type="button"
              onClick={() => handleZoom(0.84)}
              className="p-1.5 rounded-full text-charcoal hover:bg-ivory-200 transition-colors"
              title="Zoom in"
              aria-label="Zoom in"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleZoom(1.18)}
              className="p-1.5 rounded-full text-charcoal hover:bg-ivory-200 transition-colors"
              title="Zoom out"
              aria-label="Zoom out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <div className="w-px h-4 bg-borderNeutral" />
            <button
              type="button"
              onClick={handleResetCamera}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold text-charcoal hover:bg-ivory-200 transition-colors"
              title="Reset camera"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Camera</span>
            </button>
            {canFullscreen && (
              <>
                <div className="w-px h-4 bg-borderNeutral" />
                <button
                  type="button"
                  onClick={handleToggleFullscreen}
                  className="p-1.5 rounded-full text-charcoal hover:bg-ivory-200 transition-colors"
                  title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
                  aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-4 h-4" />
                  ) : (
                    <Maximize2 className="w-4 h-4" />
                  )}
                </button>
              </>
            )}
          </div>
        </WebGLGuard>
      </div>

      {/* Right: ATELIER STUDIO Material Selector */}
      <div className="lg:col-span-4 bg-white rounded-brand-xl border border-borderNeutral shadow-card p-6 flex flex-col justify-between space-y-6">
        <div className="space-y-5">
          <div className="border-b border-borderNeutral pb-4">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-muted mb-1">
              <Sparkles className="w-3.5 h-3.5 text-charcoal" />
              <span>ATELIER STUDIO</span>
            </div>
            <h2 className="text-xl font-extrabold text-charcoal">
              Material &amp; Finish Customizer
            </h2>
            <p className="text-xs text-muted mt-1 leading-relaxed">
              Select a signature NEXORA surface finish to inspect real-time PBR roughness, metallic reflectance, and surface grain.
            </p>
          </div>

          <div className="space-y-2.5">
            {FINISH_OPTIONS.map((opt) => {
              const isSelected = opt.id === activeFinish;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setActiveFinish(opt.id)}
                  className={`w-full text-left p-3.5 rounded-brand-lg border transition-all flex items-start gap-3.5 ${
                    isSelected
                      ? "border-charcoal bg-ivory-100 ring-1 ring-charcoal shadow-2xs"
                      : "border-borderNeutral hover:border-charcoal/40 bg-white"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-full shrink-0 border border-black/15 shadow-inner ${opt.swatchClass}`}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-charcoal">
                        {opt.name}
                      </span>
                      {isSelected && (
                        <span className="w-5 h-5 rounded-full bg-charcoal text-lime flex items-center justify-center">
                          <Check className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-muted mt-0.5 leading-snug">
                      {opt.tagline}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live PBR Telemetry Readout */}
        <div className="pt-4 border-t border-borderNeutral space-y-3">
          <div className="grid grid-cols-2 gap-3 bg-ivory-100 p-3 rounded-brand border border-borderNeutral">
            <div>
              <span className="text-[10px] uppercase font-bold text-muted block">
                Metalness
              </span>
              <span className="text-sm font-extrabold text-charcoal">
                {currentOption.metalness}
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-muted block">
                Roughness
              </span>
              <span className="text-sm font-extrabold text-charcoal">
                {currentOption.roughness}
              </span>
            </div>
          </div>

          <Link
            href="/products"
            className="w-full btn-primary py-3 text-xs flex items-center justify-center gap-2"
          >
            <span>Explore Products in {currentOption.name}</span>
            <ArrowRight className="w-3.5 h-3.5 text-lime" />
          </Link>
        </div>
      </div>
    </div>
  );
}
