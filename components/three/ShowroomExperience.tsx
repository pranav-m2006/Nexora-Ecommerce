"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, OrbitControls, Html } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { Product } from "@/lib/types";
import { useMarketplace } from "@/lib/store/marketplace-context";
import { formatPrice } from "@/lib/utils";
import { renderProduct3DBySlug } from "./StudioModels";
import WebGLGuard, { useReducedMotion } from "./WebGLGuard";
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  X,
  Box,
} from "lucide-react";

const SHOWROOM_SLUGS = [
  "nexora-phone-1-titanium-flagship",
  "nexora-studio-pro-headphones",
  "orbit-smart-ambient-speaker",
  "kinesis-75-mechanical-keyboard",
  "vanguard-titanium-chronograph",
  "aeris-sculptural-lounge-chair",
];

// 6 Architectural Pedestal Coordinates arranged in a clean semicircular gallery
const PEDESTAL_LAYOUT: Array<{
  pos: [number, number, number];
  scale: number;
  yOffset: number;
}> = [
  { pos: [-4.2, 0, -1.6], scale: 0.78, yOffset: 1.85 },
  { pos: [-2.1, 0, -2.9], scale: 0.72, yOffset: 1.65 },
  { pos: [0, 0, -3.3], scale: 0.82, yOffset: 1.65 },
  { pos: [2.1, 0, -2.9], scale: 0.78, yOffset: 1.35 },
  { pos: [4.2, 0, -1.6], scale: 0.72, yOffset: 1.82 },
  { pos: [0, 0, 1.4], scale: 0.85, yOffset: 1.62 },
];

const DEFAULT_CAM_POS = new THREE.Vector3(0, 3.6, 8.2);
const DEFAULT_TARGET = new THREE.Vector3(0, 1.0, -1.5);

function ShowroomCameraRig({
  selectedIdx,
  resetTrigger,
}: {
  selectedIdx: number | null;
  resetTrigger: number;
}) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const desiredPos = useRef(DEFAULT_CAM_POS.clone());
  const desiredTarget = useRef(DEFAULT_TARGET.clone());
  const isAnimating = useRef(false);

  useEffect(() => {
    if (selectedIdx !== null && PEDESTAL_LAYOUT[selectedIdx]) {
      const [px, , pz] = PEDESTAL_LAYOUT[selectedIdx].pos;
      desiredTarget.current.set(px, 1.45, pz);
      desiredPos.current.set(px * 0.75, 2.35, pz + 2.8);
      isAnimating.current = true;
    }
  }, [selectedIdx]);

  useEffect(() => {
    if (resetTrigger > 0) {
      desiredPos.current.copy(DEFAULT_CAM_POS);
      desiredTarget.current.copy(DEFAULT_TARGET);
      isAnimating.current = true;
    }
  }, [resetTrigger]);

  useFrame(() => {
    if (!isAnimating.current || !controlsRef.current) return;
    camera.position.lerp(desiredPos.current, 0.065);
    controlsRef.current.target.lerp(desiredTarget.current, 0.065);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(desiredPos.current) < 0.03 &&
      controlsRef.current.target.distanceTo(desiredTarget.current) < 0.03
    ) {
      isAnimating.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      minDistance={1.8}
      maxDistance={12}
      maxPolarAngle={Math.PI / 2 - 0.06}
      minPolarAngle={0.25}
      onStart={() => {
        // Let user take manual control immediately if they drag
        isAnimating.current = false;
      }}
    />
  );
}

