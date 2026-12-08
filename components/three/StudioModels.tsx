"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { RoundedBox } from "@react-three/drei";
import {
  AtelierFinishId,
  buildAtelierMaterialTextures,
  createAcousticMeshTexture,
  createOledScreenTexture,
} from "./pbr-textures";

interface ModelProps {
  highlighted?: boolean;
  scale?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
}

function HighlightRing({
  active,
  radius = 0.85,
  y = -0.02,
}: {
  active?: boolean;
  radius?: number;
  y?: number;
}) {
  if (!active) return null;
  return (
    <mesh position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[radius * 0.9, radius, 64]} />
      <meshBasicMaterial color="#C8F169" side={THREE.DoubleSide} />
    </mesh>
  );
}

/** 1. Nexora Phone 1 Minimalist Titanium Flagship */
export function PhoneFlagship3D({
  highlighted,
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: ModelProps) {
  const screenTex = useMemo(() => createOledScreenTexture(), []);
  const titaniumMat = useMemo(() => buildAtelierMaterialTextures("brushed-titanium"), []);

  useEffect(() => {
    return () => {
      screenTex.dispose();
      titaniumMat.map.dispose();
      titaniumMat.roughnessMap.dispose();
      titaniumMat.bumpMap.dispose();
    };
  }, [screenTex, titaniumMat]);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Brushed Titanium Unibody */}
      <RoundedBox args={[0.74, 1.52, 0.08]} radius={0.06} smoothness={6} castShadow receiveShadow>
        <meshPhysicalMaterial
          map={titaniumMat.map}
          roughnessMap={titaniumMat.roughnessMap}
          bumpMap={titaniumMat.bumpMap}
          bumpScale={0.003}
          color={highlighted ? "#D7F88C" : "#C5C8C4"}
          metalness={0.92}
          roughness={0.26}
          clearcoat={0.2}
        />
      </RoundedBox>

      {/* OLED Display Front */}
      <RoundedBox args={[0.68, 1.46, 0.014]} radius={0.045} smoothness={4} position={[0, 0, 0.038]}>
        <meshPhysicalMaterial
          map={screenTex}
          roughness={0.08}
          metalness={0.1}
          clearcoat={0.95}
          clearcoatRoughness={0.06}
        />
      </RoundedBox>

      {/* Rear Sapphire Camera Island */}
      <RoundedBox
        args={[0.28, 0.28, 0.024]}
        radius={0.04}
        smoothness={4}
        position={[-0.17, 0.52, -0.046]}
        castShadow
      >
        <meshPhysicalMaterial color="#171A18" metalness={0.4} roughness={0.2} clearcoat={0.8} />
      </RoundedBox>

      {/* Dual Optical Camera Rings */}
      {[
        [-0.22, 0.58],
        [-0.12, 0.46],
      ].map(([lx, ly], idx) => (
        <group key={idx} position={[lx, ly, -0.058]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.054, 0.054, 0.022, 32]} />
            <meshStandardMaterial color="#B5B8B4" metalness={0.95} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0, -0.008]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.038, 0.038, 0.012, 32]} />
            <meshPhysicalMaterial color="#06080A" metalness={0.1} roughness={0.05} clearcoat={1} />
          </mesh>
        </group>
      ))}

      {/* Tactile Lime Action Key */}
      <RoundedBox args={[0.018, 0.14, 0.02]} radius={0.006} position={[0.375, 0.22, 0]}>
        <meshStandardMaterial color="#C8F169" metalness={0.3} roughness={0.35} />
      </RoundedBox>
      <HighlightRing active={highlighted} radius={0.62} y={-0.84} />
    </group>
  );
}

