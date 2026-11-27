 "use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, MapPin } from "lucide-react";
import { getAllCitySlugs, getCityBySlug } from "@/lib/data/cities";

function toSlug(value: string) {
   return value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
}

export default function LocationSelectorSection() {
   const router = useRouter();
   const cities = useMemo(
      () =>
         getAllCitySlugs()
            .map((slug) => getCityBySlug(slug))
            .filter((city) => city !== null),
      []
   );
   const [selectedCitySlug, setSelectedCitySlug] = useState("hyderabad");
   const selectedCity = getCityBySlug(selectedCitySlug);
   const areas =
      selectedCitySlug === "hyderabad"
         ? selectedCity?.neighborhoods ?? []
         : [];
   const [selectedArea, setSelectedArea] = useState(
      areas.length > 0 ? toSlug(areas[0]) : ""
   );

   const handleCityChange = (citySlug: string) => {
      setSelectedCitySlug(citySlug);
      const city = getCityBySlug(citySlug);
      setSelectedArea(
         citySlug === "hyderabad" && city?.neighborhoods?.length
            ? toSlug(city.neighborhoods[0])
            : ""
      );
   };

   const handleContinue = () => {
      if (selectedCitySlug === "hyderabad" && selectedArea) {
         router.push(`/locations/hyderabad/${selectedArea}`);
         return;
      }

      router.push(`/locations/${selectedCitySlug}`);
   };

   return (
      <section
         className="bg-white py-10 md:py-14"
         aria-labelledby="location-selector-heading"
      >
         <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl rounded-3xl border border-secondary-200/80 bg-white p-6 shadow-[0_18px_50px_-30px_rgba(17,24,39,0.28)] sm:p-8">
               <div className="mb-6 flex items-center gap-3">
                  <div className="flex size-11 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
                     <MapPin className="size-5" aria-hidden="true" />
                  </div>
                  <div>
                     <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary-700">
                        Available locations
                     </p>
                     <h2
                        id="location-selector-heading"
                        className="mt-1 text-2xl font-black tracking-tight text-secondary-950 sm:text-3xl"
                     >
                        Where do you need a service?
                     </h2>
                  </div>
               </div>

               <p className="mb-5 text-sm leading-6 text-secondary-600 sm:text-base">
                  Select your city to see available services in your area.
               </p>

               <div className="space-y-4">
                  <label className="block">
                     <span className="mb-2 block text-sm font-bold text-secondary-800">
                        Choose your city
                     </span>
                     <span className="relative block">
                        <select
                           value={selectedCitySlug}
                           onChange={(event) => handleCityChange(event.target.value)}
                           className="h-12 w-full appearance-none rounded-full border border-secondary-200 bg-white px-5 pr-12 text-sm font-semibold text-secondary-900 outline-none transition focus:border-primary-400 focus:ring-4 focus:ring-primary-100"
                        >
                           {cities.map((city) => (
                              <option key={city.slug} value={city.slug}>
                                 {city.name}
                              </option>
                           ))}
                        </select>
                        <ChevronDown
                           className="pointer-events-none absolute right-5 top-1/2 size-4 -translate-y-1/2 text-secondary-400"
                           aria-hidden="true"
                        />
                     </span>
                  </label>

                  {areas.length > 0 && (
                     <label className="block">
                        <span className="mb-2 block text-sm font-bold text-secondary-800">
                           Choose your area
                        </span>
                        <span className="relative block">
                           <select
                              value={selectedArea}
                              onChange={(event) => setSelectedArea(event.target.value)}
                              className="h-12 w-full appearance-none rounded-full border border-secondary-200 bg-white px-5 pr-12 text-sm font-semibold text-secondary-900 outline-none transition focus:border-primary-400 focus:ring-4 focus:ring-primary-100"
                           >
                              {areas.map((area) => (
                                 <option key={area} value={toSlug(area)}>
                                    {area}
                                 </option>
                              ))}
                           </select>
                           <ChevronDown
                              className="pointer-events-none absolute right-5 top-1/2 size-4 -translate-y-1/2 text-secondary-400"
                              aria-hidden="true"
                           />
                        </span>
                     </label>
                  )}

                  <button
                     type="button"
                     onClick={handleContinue}
                     className="relative z-10 mt-5 block h-12 w-full cursor-pointer rounded-full border-0 px-6 text-sm font-bold opacity-100 shadow-lg transition-colors hover:bg-primary-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary-200"
                     style={{ backgroundColor: "#f9b233", color: "#ffffff", WebkitTextFillColor: "#ffffff" }}
                  >
                     Continue
                  </button>
               </div>
            </div>
         </div>
      </section>
   );
}
