"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  RotateCcw,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Box,
  Move3d,
} from "lucide-react";

declare global {
  namespace JSX {
    interface IntrinsicElements {
      "model-viewer": React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          src?: string;
          poster?: string;
          alt?: string;
          "camera-controls"?: boolean;
          "auto-rotate"?: boolean;
          "auto-rotate-delay"?: string | number;
          "rotation-per-second"?: string;
          "shadow-intensity"?: string | number;
          "shadow-softness"?: string | number;
          exposure?: string | number;
          "environment-image"?: string;
          "touch-action"?: string;
          "camera-orbit"?: string;
          "min-camera-orbit"?: string;
          "max-camera-orbit"?: string;
          "field-of-view"?: string;
          "interaction-prompt"?: string;
          loading?: string;
          ar?: boolean;
        },
        HTMLElement
      >;
    }
  }
}

interface Product3DViewerProps {
  modelUrl: string;
  poster: string;
  alt: string;
}

const DEFAULT_ORBIT = "35deg 75deg 105%";
const DEFAULT_FOV = "auto";

export default function Product3DViewer({
  modelUrl,
  poster,
  alt,
}: Product3DViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<any>(null);

  const [scriptReady, setScriptReady] = useState(false);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [canFullscreen, setCanFullscreen] = useState(false);

  // Lazy-load @google/model-viewer ONLY when this component mounts
  useEffect(() => {
    let mounted = true;
    setCanFullscreen(
      typeof document !== "undefined" && Boolean(document.fullscreenEnabled)
    );

    import("@google/model-viewer")
      .then(() => {
        if (mounted) setScriptReady(true);
      })
      .catch(() => {
        if (mounted) setLoadError(true);
      });

    return () => {
      mounted = false;
    };
  }, []);

  // Attach model-viewer load & error events
  useEffect(() => {
    const el = viewerRef.current;
    if (!el || !scriptReady) return;

    const handleLoad = () => {
      setModelLoaded(true);
      setLoadError(false);
    };
    const handleError = () => {
      setLoadError(true);
    };

    el.addEventListener("load", handleLoad);
    el.addEventListener("error", handleError);
    return () => {
      el.removeEventListener("load", handleLoad);
      el.removeEventListener("error", handleError);
    };
  }, [scriptReady, modelUrl]);

  // Listen for fullscreen exit via Escape key
  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  const handleResetView = () => {
    const el = viewerRef.current;
    if (!el) return;
    el.cameraOrbit = DEFAULT_ORBIT;
    el.fieldOfView = DEFAULT_FOV;
    if (typeof el.jumpCameraToGoal === "function") {
      el.jumpCameraToGoal();
    }
  };

  const handleZoom = (delta: number) => {
    const el = viewerRef.current;
    if (!el) return;
    if (typeof el.zoom === "function") {
      el.zoom(delta);
    }
  };

  const handleToggleFullscreen = async () => {
    const container = containerRef.current;
    if (!container) return;
    try {
      if (!document.fullscreenElement) {
        await container.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore if blocked by browser policy
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full min-h-[380px] bg-gradient-to-br from-ivory-50 via-white to-ivory-200 flex items-center justify-center select-none overflow-hidden"
    >
      {/* Top Left Interactive Hint Badge */}
      <div className="absolute top-4 left-4 z-20 flex items-center gap-2 px-3 py-1.5 rounded-full bg-charcoal/90 backdrop-blur-md text-white text-[11px] font-semibold shadow-sm pointer-events-none">
        <Move3d className="w-3.5 h-3.5 text-lime" />
        <span>Drag to rotate 360° • Scroll / Pinch to zoom</span>
      </div>

      {/* Loading Indicator */}
      {(!scriptReady || !modelLoaded) && !loadError && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-ivory-50/90 backdrop-blur-xs gap-3">
          <div className="w-11 h-11 rounded-full border-2 border-charcoal/20 border-t-charcoal animate-spin flex items-center justify-center">
            <Box className="w-4 h-4 text-charcoal" />
          </div>
          <p className="text-xs font-semibold text-charcoal tracking-wide">
            Initializing 360° 3D Studio...
          </p>
        </div>
      )}

      {/* Error Fallback */}
      {loadError && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-ivory-100 p-6 text-center gap-2">
          <Box className="w-8 h-8 text-muted" />
          <p className="text-xs font-bold text-charcoal">
            Unable to load 3D model in this browser context
          </p>
          <p className="text-[11px] text-muted max-w-xs">
            Please switch back to Photos view to inspect high-resolution product imagery.
          </p>
        </div>
      )}

      {/* Google <model-viewer> Web Component */}
      {scriptReady && (
        <model-viewer
          ref={viewerRef}
          src={modelUrl}
          poster={poster}
          alt={`3D interactive model of ${alt}`}
          camera-controls
          auto-rotate={autoRotate ? true : undefined}
          auto-rotate-delay={0}
          rotation-per-second="22deg"
          shadow-intensity="1.1"
          shadow-softness="0.8"
          exposure="1.05"
          environment-image="neutral"
          touch-action="pan-y"
          camera-orbit={DEFAULT_ORBIT}
          min-camera-orbit="auto 15deg auto"
          max-camera-orbit="auto 165deg auto"
          interaction-prompt="auto"
          className="w-full h-full min-h-[380px] outline-none"
          style={{ width: "100%", height: "100%", backgroundColor: "transparent" }}
        />
      )}

      {/* Bottom Interactive Control Dock */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-borderNeutral shadow-dropdown">
        <button
          type="button"
          onClick={() => setAutoRotate((prev) => !prev)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all ${
            autoRotate
              ? "bg-charcoal text-lime"
              : "text-charcoal hover:bg-ivory-200"
          }`}
          title={autoRotate ? "Pause auto-rotation" : "Enable auto-rotation"}
          aria-label={autoRotate ? "Pause auto-rotation" : "Enable auto-rotation"}
        >
          {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">{autoRotate ? "Rotating" : "Auto-Rotate"}</span>
        </button>

        <div className="w-px h-4 bg-borderNeutral" />

        <button
          type="button"
          onClick={() => handleZoom(2)}
          className="p-1.5 rounded-full text-charcoal hover:bg-ivory-200 transition-colors"
          title="Zoom in"
          aria-label="Zoom in"
        >
          <ZoomIn className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => handleZoom(-2)}
          className="p-1.5 rounded-full text-charcoal hover:bg-ivory-200 transition-colors"
          title="Zoom out"
          aria-label="Zoom out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={handleResetView}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-semibold text-charcoal hover:bg-ivory-200 transition-colors"
          title="Reset viewing angle"
          aria-label="Reset viewing angle"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>

        {canFullscreen && (
          <>
            <div className="w-px h-4 bg-borderNeutral" />
            <button
              type="button"
              onClick={handleToggleFullscreen}
              className="p-1.5 rounded-full text-charcoal hover:bg-ivory-200 transition-colors"
              title={isFullscreen ? "Exit fullscreen" : "View in fullscreen"}
              aria-label={isFullscreen ? "Exit fullscreen" : "View in fullscreen"}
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
    </div>
  );
}
