import React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { productRepo } from "@/lib/backend/db";
import { ArrowLeft, Sparkles } from "lucide-react";

const ShowroomExperience = dynamic(
  () => import("@/components/three/ShowroomExperience"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[76vh] min-h-[540px] rounded-brand-xl border border-borderNeutral bg-ivory-100 flex flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 rounded-full border-2 border-charcoal/20 border-t-charcoal animate-spin" />
        <p className="text-xs font-semibold text-charcoal">
          Entering NEXORA 3D Flagship Showroom...
        </p>
      </div>
    ),
  }
);

export const metadata = {
  title: "Virtual 3D Flagship Showroom | NEXORA",
  description:
    "Explore NEXORA's architectural exhibition gallery in interactive 3D. Inspect curated electronics and design objects.",
};

export default async function ShowroomPage() {
  const { products } = await productRepo.getAll({ limit: 50 });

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
              Virtual 3D Flagship Showroom
            </h1>
            <span className="badge-lime text-[10px] font-bold">6 Exhibits</span>
          </div>
          <p className="text-xs sm:text-sm text-muted max-w-2xl">
            Orbit our minimalist architectural gallery, click any pedestal to inspect live specifications, and add curated pieces directly to your bag.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/setup" className="btn-secondary text-xs py-2 px-4">
            3D Desk Setup
          </Link>
          <Link href="/atelier" className="btn-primary text-xs py-2 px-4 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-lime" />
            <span>Atelier Studio</span>
          </Link>
        </div>
      </div>

      <ShowroomExperience initialProducts={products} />
    </div>
  );
}
