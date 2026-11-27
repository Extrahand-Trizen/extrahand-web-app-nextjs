"use client";

import dynamic from "next/dynamic";

const HERO_CTA_LABELS = [
   "Book a Service",
   "Shop Daily Essentials",
   "Join as a Partner",
   "Select Your City or Location",
];

/** Matches the popular-tags row so lazy loading does not shift layout. */
function HeroSearchFormPlaceholder() {
   return (
      <div className="max-w-2xl mx-auto" aria-hidden="true">
         <div className="flex flex-wrap justify-center gap-3 min-h-[28px] md:min-h-[36px]">
            {HERO_CTA_LABELS.map((label) => (
               <span
                  key={label}
                  className="px-3 md:px-4 py-1 md:py-2 rounded-full bg-white/20 text-white backdrop-blur-md text-xs md:text-sm font-medium border border-white/30"
               >
                  {label}
               </span>
            ))}
         </div>
      </div>
   );
}

export const HeroSearchFormLazy = dynamic(
   () =>
      import("@/components/landing/HeroSearchForm").then((mod) => ({
         default: mod.HeroSearchForm,
      })),
   {
      ssr: false,
      loading: () => <HeroSearchFormPlaceholder />,
   }
);