/** 2. Nexora Studio Pro Acoustic Headphones */
export function StudioHeadphones3D({
  highlighted,
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: ModelProps) {
  const titaniumMat = useMemo(() => buildAtelierMaterialTextures("brushed-titanium"), []);

  useEffect(() => {
    return () => {
      titaniumMat.map.dispose();
      titaniumMat.roughnessMap.dispose();
      titaniumMat.bumpMap.dispose();
    };
  }, [titaniumMat]);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Padded Headband Arch */}
      <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
        <torusGeometry args={[0.56, 0.052, 24, 64, Math.PI]} />
        <meshStandardMaterial color="#1A1D1B" roughness={0.62} metalness={0.12} />
      </mesh>
      {/* Inner Headband Cushion */}
      <mesh position={[0, 0.17, 0]}>
        <torusGeometry args={[0.515, 0.032, 16, 48, Math.PI]} />
        <meshStandardMaterial color="#2C302D" roughness={0.78} metalness={0.05} />
      </mesh>

      {/* Left & Right Slider Yokes + Earcups */}
      {([-1, 1] as const).map((side) => (
        <group key={side}>
          {/* Anodized Aluminum Yoke */}
          <RoundedBox
            args={[0.042, 0.34, 0.048]}
            radius={0.015}
            position={[side * 0.56, 0.04, 0]}
            castShadow
          >
            <meshStandardMaterial
              map={titaniumMat.map}
              color={highlighted ? "#D7F88C" : "#BFC3BE"}
              metalness={0.92}
              roughness={0.24}
            />
          </RoundedBox>

          {/* Outer Machined Earcup Shell */}
          <mesh
            position={[side * 0.52, -0.21, 0]}
            rotation={[0, 0, Math.PI / 2]}
            castShadow
            receiveShadow
          >
            <cylinderGeometry args={[0.25, 0.23, 0.13, 48]} />
            <meshPhysicalMaterial
              map={titaniumMat.map}
              roughnessMap={titaniumMat.roughnessMap}
              color={highlighted ? "#D7F88C" : "#C4C7C3"}
              metalness={0.9}
              roughness={0.28}
              clearcoat={0.25}
            />
          </mesh>

          {/* Acoustic Grille Trim Ring */}
          <mesh
            position={[side * 0.588, -0.21, 0]}
            rotation={[0, (side * Math.PI) / 2, 0]}
          >
            <torusGeometry args={[0.17, 0.01, 12, 48]} />
            <meshStandardMaterial color={highlighted ? "#C8F169" : "#171A18"} metalness={0.5} roughness={0.3} />
          </mesh>

          {/* Plush Lambskin Ear Cushion */}
          <mesh
            position={[side * 0.43, -0.21, 0]}
            rotation={[0, (side * Math.PI) / 2, 0]}
            castShadow
          >
            <torusGeometry args={[0.185, 0.068, 24, 48]} />
            <meshStandardMaterial color="#181A19" roughness={0.72} metalness={0.05} />
          </mesh>
        </group>
      ))}
      <HighlightRing active={highlighted} radius={0.78} y={-0.54} />
    </group>
  );
}

/** 3. Orbit Sculptural Ambient Smart Speaker */
export function AmbientSpeaker3D({
  highlighted,
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: ModelProps) {
  const fabricTex = useMemo(() => createAcousticMeshTexture(), []);

  useEffect(() => {
    return () => {
      fabricTex.dispose();
    };
  }, [fabricTex]);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Acoustic Woven Body */}
      <mesh position={[0, 0.02, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.38, 0.42, 0.92, 48]} />
        <meshStandardMaterial
          map={fabricTex}
          color={highlighted ? "#D7F88C" : "#FFFFFF"}
          roughness={0.85}
          metalness={0.08}
        />
      </mesh>
      {/* Brushed Titanium Base */}
      <mesh position={[0, -0.47, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.42, 0.43, 0.07, 48]} />
        <meshStandardMaterial color="#B9BCB8" metalness={0.92} roughness={0.25} />
      </mesh>
      {/* Capacitive Glass Top */}
      <mesh position={[0, 0.49, 0]} castShadow>
        <cylinderGeometry args={[0.36, 0.38, 0.03, 48]} />
        <meshPhysicalMaterial color="#141715" metalness={0.2} roughness={0.12} clearcoat={0.9} />
      </mesh>
      {/* Signature Lime LED Control Halo */}
      <mesh position={[0, 0.51, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.25, 0.012, 16, 64]} />
        <meshStandardMaterial
          color="#C8F169"
          emissive="#C8F169"
          emissiveIntensity={highlighted ? 1.4 : 0.7}
        />
      </mesh>
      <HighlightRing active={highlighted} radius={0.62} y={-0.53} />
    </group>
  );
}

