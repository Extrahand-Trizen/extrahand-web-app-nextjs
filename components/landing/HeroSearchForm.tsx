"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, MapPin, ShoppingCart, Store, Wrench } from "lucide-react";
import { redirectToAppStore } from "@/lib/utils/getAppStoreUrl";

const locationItems = [
   { name: "Hyderabad", href: "/locations/hyderabad" },
   { name: "Siddipet", href: "/locations/siddipet" },
   { name: "Mahabubnagar", href: "/locations/mahabubnagar" },
   { name: "Warangal", href: "/locations/warangal" },
   { name: "Karimnagar", href: "/locations/karimnagar" },
   { name: "Nalgonda", href: "/locations/nalgonda" },
   { name: "Nizamabad", href: "/locations/nizamabad" },
   { name: "Wanaparthy", href: "/locations/wanaparthy" },
   { name: "Sircilla", href: "/locations/sircilla" },
   { name: "Jadcherla", href: "/locations/jadcherla" },
];

export function HeroSearchForm() {
   const [isLocationsOpen, setIsLocationsOpen] = useState(false);
   const locationRef = useRef<HTMLDivElement>(null);

   useEffect(() => {
      if (!isLocationsOpen) return;

      const handlePointerDown = (event: MouseEvent) => {
         if (
            locationRef.current &&
            !locationRef.current.contains(event.target as Node)
         ) {
            setIsLocationsOpen(false);
         }
      };

      const handleKeyDown = (event: KeyboardEvent) => {
         if (event.key === "Escape") setIsLocationsOpen(false);
      };

      document.addEventListener("mousedown", handlePointerDown);
      document.addEventListener("keydown", handleKeyDown);
      return () => {
         document.removeEventListener("mousedown", handlePointerDown);
         document.removeEventListener("keydown", handleKeyDown);
      };
   }, [isLocationsOpen]);

   return (
      <div className="mx-auto max-w-3xl">
         <div className="flex flex-wrap justify-center gap-3">
            <Link
               href="/book-now"
               className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/20 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/30 md:text-base"
            >
               <Wrench className="size-5" aria-hidden="true" />
               Book a Service
            </Link>
            <button
               type="button"
               onClick={() => redirectToAppStore()}
               className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/20 px-5 py-2.5 text-sm font-semibold text-white shadow-sm backdrop-blur-md transition-colors hover:bg-white/30 md:text-base"
               aria-label="Shop daily essentials in the ExtraHand app"
            >
               <ShoppingCart className="size-5" aria-hidden="true" />
               Shop Daily Essentials
            </button>
            <Link
               href="/earn-money"
               className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/20 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/30 md:text-base"
            >
               <Store className="size-5" aria-hidden="true" />
               Join as a Partner
            </Link>
            <div ref={locationRef} className="relative">
               <button
                  type="button"
                  onClick={() => setIsLocationsOpen((open) => !open)}
                  className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/20 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/30 md:text-base"
                  aria-expanded={isLocationsOpen}
                  aria-haspopup="true"
               >
                  <MapPin className="size-5" aria-hidden="true" />
                  Select Your City or Location
                  <ChevronDown
                     className={`size-4 transition-transform ${
                        isLocationsOpen ? "rotate-180" : ""
                     }`}
                     aria-hidden="true"
                  />
               </button>

               {isLocationsOpen && (
                  <div className="absolute left-1/2 top-full z-50 mt-2 w-56 -translate-x-1/2 rounded-xl border border-secondary-200 bg-white p-2 text-left shadow-xl">
                     <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-secondary-400">
                        Our Locations
                     </div>
                     <div className="flex max-h-72 flex-col gap-1 overflow-y-auto">
                        {locationItems.map((location) => (
                           <Link
                              key={location.href}
                              href={location.href}
                              onClick={() => setIsLocationsOpen(false)}
                              className="block rounded-lg px-3 py-2 text-sm font-medium text-secondary-700 transition-colors hover:bg-secondary-50 hover:text-secondary-900"
                           >
                              {location.name}
                           </Link>
                        ))}
                     </div>
                  </div>
               )}
            </div>
         </div>
      </div>
   );
}
