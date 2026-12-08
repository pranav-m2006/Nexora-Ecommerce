import React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

const AtelierExperience = dynamic(
  () => import("@/components/three/AtelierExperience"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[72vh] min-h-[520px] rounded-brand-xl border border-borderNeutral bg-ivory-100 flex flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 rounded-full border-2 border-charcoal/20 border-t-charcoal animate-spin" />
        <p className="text-xs font-semibold text-charcoal">
          Initializing ATELIER STUDIO...
        </p>
      </div>
    ),
  }
);

export const metadata = {
  title: "Atelier Studio | Live 3D Material Customizer | NEXORA",
  description:
    "Inspect Brushed Titanium, Forged Carbon, Smoked Oak, and Matte Obsidian finishes in real-time 3D studio lighting.",
};

export default function AtelierPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-borderNeutral pb-5">
        <div className="space-y-1.5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-charcoal transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Marketplace</span>
          </Link>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-charcoal tracking-tight">
              ATELIER STUDIO
            </h1>
            <span className="badge-lime text-[10px] font-bold">Live PBR</span>
          </div>
          <p className="text-xs sm:text-sm text-muted max-w-2xl">
            Switch between NEXORA&apos;s signature materials in real time. Rotate 360°, zoom into surface grain, and inspect live studio reflections.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/showroom" className="btn-secondary text-xs py-2 px-4">
            3D Showroom
          </Link>
          <Link href="/setup" className="btn-secondary text-xs py-2 px-4">
            3D Desk Setup
          </Link>
        </div>
      </div>

      <AtelierExperience />
    </div>
  );
}