/** 4. Kinesis Machined Aluminum 75% Mechanical Keyboard */
export function MechanicalKeyboard3D({
  highlighted,
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: ModelProps) {
  const keyPositions = useMemo(() => {
    const keys: Array<{ x: number; z: number; w: number; isEsc?: boolean; isSpace?: boolean }> = [];
    const rows = 5;
    for (let r = 0; r < rows; r++) {
      const z = -0.2 + r * 0.1;
      if (r === 4) {
        // Bottom row with Spacebar
        keys.push({ x: -0.58, z, w: 0.11 });
        keys.push({ x: -0.44, z, w: 0.11 });
        keys.push({ x: -0.02, z, w: 0.56, isSpace: true });
        keys.push({ x: 0.38, z, w: 0.11 });
        keys.push({ x: 0.54, z, w: 0.12 });
      } else {
        for (let c = 0; c < 13; c++) {
          const x = -0.58 + c * 0.095;
          keys.push({
            x,
            z,
            w: 0.078,
            isEsc: r === 0 && c === 0,
          });
        }
      }
    }
    return keys;
  }, []);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <group rotation={[0.08, 0, 0]}>
        {/* CNC Aluminum Frame */}
        <RoundedBox args={[1.42, 0.09, 0.62]} radius={0.025} smoothness={4} castShadow receiveShadow>
          <meshStandardMaterial
            color={highlighted ? "#D7F88C" : "#B8BBB7"}
            metalness={0.88}
            roughness={0.28}
          />
        </RoundedBox>
        {/* Recessed Switch Plate */}
        <RoundedBox args={[1.34, 0.03, 0.54]} radius={0.01} position={[0, 0.038, 0]}>
          <meshStandardMaterial color="#171A18" metalness={0.4} roughness={0.5} />
        </RoundedBox>
        {/* Individual Sculpted Keycaps */}
        {keyPositions.map((k, idx) => (
          <RoundedBox
            key={idx}
            args={[k.w, 0.038, 0.076]}
            radius={0.01}
            smoothness={2}
            position={[k.x, 0.068, k.z]}
            castShadow
          >
            <meshStandardMaterial
              color={k.isEsc ? "#C8F169" : k.isSpace ? "#232724" : "#F3F3EE"}
              roughness={0.42}
              metalness={0.05}
            />
          </RoundedBox>
        ))}
        {/* Machined Rotary Volume Knob */}
        <mesh position={[0.62, 0.07, -0.2]} castShadow>
          <cylinderGeometry args={[0.042, 0.042, 0.045, 28]} />
          <meshStandardMaterial color="#171A18" metalness={0.85} roughness={0.22} />
        </mesh>
      </group>
      <HighlightRing active={highlighted} radius={0.86} y={-0.08} />
    </group>
  );
}

