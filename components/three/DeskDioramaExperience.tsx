"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, OrbitControls, Html } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { Product } from "@/lib/types";
import { useMarketplace } from "@/lib/store/marketplace-context";
import { formatPrice } from "@/lib/utils";
import {
  AmbientSpeaker3D,
  LoungeChair3D,
  MechanicalKeyboard3D,
  PhoneFlagship3D,
  StandingDesk3D,
  StudioHeadphones3D,
} from "./StudioModels";
import WebGLGuard from "./WebGLGuard";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  PackageCheck,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";

const SETUP_ITEMS_META: Array<{
  slug: string;
  label: string;
  pos: [number, number, number];
  rot: [number, number, number];
  scale: number;
  hotspotPos: [number, number, number];
}> = [
  {
    slug: "apex-motorized-ergonomic-standing-desk",
    label: "Walnut Desk",
    pos: [0, 0, 0],
    rot: [0, 0, 0],
    scale: 1,
    hotspotPos: [1.15, 0.72, -0.45],
  },
  {
    slug: "kinesis-75-mechanical-keyboard",
    label: "75% Keyboard",
    pos: [0, 0.64, 0.22],
    rot: [0, 0, 0],
    scale: 0.48,
    hotspotPos: [0, 0.85, 0.22],
  },
  {
    slug: "orbit-smart-ambient-speaker",
    label: "Ambient Speaker",
    pos: [-1.02, 0.86, -0.25],
    rot: [0, 0.35, 0],
    scale: 0.48,
    hotspotPos: [-1.02, 1.25, -0.25],
  },
  {
    slug: "nexora-phone-1-titanium-flagship",
    label: "Titanium Phone",
    pos: [0.92, 0.86, 0.14],
    rot: [-0.25, -0.4, 0],
    scale: 0.32,
    hotspotPos: [0.92, 1.22, 0.14],
  },
  {
    slug: "nexora-studio-pro-headphones",
    label: "Studio Headphones",
    pos: [-0.62, 0.72, 0.25],
    rot: [Math.PI / 2 - 0.12, 0.3, 0],
    scale: 0.34,
    hotspotPos: [-0.62, 0.96, 0.25],
  },
  {
    slug: "aeris-sculptural-lounge-chair",
    label: "Oak Chair",
    pos: [0.15, 0.02, 1.38],
    rot: [0, Math.PI + 0.22, 0],
    scale: 0.96,
    hotspotPos: [0.15, 0.95, 1.38],
  },
];

