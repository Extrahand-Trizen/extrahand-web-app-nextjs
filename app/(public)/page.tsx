import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { HeroSection } from "@/components/landing/HeroSection";
import { SocialProofBar } from "@/components/landing/SocialProofBar";
import { ServicesHourlySection } from "@/components/landing/ServicesHourlySection";

const WhyDifferentSection = dynamic(
   () => import("@/components/landing/WhyDifferentSection")
);

const LandingAuthRedirect = dynamic(() => import("./LandingAuthRedirect"));

const ServicesSection = dynamic(
   () => import("@/components/landing/ServicesSection")
);

const PartnerSection = dynamic(
   () => import("@/components/landing/PartnerSection")
);

const FinalCTASection = dynamic(
   () => import("@/components/landing/FinalCTASection")
);

const TestimonialsSection = dynamic(
   () => import("@/components/landing/TestimonialsSection")
);

const FAQSection = dynamic(() => import("@/components/landing/FAQSection"));
const LocationSelectorSection = dynamic(
   () => import("@/components/landing/LocationSelectorSection")
);

export const metadata: Metadata = {
   title: "ExtraHand – Book Home Services & Daily Essentials Online",
   description:
      "Book home cleaning, plumbing, electrical, AC repair and other services online with ExtraHand. Get transparent fixed prices, hourly help and daily essentials.",
   verification: {
      google: "tHgCYG0CEAgFmlXSEujUdvF3jSdZK8zDMUpuARfrF9Q",
   },
};

export default function LandingPage() {
   return (
      <>
         <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
               __html: JSON.stringify({
                  "@context": "https://schema.org",
                  "@type": "Organization",
                  name: "Extrahand",
                  url: `${process.env.NEXT_PUBLIC_APP_URL}/`,
                  logo: `${process.env.NEXT_PUBLIC_APP_URL}/logo.png`,
                  description:
                     "Book home cleaning, plumbing, electrical, AC repair and other services online with ExtraHand. Get transparent fixed prices, hourly help and daily essentials.",
                  contactPoint: {
                     "@type": "ContactPoint",
                     telephone: "+91-6281575094",
                     contactType: "customer support",
                     areaServed: "IN",
                     availableLanguage: ["English", "Telugu", "Hindi"],
                  },
                  sameAs: [
                     "https://www.facebook.com/profile.php?id=61587931868799",
                     "https://www.instagram.com/extrahand.in/",
                     "https://x.com/Extrahand278722",
                     "https://www.linkedin.com/company/112403995/admin/dashboard/",
                  ],
               }),
            }}
         />
         <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
               __html: JSON.stringify({
                  "@context": "https://schema.org",
                  "@type": "FAQPage",
                  mainEntity: [
                     {
                        "@type": "Question",
                        name: "What is ExtraHand?",
                        acceptedAnswer: {
                           "@type": "Answer",
                           text: "ExtraHand is a local services marketplace that connects customers with verified professionals for home, office, maintenance, repair, and cleaning services.",
                        },
                     },
                     {
                        "@type": "Question",
                        name: "How does Choose Your Budget work?",
                        acceptedAnswer: {
                           "@type": "Answer",
                           text: "Customers post a requirement and set their preferred budget. Verified service providers send offers, and customers choose the best one.",
                        },
                     },
                     {
                        "@type": "Question",
                        name: "What is Instant Service?",
                        acceptedAnswer: {
                           "@type": "Answer",
                           text: "Instant Service allows customers to book services immediately at fixed prices. A verified professional is assigned automatically.",
                        },
                     },
                     {
                        "@type": "Question",
                        name: "Are service providers verified?",
                        acceptedAnswer: {
                           "@type": "Answer",
                           text: "Yes. Service providers go through a verification process before joining the platform.",
                        },
                     },
                     {
                        "@type": "Question",
                        name: "Can I compare multiple offers?",
                        acceptedAnswer: {
                           "@type": "Answer",
                           text: "Yes. The Choose Your Budget model allows customers to compare offers from different professionals.",
                        },
                     },
                     {
                        "@type": "Question",
                        name: "Can I book emergency services?",
                        acceptedAnswer: {
                           "@type": "Answer",
                           text: "Yes. Instant Service is designed for faster booking and urgent requirements.",
                        },
                     },
                  ],
               }),
            }}
         />
         <LandingAuthRedirect />
         <div style={{ minHeight: "100vh", position: "relative" }}>
            <HeroSection />
            <SocialProofBar />
            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
               <div className="grid grid-cols-1 gap-8 xl:grid-cols-[1.05fr_1fr]">
                  <ServicesSection />
                  <PartnerSection />
               </div>
            </div>
               <ServicesHourlySection />
            <div
               aria-label="Why ExtraHand is different"
               className="scroll-mt-28"
               data-home-tab-step
               role="region"
               tabIndex={-1}
            >
               <WhyDifferentSection />
            </div>
            <LocationSelectorSection />
            <TestimonialsSection />
            <div
               aria-label="Frequently asked questions"
               className="scroll-mt-28"
               data-home-tab-step
               role="region"
               tabIndex={-1}
            >
               <FAQSection />
            </div>
            <FinalCTASection />
         </div>
      </>
   );
}