/** 5. Apex Solid Walnut Motorized Standing Desk */
export function StandingDesk3D({
  highlighted,
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: ModelProps) {
  const walnutMat = useMemo(() => buildAtelierMaterialTextures("smoked-oak"), []);

  useEffect(() => {
    return () => {
      walnutMat.map.dispose();
      walnutMat.roughnessMap.dispose();
      walnutMat.bumpMap.dispose();
    };
  }, [walnutMat]);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Beveled Solid Walnut Tabletop */}
      <RoundedBox
        args={[2.8, 0.09, 1.35]}
        radius={0.025}
        smoothness={4}
        position={[0, 0.56, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          map={walnutMat.map}
          roughnessMap={walnutMat.roughnessMap}
          bumpMap={walnutMat.bumpMap}
          bumpScale={0.01}
          color={highlighted ? "#D7F88C" : "#FFFFFF"}
          roughness={0.62}
          metalness={0.05}
        />
      </RoundedBox>

      {/* Dual Telescoping Steel Columns + T-Feet */}
      {([-1, 1] as const).map((side) => (
        <group key={side} position={[side * 1.05, 0, 0]}>
          {/* Upper & Lower Column */}
          <RoundedBox args={[0.14, 1.06, 0.14]} radius={0.015} position={[0, 0.02, 0]} castShadow>
            <meshStandardMaterial color="#191C1A" metalness={0.6} roughness={0.42} />
          </RoundedBox>
          {/* Steel T-Foot */}
          <RoundedBox args={[0.14, 0.06, 1.08]} radius={0.02} position={[0, -0.52, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#2B302D" metalness={0.75} roughness={0.35} />
          </RoundedBox>
        </group>
      ))}

      {/* Structural Crossbar */}
      <RoundedBox args={[2.0, 0.06, 0.08]} radius={0.01} position={[0, 0.46, -0.2]} castShadow>
        <meshStandardMaterial color="#171A18" metalness={0.5} roughness={0.45} />
      </RoundedBox>

      <HighlightRing active={highlighted} radius={1.7} y={-0.55} />
    </group>
  );
}

/** 6. Aeris Solid Oak Sculptural Lounge Chair */
export function LoungeChair3D({
  highlighted,
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: ModelProps) {
  const oakMat = useMemo(() => buildAtelierMaterialTextures("smoked-oak"), []);

  useEffect(() => {
    return () => {
      oakMat.map.dispose();
      oakMat.roughnessMap.dispose();
      oakMat.bumpMap.dispose();
    };
  }, [oakMat]);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Sculpted Oak Seat Base */}
      <RoundedBox args={[0.92, 0.08, 0.86]} radius={0.03} position={[0, 0, 0]} castShadow receiveShadow>
        <meshStandardMaterial
          map={oakMat.map}
          bumpMap={oakMat.bumpMap}
          bumpScale={0.008}
          color={highlighted ? "#D7F88C" : "#D6BE9C"}
          roughness={0.64}
        />
      </RoundedBox>

      {/* Bouclé Ivory Seat Cushion */}
      <RoundedBox args={[0.84, 0.14, 0.78]} radius={0.055} smoothness={4} position={[0, 0.1, 0.02]} castShadow>
        <meshStandardMaterial color="#F2EFE7" roughness={0.9} metalness={0.02} />
      </RoundedBox>

      {/* Angled Oak Backrest Frame + Cushion */}
      <group position={[0, 0.42, -0.34]} rotation={[-0.2, 0, 0]}>
        <RoundedBox args={[0.88, 0.62, 0.07]} radius={0.03} castShadow receiveShadow>
          <meshStandardMaterial
            map={oakMat.map}
            color={highlighted ? "#D7F88C" : "#D6BE9C"}
            roughness={0.64}
          />
        </RoundedBox>
        <RoundedBox args={[0.78, 0.52, 0.11]} radius={0.045} position={[0, 0.01, 0.07]} castShadow>
          <meshStandardMaterial color="#F2EFE7" roughness={0.9} metalness={0.02} />
        </RoundedBox>
      </group>

      {/* 4 Tapered Angled Oak Legs */}
      {[
        [-0.38, 0.34, 0.08, -0.08],
        [0.38, 0.34, -0.08, -0.08],
        [-0.38, -0.34, 0.08, 0.08],
        [0.38, -0.34, -0.08, 0.08],
      ].map(([lx, lz, rz, rx], idx) => (
        <mesh
          key={idx}
          position={[lx, -0.28, lz]}
          rotation={[rx, 0, rz]}
          castShadow
          receiveShadow
        >
          <cylinderGeometry args={[0.036, 0.024, 0.56, 20]} />
          <meshStandardMaterial map={oakMat.map} color="#D6BE9C" roughness={0.65} />
        </mesh>
      ))}
      <HighlightRing active={highlighted} radius={0.78} y={-0.56} />
    </group>
  );
}

/** 7. Vanguard Titanium Automatic Chronograph */
export function TitaniumChronograph3D({
  highlighted,
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: ModelProps) {
  const titaniumMat = useMemo(() => buildAtelierMaterialTextures("brushed-titanium"), []);

  useEffect(() => {
    return () => {
      titaniumMat.map.dispose();
      titaniumMat.roughnessMap.dispose();
      titaniumMat.bumpMap.dispose();
    };
  }, [titaniumMat]);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Main Titanium Case */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.45, 0.45, 0.14, 48]} />
        <meshPhysicalMaterial
          map={titaniumMat.map}
          color={highlighted ? "#D7F88C" : "#C5C8C4"}
          metalness={0.94}
          roughness={0.24}
          clearcoat={0.25}
        />
      </mesh>
      {/* Tachymeter Bezel */}
      <mesh position={[0, 0, 0.072]}>
        <torusGeometry args={[0.41, 0.035, 16, 48]} />
        <meshStandardMaterial color="#171A18" metalness={0.5} roughness={0.22} />
      </mesh>
      {/* Obsidian Sunburst Dial */}
      <mesh position={[0, 0, 0.068]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.37, 0.37, 0.02, 48]} />
        <meshStandardMaterial color="#101311" metalness={0.45} roughness={0.32} />
      </mesh>
      {/* Luminous Hands */}
      <RoundedBox args={[0.024, 0.24, 0.012]} radius={0.004} position={[0, 0.09, 0.088]}>
        <meshStandardMaterial color="#C8F169" emissive="#C8F169" emissiveIntensity={0.35} />
      </RoundedBox>
      <RoundedBox
        args={[0.2, 0.018, 0.012]}
        radius={0.004}
        position={[0.08, 0, 0.088]}
        rotation={[0, 0, -0.3]}
      >
        <meshStandardMaterial color="#F8F8F4" metalness={0.4} roughness={0.2} />
      </RoundedBox>
      {/* Sapphire Crystal Cover */}
      <mesh position={[0, 0, 0.095]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.37, 0.37, 0.01, 48]} />
        <meshPhysicalMaterial
          color="#FFFFFF"
          transparent
          opacity={0.18}
          roughness={0.04}
          clearcoat={1}
        />
      </mesh>
      {/* Crown & Chronograph Pushers */}
      <mesh position={[0.48, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.048, 0.048, 0.07, 24]} />
        <meshStandardMaterial color="#C5C8C4" metalness={0.95} roughness={0.2} />
      </mesh>
      <mesh position={[0.44, 0.2, 0]} rotation={[0, 0, Math.PI / 2 - 0.4]}>
        <cylinderGeometry args={[0.028, 0.028, 0.06, 20]} />
        <meshStandardMaterial color="#C8F169" metalness={0.5} roughness={0.25} />
      </mesh>
      {/* Titanium Bracelet Links */}
      <RoundedBox args={[0.34, 0.56, 0.06]} radius={0.02} position={[0, 0.62, -0.02]} castShadow>
        <meshStandardMaterial map={titaniumMat.map} color="#BDC0BC" metalness={0.9} roughness={0.28} />
      </RoundedBox>
      <RoundedBox args={[0.34, 0.56, 0.06]} radius={0.02} position={[0, -0.62, -0.02]} castShadow>
        <meshStandardMaterial map={titaniumMat.map} color="#BDC0BC" metalness={0.9} roughness={0.28} />
      </RoundedBox>
      <HighlightRing active={highlighted} radius={0.75} y={-0.94} />
    </group>
  );
}