export default function DeskDioramaExperience({
  initialProducts,
}: {
  initialProducts: Product[];
}) {
  const {
    products: contextProducts,
    cart,
    addToCart,
    showToast,
  } = useMarketplace();
  const controlsRef = useRef<OrbitControlsImpl>(null);

  const sourceList = initialProducts.length > 0 ? initialProducts : contextProducts;

  const setupProducts = useMemo(() => {
    return SETUP_ITEMS_META.map((meta) => ({
      meta,
      product: sourceList.find((p) => p.slug === meta.slug),
    })).filter((entry): entry is { meta: typeof SETUP_ITEMS_META[number]; product: Product } =>
      Boolean(entry.product)
    );
  }, [sourceList]);

  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [setupAdded, setSetupAdded] = useState(false);

  const selectedEntry = useMemo(
    () => setupProducts.find((e) => e.product.slug === selectedSlug) ?? null,
    [setupProducts, selectedSlug]
  );

  const inStockSetupProducts = setupProducts.filter(
    (e) => e.product.inStock && e.product.stockCount > 0
  );

  const totalSetupPrice = inStockSetupProducts.reduce(
    (sum, e) => sum + e.product.price,
    0
  );

  const handleResetCamera = () => {
    if (controlsRef.current) {
      controlsRef.current.object.position.set(2.9, 2.35, 3.8);
      controlsRef.current.target.set(0, 0.45, 0.25);
      controlsRef.current.update();
    }
  };

  const handleBuyCompleteSetup = () => {
    if (inStockSetupProducts.length === 0) {
      showToast("No setup products are currently in stock.", "warn");
      return;
    }

    let addedCount = 0;
    let skippedCount = 0;

    for (const { product } of setupProducts) {
      if (!product.inStock || product.stockCount <= 0) {
        skippedCount += 1;
        continue;
      }
      const alreadyInCart = cart.some((c) => c.product.id === product.id);
      if (!alreadyInCart) {
        addToCart(product, 1);
        addedCount += 1;
      }
    }

    if (addedCount > 0) {
      setSetupAdded(true);
      showToast(
        skippedCount > 0
          ? `Added ${addedCount} available setup items (${skippedCount} out of stock).`
          : `Added complete ${addedCount}-piece workspace setup to your bag!`,
        "success"
      );
    } else {
      showToast("All available setup items are already in your cart.", "info");
    }
  };

  const renderDioramaMesh = (slug: string, highlighted: boolean, meta: typeof SETUP_ITEMS_META[number]) => {
    const common = {
      highlighted,
      scale: meta.scale,
      position: meta.pos,
      rotation: meta.rot,
    };
    switch (slug) {
      case "apex-motorized-ergonomic-standing-desk":
        return <StandingDesk3D {...common} />;
      case "kinesis-75-mechanical-keyboard":
        return <MechanicalKeyboard3D {...common} />;
      case "orbit-smart-ambient-speaker":
        return <AmbientSpeaker3D {...common} />;
      case "nexora-phone-1-titanium-flagship":
        return <PhoneFlagship3D {...common} />;
      case "nexora-studio-pro-headphones":
        return <StudioHeadphones3D {...common} />;
      case "aeris-sculptural-lounge-chair":
        return <LoungeChair3D {...common} />;
      default:
        return null;
    }
  };

  const webglFallback = (
    <div className="p-6 bg-ivory-100 rounded-brand-xl border border-borderNeutral grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {setupProducts.map(({ product }) => (
        <div
          key={product.id}
          className="bg-white rounded-brand-lg border border-borderNeutral p-4 flex items-center gap-3"
        >
          <img
            src={product.thumbnail}
            alt={product.name}
            className="w-16 h-16 rounded-md object-cover shrink-0"
          />
          <div className="min-w-0 flex-1">
            <h4 className="text-xs font-bold text-charcoal truncate">{product.name}</h4>
            <p className="text-xs font-extrabold text-charcoal mt-0.5">
              {formatPrice(product.price)}
            </p>
            <button
              type="button"
              onClick={() => addToCart(product, 1)}
              className="mt-2 text-[11px] font-bold text-charcoal underline"
            >
              Add to Cart
            </button>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Left: Interactive 3D Workspace Diorama */}
      <div className="lg:col-span-8 relative min-h-[520px] h-[72vh] rounded-brand-xl overflow-hidden border border-borderNeutral shadow-card bg-[#EFECE3]">
        <WebGLGuard fallback={webglFallback}>
          <Canvas
            shadows
            dpr={[1, 2]}
            camera={{ position: [2.9, 2.35, 3.8], fov: 40 }}
            gl={{ antialias: true, powerPreference: "high-performance" }}
            onPointerMissed={() => setSelectedSlug(null)}
          >
            <color attach="background" args={["#EFECE3"]} />
            <ambientLight intensity={0.65} />
            <directionalLight
              position={[4, 7, 5]}
              intensity={1.35}
              castShadow
              shadow-mapSize={[1024, 1024]}
            />
            <Environment preset="apartment" />

            {/* Studio Architectural Floor & Subtle Back Wall */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.55, 0]} receiveShadow>
              <planeGeometry args={[24, 24]} />
              <meshStandardMaterial color="#E5E1D6" roughness={0.9} />
            </mesh>
            <mesh position={[0, 2.4, -2.1]} receiveShadow>
              <planeGeometry args={[20, 7]} />
              <meshStandardMaterial color="#F6F4EC" roughness={0.92} />
            </mesh>

            {/* Minimalist Woven Wool Desk Rug */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.542, 0.5]} receiveShadow>
              <planeGeometry args={[4.4, 3.4]} />
              <meshStandardMaterial color="#D8D4C8" roughness={0.96} />
            </mesh>

            <ContactShadows
              position={[0, -0.54, 0]}
              opacity={0.38}
              scale={10}
              blur={2}
              far={3}
            />

            {setupProducts.map(({ meta, product }) => {
              const isSelected = selectedSlug === product.slug;
              return (
                <group
                  key={product.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedSlug(product.slug);
                  }}
                >
                  {renderDioramaMesh(product.slug, isSelected, meta)}

                  {/* Clickable Diorama Hotspot */}
                  <Html position={meta.hotspotPos} center distanceFactor={6}>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedSlug(product.slug);
                      }}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap transition-all shadow-sm border flex items-center gap-1 ${
                        isSelected
                          ? "bg-charcoal text-lime border-charcoal scale-110"
                          : "bg-white/90 text-charcoal border-borderNeutral hover:bg-lime hover:border-lime"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isSelected ? "bg-lime" : "bg-charcoal"
                        }`}
                      />
                      <span>{meta.label}</span>
                    </button>
                  </Html>
                </group>
              );
            })}

            <OrbitControls
              ref={controlsRef}
              makeDefault
              enableDamping
              dampingFactor={0.07}
              target={[0, 0.45, 0.25]}
              minDistance={1.8}
              maxDistance={8.5}
              maxPolarAngle={Math.PI / 2 - 0.06}
            />
          </Canvas>

          {/* Top Left Camera Controls */}
          <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetCamera}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-borderNeutral text-[11px] font-semibold text-charcoal shadow-sm hover:bg-ivory-100"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset View</span>
            </button>
          </div>

          {/* Floating Selected Item Inspection Card */}
          {selectedEntry && (
            <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:w-80 z-20 bg-white/98 backdrop-blur-md rounded-brand-xl border-2 border-lime shadow-dropdown p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={selectedEntry.product.thumbnail}
                    alt={selectedEntry.product.name}
                    className="w-12 h-12 rounded-md object-cover border border-borderNeutral shrink-0"
                  />
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-charcoal leading-tight truncate">
                      {selectedEntry.product.name}
                    </h4>
                    <p className="text-sm font-extrabold text-charcoal mt-0.5">
                      {formatPrice(selectedEntry.product.price)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedSlug(null)}
                  className="p-1 text-muted hover:text-charcoal"
                  aria-label="Close highlight"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-[11px] text-muted leading-relaxed line-clamp-2">
                {selectedEntry.product.shortDescription}
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={!selectedEntry.product.inStock}
                  onClick={() => addToCart(selectedEntry.product, 1)}
                  className="flex-1 btn-primary py-2 text-xs flex items-center justify-center gap-1.5"
                >
                  <ShoppingBag className="w-3.5 h-3.5 text-lime" />
                  <span>
                    {selectedEntry.product.inStock ? "Add to Cart" : "Out of Stock"}
                  </span>
                </button>
                <Link
                  href={`/products/${selectedEntry.product.slug}`}
                  className="btn-secondary py-2 px-3 text-xs flex items-center gap-1"
                >
                  <span>View Details</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          )}
        </WebGLGuard>
      </div>

      {/* Right: Setup Manifest & "BUY THE COMPLETE SETUP" */}
      <div className="lg:col-span-4 bg-white rounded-brand-xl border border-borderNeutral shadow-card p-6 flex flex-col justify-between space-y-5">
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-borderNeutral pb-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted block">
                Curated Workspace
              </span>
              <h2 className="text-lg font-extrabold text-charcoal">
                Architect&apos;s Desk Setup
              </h2>
            </div>
            <span className="badge-lime text-[10px] font-bold">
              {setupProducts.length} Pieces
            </span>
          </div>

          <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
            {setupProducts.map(({ meta, product }) => {
              const isSelected = selectedSlug === product.slug;
              const isInBag = cart.some((c) => c.product.id === product.id);
              return (
                <div
                  key={product.id}
                  onClick={() => setSelectedSlug(product.slug)}
                  className={`p-3 rounded-brand-lg border transition-all cursor-pointer flex items-center gap-3 ${
                    isSelected
                      ? "border-charcoal bg-lime/15 shadow-2xs"
                      : "border-borderNeutral hover:border-charcoal/40 bg-ivory-50"
                  }`}
                >
                  <img
                    src={product.thumbnail}
                    alt={product.name}
                    className="w-11 h-11 rounded-md object-cover border border-borderNeutral shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-charcoal truncate">
                        {meta.label}
                      </span>
                      {isInBag && (
                        <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-full">
                          <Check className="w-2.5 h-2.5" />
                          In Bag
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-muted truncate">{product.name}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-extrabold text-charcoal block">
                      {formatPrice(product.price)}
                    </span>
                    <span
                      className={`text-[10px] font-medium ${
                        product.inStock ? "text-emerald-700" : "text-rose-600"
                      }`}
                    >
                      {product.inStock ? "In Stock" : "Sold Out"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="pt-4 border-t border-borderNeutral space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted font-medium">
              Complete Setup ({inStockSetupProducts.length} available items)
            </span>
            <span className="text-xl font-extrabold text-charcoal">
              {formatPrice(totalSetupPrice)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleBuyCompleteSetup}
            className="w-full btn-accent py-3.5 text-xs font-extrabold flex items-center justify-center gap-2 shadow-sm"
          >
            {setupAdded ? (
              <>
                <PackageCheck className="w-4 h-4" />
                <span>COMPLETE SETUP ADDED TO BAG</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>BUY THE COMPLETE SETUP</span>
              </>
            )}
          </button>

          <div className="flex items-center justify-center gap-1.5 text-[11px] text-muted">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Qualifies for complimentary Carbon-0 Priority Freight</span>
          </div>
        </div>
      </div>
    </div>
  );
}