function PedestalExhibit({
  product,
  index,
  selected,
  onSelect,
  reducedMotion,
}: {
  product: Product;
  index: number;
  selected: boolean;
  onSelect: () => void;
  reducedMotion: boolean;
}) {
  const layout = PEDESTAL_LAYOUT[index];
  const itemRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (!itemRef.current || reducedMotion) return;
    const t = state.clock.getElapsedTime();
    itemRef.current.rotation.y = t * 0.25 + index * 0.8;
    itemRef.current.position.y =
      layout.yOffset + Math.sin(t * 1.4 + index) * 0.03;
  });

  return (
    <group position={layout.pos}>
      {/* Soft Overhead Gallery Spotlight */}
      <spotLight
        position={[0, 5.2, 0.6]}
        angle={0.42}
        penumbra={0.75}
        intensity={selected ? 2.2 : 1.1}
        castShadow
        color="#FFFDF7"
      />

      {/* Matte Concrete Architectural Pedestal */}
      <mesh
        position={[0, 0.55, 0]}
        castShadow
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <boxGeometry args={[1.18, 1.1, 1.18]} />
        <meshStandardMaterial
          color={selected ? "#E7E7DF" : hovered ? "#E2E2DA" : "#D8D7CE"}
          roughness={0.82}
          metalness={0.04}
        />
      </mesh>

      {/* Pedestal Top Chamfered Cap */}
      <mesh position={[0, 1.12, 0]} receiveShadow>
        <boxGeometry args={[1.22, 0.04, 1.22]} />
        <meshStandardMaterial color="#171A18" roughness={0.45} metalness={0.3} />
      </mesh>

      {/* Lime Highlight Collar when Selected or Hovered */}
      {(selected || hovered) && (
        <mesh position={[0, 1.145, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.48, 0.54, 48]} />
          <meshBasicMaterial color="#C8F169" side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* Product 3D Model */}
      <group
        ref={itemRef}
        position={[0, layout.yOffset, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        {renderProduct3DBySlug(product.slug, {
          highlighted: selected,
          scale: layout.scale,
        })}
      </group>

      {/* Crisp Floating Pedestal Plaque */}
      <Html position={[0, 0.58, 0.62]} center distanceFactor={8}>
        <button
          type="button"
          onClick={onSelect}
          className={`px-2.5 py-1 rounded-full text-[10px] font-bold whitespace-nowrap transition-all shadow-sm border ${
            selected
              ? "bg-charcoal text-lime border-charcoal scale-105"
              : "bg-white/95 text-charcoal border-borderNeutral hover:bg-ivory-100"
          }`}
        >
          {product.name.split(" ").slice(0, 3).join(" ")} · {formatPrice(product.price)}
        </button>
      </Html>
    </group>
  );
}

export default function ShowroomExperience({
  initialProducts,
}: {
  initialProducts: Product[];
}) {
  const { addToCart, products: contextProducts } = useMarketplace();
  const reducedMotion = useReducedMotion();

  const sourceList = initialProducts.length > 0 ? initialProducts : contextProducts;
  const exhibits = SHOWROOM_SLUGS.map((slug) =>
    sourceList.find((p) => p.slug === slug)
  ).filter((p): p is Product => Boolean(p));

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [resetTrigger, setResetTrigger] = useState(0);

  const selectedProduct =
    selectedIndex !== null ? exhibits[selectedIndex] ?? null : null;

  const handleReset = () => {
    setSelectedIndex(null);
    setResetTrigger((n) => n + 1);
  };

  const handlePrev = () => {
    setSelectedIndex((prev) =>
      prev === null ? 0 : (prev - 1 + exhibits.length) % exhibits.length
    );
  };

  const handleNext = () => {
    setSelectedIndex((prev) =>
      prev === null ? 0 : (prev + 1) % exhibits.length
    );
  };

  const webglFallback = (
    <div className="p-8 bg-ivory-100 rounded-brand-xl border border-borderNeutral space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-charcoal">
            Curated Flagship Collection (Standard Gallery Mode)
          </h3>
          <p className="text-xs text-muted mt-1">
            WebGL is unavailable on this device. Browse our 6 flagship exhibition items below.
          </p>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {exhibits.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-brand-lg border border-borderNeutral overflow-hidden flex flex-col"
          >
            <img
              src={item.thumbnail}
              alt={item.name}
              className="aspect-square w-full object-cover"
            />
            <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <h4 className="text-sm font-bold text-charcoal">{item.name}</h4>
                <p className="text-xs text-muted mt-1 line-clamp-2">
                  {item.shortDescription}
                </p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-borderNeutral">
                <span className="text-sm font-extrabold text-charcoal">
                  {formatPrice(item.price)}
                </span>
                <Link
                  href={`/products/${item.slug}`}
                  className="btn-primary py-1.5 px-3 text-xs"
                >
                  View Product
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="relative w-full h-[76vh] min-h-[540px] rounded-brand-xl overflow-hidden border border-borderNeutral shadow-card bg-[#F2F1EA]">
      <WebGLGuard fallback={webglFallback}>
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [0, 3.6, 8.2], fov: 42 }}
          gl={{ antialias: true, powerPreference: "high-performance" }}
          onPointerMissed={() => setSelectedIndex(null)}
        >
          <color attach="background" args={["#F2F1EA"]} />
          <fog attach="fog" args={["#F2F1EA", 10, 24]} />

          <ambientLight intensity={0.65} />
          <directionalLight position={[5, 8, 6]} intensity={1.1} castShadow />
          <Environment preset="studio" />

          {/* Architectural Exhibition Floor */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
            <planeGeometry args={[40, 40]} />
            <meshStandardMaterial color="#EAE8DF" roughness={0.88} metalness={0.02} />
          </mesh>

          {/* Matte Ivory Gallery Backdrop Wall */}
          <mesh position={[0, 4, -6.5]} receiveShadow>
            <planeGeometry args={[30, 9]} />
            <meshStandardMaterial color="#F7F6F0" roughness={0.92} />
          </mesh>

          <ContactShadows
            position={[0, 0.01, 0]}
            opacity={0.35}
            scale={18}
            blur={2.2}
            far={4}
          />

          {exhibits.map((prod, idx) => (
            <PedestalExhibit
              key={prod.id}
              product={prod}
              index={idx}
              selected={selectedIndex === idx}
              onSelect={() => setSelectedIndex(idx)}
              reducedMotion={reducedMotion}
            />
          ))}

          <ShowroomCameraRig
            selectedIdx={selectedIndex}
            resetTrigger={resetTrigger}
          />
        </Canvas>

        {/* Top Left Gallery Controls Hint */}
        <div className="absolute top-4 left-4 z-10 flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-borderNeutral text-[11px] font-semibold text-charcoal shadow-sm">
            <Box className="w-3.5 h-3.5 text-charcoal" />
            <span>Click any pedestal to inspect • Drag to orbit • Scroll to zoom</span>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-charcoal text-lime text-[11px] font-bold shadow-sm hover:bg-black transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset Camera</span>
          </button>
        </div>

        {/* Bottom Pedestal Navigation Bar */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-borderNeutral shadow-dropdown max-w-[95vw] overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={handlePrev}
            className="p-1.5 rounded-full hover:bg-ivory-200 text-charcoal transition-colors shrink-0"
            aria-label="Previous exhibit"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {exhibits.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition-all shrink-0 ${
                selectedIndex === idx
                  ? "bg-charcoal text-lime"
                  : "text-charcoal hover:bg-ivory-200"
              }`}
            >
              {idx + 1}. {item.name.split(" ").slice(0, 2).join(" ")}
            </button>
          ))}

          <button
            type="button"
            onClick={handleNext}
            className="p-1.5 rounded-full hover:bg-ivory-200 text-charcoal transition-colors shrink-0"
            aria-label="Next exhibit"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Premium Slide-Over Product Drawer */}
        {selectedProduct && (
          <div className="absolute top-4 right-4 bottom-16 sm:bottom-4 w-[calc(100%-2rem)] sm:w-96 z-20 bg-white/98 backdrop-blur-md rounded-brand-xl border border-borderNeutral shadow-drawer flex flex-col overflow-hidden">
            <div className="p-4 border-b border-borderNeutral flex items-center justify-between bg-ivory-50">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-charcoal" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-charcoal">
                  Showroom Exhibit
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedIndex(null)}
                className="p-1.5 rounded-lg hover:bg-ivory-200 text-muted hover:text-charcoal transition-colors"
                aria-label="Close product drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 flex-1 overflow-y-auto space-y-4">
              <div className="flex items-start gap-3">
                <img
                  src={selectedProduct.thumbnail}
                  alt={selectedProduct.name}
                  className="w-16 h-16 rounded-brand object-cover border border-borderNeutral shrink-0"
                />
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted block">
                    {selectedProduct.brand}
                  </span>
                  <h3 className="text-base font-bold text-charcoal leading-snug">
                    {selectedProduct.name}
                  </h3>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-lg font-extrabold text-charcoal">
                      {formatPrice(selectedProduct.price)}
                    </span>
                    {selectedProduct.originalPrice > selectedProduct.price && (
                      <span className="text-xs text-muted line-through">
                        {formatPrice(selectedProduct.originalPrice)}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <p className="text-xs text-muted leading-relaxed">
                {selectedProduct.shortDescription}
              </p>

              {/* Verified Specifications */}
              <div className="pt-3 border-t border-borderNeutral space-y-2">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-charcoal">
                  Technical Specifications
                </h4>
                <div className="space-y-1.5">
                  {Object.entries(selectedProduct.specs || {})
                    .slice(0, 4)
                    .map(([key, val]) => (
                      <div
                        key={key}
                        className="flex justify-between gap-3 text-[11px] py-1 border-b border-borderNeutral/60 last:border-b-0"
                      >
                        <span className="text-muted font-medium">{key}</span>
                        <span className="text-charcoal font-semibold text-right truncate max-w-[58%]">
                          {val}
                        </span>
                      </div>
                    ))}
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 pt-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>
                  {selectedProduct.inStock
                    ? `In Stock (${selectedProduct.stockCount} available)`
                    : "Currently Out of Stock"}
                </span>
              </div>
            </div>

            <div className="p-4 border-t border-borderNeutral bg-ivory-50 space-y-2">
              <button
                type="button"
                disabled={!selectedProduct.inStock}
                onClick={() => addToCart(selectedProduct, 1)}
                className="w-full btn-primary py-2.5 text-xs flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4 text-lime" />
                <span>Add to Cart — {formatPrice(selectedProduct.price)}</span>
              </button>
              <Link
                href={`/products/${selectedProduct.slug}`}
                className="w-full btn-secondary py-2.5 text-xs flex items-center justify-center gap-1.5"
              >
                <span>View Product Details</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}
      </WebGLGuard>
    </div>
  );
}