/** 8. Atelier Studio Sculptural Centerpiece (Material & Finish Customizer) */
export function AtelierSculpture3D({ finish }: { finish: AtelierFinishId }) {
  const matConfig = useMemo(() => buildAtelierMaterialTextures(finish), [finish]);

  useEffect(() => {
    return () => {
      matConfig.map.dispose();
      matConfig.roughnessMap.dispose();
      matConfig.bumpMap.dispose();
    };
  }, [matConfig]);

  return (
    <group>
      {/* Primary Precision-Chamfered Architectural Monolith Shell */}
      <RoundedBox args={[1.15, 1.55, 0.52]} radius={0.14} smoothness={8} castShadow receiveShadow>
        <meshPhysicalMaterial
          map={matConfig.map}
          roughnessMap={matConfig.roughnessMap}
          bumpMap={matConfig.bumpMap}
          bumpScale={matConfig.bumpScale}
          color={matConfig.color}
          metalness={matConfig.metalness}
          roughness={matConfig.roughness}
          clearcoat={matConfig.clearcoat}
          clearcoatRoughness={matConfig.clearcoatRoughness}
        />
      </RoundedBox>

      {/* Recessed Precision Acoustic / Optical Ring */}
      <mesh position={[0, 0.12, 0.27]} castShadow>
        <torusGeometry args={[0.32, 0.045, 32, 72]} />
        <meshPhysicalMaterial
          map={matConfig.map}
          roughnessMap={matConfig.roughnessMap}
          bumpMap={matConfig.bumpMap}
          bumpScale={matConfig.bumpScale}
          color={matConfig.color}
          metalness={matConfig.metalness}
          roughness={matConfig.roughness}
          clearcoat={matConfig.clearcoat}
        />
      </mesh>

      {/* Inner Sapphire Glass Optical Core */}
      <mesh position={[0, 0.12, 0.24]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.25, 0.25, 0.04, 48]} />
        <meshPhysicalMaterial
          color="#0D100E"
          metalness={0.2}
          roughness={0.06}
          clearcoat={1}
          clearcoatRoughness={0.04}
        />
      </mesh>

      {/* Signature Lime Precision Indicator */}
      <RoundedBox args={[0.42, 0.025, 0.03]} radius={0.01} position={[0, -0.45, 0.265]}>
        <meshStandardMaterial color="#C8F169" emissive="#C8F169" emissiveIntensity={0.45} />
      </RoundedBox>

      {/* Orbital Precision Stand Collar */}
      <mesh position={[0, -0.92, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.68, 0.74, 0.08, 64]} />
        <meshStandardMaterial color="#1C1F1D" metalness={0.6} roughness={0.35} />
      </mesh>
    </group>
  );
}

/** Map product slug to the matching high-detail 3D studio component */
export function renderProduct3DBySlug(
  slug: string,
  props: ModelProps
): React.ReactNode {
  switch (slug) {
    case "nexora-phone-1-titanium-flagship":
      return <PhoneFlagship3D {...props} />;
    case "nexora-studio-pro-headphones":
      return <StudioHeadphones3D {...props} />;
    case "orbit-smart-ambient-speaker":
      return <AmbientSpeaker3D {...props} />;
    case "kinesis-75-mechanical-keyboard":
      return <MechanicalKeyboard3D {...props} />;
    case "apex-motorized-ergonomic-standing-desk":
      return <StandingDesk3D {...props} />;
    case "aeris-sculptural-lounge-chair":
      return <LoungeChair3D {...props} />;
    case "vanguard-titanium-chronograph":
      return <TitaniumChronograph3D {...props} />;
    default:
      return <PhoneFlagship3D {...props} />;
  }
}
