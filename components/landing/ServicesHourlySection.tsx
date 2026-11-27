import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock3, Wrench } from "lucide-react";

export function ServicesHourlySection() {
   return (
      <section
         className="relative overflow-hidden border-y border-secondary-100 bg-[#fbfaf7] py-14 md:py-20"
         aria-label="Home services and hourly help"
      >
         <div className="pointer-events-none absolute left-[-6rem] top-[-8rem] size-[20rem] rounded-full bg-primary-100/40 blur-3xl" />
         <div className="pointer-events-none absolute bottom-[-10rem] right-[-6rem] size-[24rem] rounded-full bg-amber-100/40 blur-3xl" />

         <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-5 md:grid-cols-2 md:gap-6">
               <article className="group relative flex min-h-[560px] flex-col overflow-hidden rounded-[28px] border border-secondary-200/90 bg-white shadow-[0_18px_50px_-28px_rgba(17,24,39,0.28)] transition duration-300 hover:-translate-y-1 hover:border-primary-300 hover:shadow-[0_22px_55px_-24px_rgba(249,178,51,0.32)]">
                  <div className="relative h-80 shrink-0 bg-primary-50 sm:h-96">
                     <Image
                        src="/assets/Book-now/fullhouse-booknow.webp"
                        alt="Professional home service"
                        fill
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-contain"
                     />
                  </div>
                  <div className="relative flex flex-1 flex-col px-6 pb-6 pt-11 sm:px-8 sm:pb-8">
                     <div className="absolute left-6 top-0 inline-flex size-14 -translate-y-1/2 items-center justify-center rounded-2xl border border-primary-200 bg-white text-primary-600 shadow-md sm:left-8">
                        <Wrench className="size-7" strokeWidth={1.8} />
                     </div>
                     <h2 className="max-w-[470px] text-2xl font-black leading-tight tracking-tight text-secondary-950 sm:text-[2rem]">
                        Book Home Services at Transparent Fixed Prices
                     </h2>

                     <p className="mt-4 text-sm leading-7 text-secondary-600 sm:text-base">
                        Find professionals for cleaning, plumbing, electrical repairs, AC
                        servicing, painting, carpentry and other household needs through
                        ExtraHand.
                     </p>
                     <p className="mt-3 text-sm leading-7 text-secondary-600 sm:text-base">
                        Check the listed service price, review the service details, select an
                        available time slot and confirm your booking. The applicable price
                        and service scope should be clearly displayed before confirmation.
                     </p>

                     <div className="mt-auto flex flex-col items-start pt-6">
                        <Link
                           href="/book-now"
                           className="group/button inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary-500 px-5 py-3 text-sm font-bold text-white shadow-[0_10px_24px_-10px_rgba(249,178,51,0.85)] transition-all hover:bg-primary-600 sm:w-auto sm:self-start"
                        >
                           View Home Services
                           <ArrowRight className="size-4 transition-transform group-hover/button:translate-x-1" />
                        </Link>
                     </div>
                  </div>
               </article>

               <article className="group relative flex min-h-[560px] flex-col overflow-hidden rounded-[28px] border border-amber-200/90 bg-gradient-to-br from-[#fffaf0] via-white to-white shadow-[0_18px_50px_-28px_rgba(180,83,9,0.25)] transition duration-300 hover:-translate-y-1 hover:border-amber-300 hover:shadow-[0_22px_55px_-24px_rgba(249,178,51,0.35)]">
                  <div className="relative h-80 shrink-0 bg-amber-50 sm:h-96">
                     <Image
                        src="/assets/Book-now/hourly-based.png"
                        alt="Hourly home help"
                        fill
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-contain"
                     />
                  </div>
                  <div className="relative flex flex-1 flex-col px-6 pb-6 pt-11 sm:px-8 sm:pb-8">
                     <div className="absolute left-6 top-0 inline-flex size-14 -translate-y-1/2 items-center justify-center rounded-2xl border border-amber-200 bg-white text-amber-600 shadow-md sm:left-8">
                        <Clock3 className="size-7" strokeWidth={1.8} />
                     </div>
                     <h2 className="max-w-[470px] text-2xl font-black leading-tight tracking-tight text-secondary-950 sm:text-[2rem]">
                        Get Extra Help at Home by the Hour
                     </h2>

                     <p className="mt-4 text-sm leading-7 text-secondary-600 sm:text-base">
                        Need assistance with everyday household tasks? Book available home
                        helpers for hourly work such as cleaning assistance, organising and
                        other supported household activities.
                     </p>
                     <p className="mt-3 text-sm leading-7 text-secondary-600 sm:text-base">
                        Choose the available duration, review the hourly charges and confirm
                        your booking according to your requirements.
                     </p>

                     <div className="mt-auto flex flex-col items-start pt-6">
                        <Link
                           href="/book-now"
                           className="group/button inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary-500 px-5 py-3 text-sm font-bold text-white shadow-[0_10px_24px_-10px_rgba(249,178,51,0.85)] transition-all hover:bg-primary-600 sm:w-auto sm:self-start"
                        >
                           Book Hourly Help
                           <ArrowRight className="size-4 transition-transform group-hover/button:translate-x-1" />
                        </Link>
                     </div>
                  </div>
               </article>
            </div>
         </div>
      </section>
   );
}
