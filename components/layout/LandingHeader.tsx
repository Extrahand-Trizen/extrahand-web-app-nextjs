/**
 * Header Component - Clean, conversion-focused navigation
 *
 * Design principles:
 * - Single dominant CTA: "Post a Task"
 * - Clear navigation hierarchy
 * - Mobile-first responsive
 * - Sticky with blur backdrop
 */

"use client";

import React, {
   useState,
   useEffect,
   useRef,
   useCallback,
   useMemo,
} from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
   Menu,
   X,
   ChevronDown,
   Settings,
   Home,
   LayoutDashboard,
   User as UserIcon,
   LogOut,
   PlusCircle,
   HelpCircle,
   Grid3x3,
   MessageCircle,
   Download,
} from "lucide-react";
import dynamic from "next/dynamic";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth/context";
import { categoriesApi } from "@/lib/api/endpoints/categories";
import type { CategoriesListItem } from "@/lib/api/endpoints/categories";
import { PUBLIC_CATEGORY_SLUGS } from "@/lib/data/public-category-allowlist";
import type { UserCurrentStatus } from "@/types/dashboard";
import type { Category } from "@/types/category";
import { mergeCarCategories } from "@/lib/utils/mergeCarCategories";
import { filterCategoriesByRole } from "@/lib/utils/categoryRoleFilter";
import { redirectToAppStore } from "@/lib/utils/getAppStoreUrl";
import {
   Dialog,
   DialogContent,
   DialogDescription,
   DialogTitle,
   DialogTrigger,
} from "@/components/ui/dialog";
import { APP_STORE_URL, PLAY_STORE_URL } from "@/lib/openAppBridge";

const UserMenu = dynamic(
   () => import("./UserMenu").then((mod) => ({ default: mod.UserMenu })),
   { ssr: false }
);

const NotificationCenter = dynamic(
   () =>
      import("@/components/home/NotificationCenter").then((mod) => ({
         default: mod.NotificationCenter,
      })),
   { ssr: false }
);

const navItems: Array<{
   label: string;
   href: string;
   hasDropdown?: boolean;
}> = [
   { label: "Categories", href: "#categories", hasDropdown: true },
   { label: "How it works", href: "/how-it-works#how-it-works" },
];

const locationItems: Array<{
   name: string;
   slug: string;
   href: string;
}> = [
   { name: "Hyderabad", slug: "hyderabad", href: "/locations/hyderabad" },
   { name: "Siddipet", slug: "siddipet", href: "/locations/siddipet" },
   { name: "Mahabubnagar", slug: "mahabubnagar", href: "/locations/mahabubnagar" },
   { name: "Warangal", slug: "warangal", href: "/locations/warangal" },
   { name: "Karimnagar", slug: "karimnagar", href: "/locations/karimnagar" },
   { name: "Nalgonda", slug: "nalgonda", href: "/locations/nalgonda" },
   { name: "Nizamabad", slug: "nizamabad", href: "/locations/nizamabad" },
   { name: "Wanaparthy", slug: "wanaparthy", href: "/locations/wanaparthy" },
   { name: "Sircilla", slug: "sircilla", href: "/locations/sircilla" },
   { name: "Jadcherla", slug: "jadcherla", href: "/locations/jadcherla" },
   { name: "Rajahmundry", slug: "rajahmundry", href: "/locations/rajahmundry" },
   { name: "Kakinada", slug: "kakinada", href: "/locations/kakinada" },
];

/** Strip role-specific suffix from CMS labels: poster → no "Services", tasker → no "Tasks". */
const getCategoryDisplayName = (name: string, role: "poster" | "tasker") => {
   const trimmed = (name || "").trim();
   if (role === "poster") {
      return trimmed.replace(/\s+\bServices\b\s*$/i, "").trim();
   }
   return trimmed.replace(/\s+\b(?:Tasks|Services)\b\s*$/i, "").trim();
};

const excludedNavCategoryNames = new Set([
   "cat care",
   "dog care",
   "lawn care",
   "pet care",
]);

const getCategoriesForNav = (categories: CategoriesListItem[]): Category[] =>
   mergeCarCategories(
      filterCategoriesByRole(categories, "poster").filter((category) => {
         const normalizedName = getCategoryDisplayName(
            category.name,
            "poster"
         ).toLowerCase();
         const normalizedSlug = category.slug.trim().toLowerCase();
         return (
            !excludedNavCategoryNames.has(normalizedName) &&
            normalizedName !== "handyman" &&
            normalizedSlug !== "handyman" &&
            normalizedSlug !== "handyman-services" &&
            normalizedSlug !== "handyperson-general-repairs"
         );
      })
   );

const emptyStatus: UserCurrentStatus = {
   activeTasks: [],
   pendingOffers: [],
   activeChats: [],
   pendingPayments: [],
};

export const LandingHeader: React.FC = () => {
   const router = useRouter();
   const pathname = usePathname();
   const [isScrolled, setIsScrolled] = useState(false);
   const { currentUser, userData, logout } = useAuth();
   const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
   const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);
   const [isLocationsOpen, setIsLocationsOpen] = useState(false);
   const [isMobileLocationsOpen, setIsMobileLocationsOpen] = useState(false);
   const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
   const [isAppDownloadOpen, setIsAppDownloadOpen] = useState(false);
   const [isMobileCategoriesOpen, setIsMobileCategoriesOpen] = useState(false);
   const [activeRole, setActiveRole] = useState<"poster" | "tasker">("poster");
   const [mobileActiveRole, setMobileActiveRole] = useState<"poster" | "tasker">(
      "poster"
   );
   const [categories, setCategories] = useState<CategoriesListItem[]>([]);
   const [categoriesLoading, setCategoriesLoading] = useState(false);
   const categoriesFetchStartedRef = useRef(false);

   const categoriesRef = useRef<HTMLDivElement>(null);
   const locationsRef = useRef<HTMLDivElement>(null);
   const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);
   // Show profile when we have Firebase user OR backend userData (e.g. LOCAL_TEST dummy login)
   const isAuthenticated = Boolean(currentUser) || Boolean(userData);
   const displayName =
      userData?.name ||
      currentUser?.displayName ||
      currentUser?.email ||
      "Account";
   const initials = displayName
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
   const tasksRoute = activeRole === "tasker" ? "/tasks?tab=myapplications" : "/tasks?tab=mytasks";

   const desktopCategoriesForNav = useMemo(
      () => getCategoriesForNav(categories),
      [categories]
   );

   const mobileCategoriesForNav = useMemo(
      () => getCategoriesForNav(categories),
      [categories]
   );

   // Handle scroll for sticky header styling
   useEffect(() => {
      const handleScroll = () => {
         setIsScrolled(window.scrollY > 10);
      };
      window.addEventListener("scroll", handleScroll, { passive: true });
      return () => window.removeEventListener("scroll", handleScroll);
   }, []);

   // Close mobile menu on resize
   useEffect(() => {
      const handleResize = () => {
         if (window.innerWidth >= 768) {
            setIsMobileMenuOpen(false);
            setIsMobileCategoriesOpen(false);
         }
      };
      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
   }, []);

   // Prevent body scroll when mobile menu is open
   useEffect(() => {
      if (isMobileMenuOpen) {
         document.body.style.overflow = "hidden";
      } else {
         document.body.style.overflow = "";
      }
      return () => {
         document.body.style.overflow = "";
      };
   }, [isMobileMenuOpen]);

   const loadCategories = useCallback(async () => {
      if (categoriesFetchStartedRef.current) return;
      categoriesFetchStartedRef.current = true;
      setCategoriesLoading(true);
      try {
         const data = await categoriesApi.getCategoriesBySlugs(
            PUBLIC_CATEGORY_SLUGS,
            { includeUnpublished: false }
         );
         setCategories(data || []);
      } catch (error) {
         console.error("Error fetching categories:", error);
         setCategories([]);
      } finally {
         setCategoriesLoading(false);
      }
   }, []);

   const handleMouseEnter = () => {
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
      setIsUserMenuOpen(false);
      setIsLocationsOpen(false);
      setIsCategoriesOpen(true);
      void loadCategories();
   };

   const handleMouseLeave = () => {
      hoverTimeoutRef.current = setTimeout(() => {
         setIsCategoriesOpen(false);
      }, 150);
   };

   useEffect(() => {
      if (!isLocationsOpen) return;

      const handleClickOutside = (event: MouseEvent) => {
         if (
            locationsRef.current &&
            !locationsRef.current.contains(event.target as Node)
         ) {
            setIsLocationsOpen(false);
         }
      };

      const handleKeyDown = (event: KeyboardEvent) => {
         if (event.key === "Escape") {
            setIsLocationsOpen(false);
         }
      };

      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
      return () => {
         document.removeEventListener("mousedown", handleClickOutside);
         document.removeEventListener("keydown", handleKeyDown);
      };
   }, [isLocationsOpen]);

   useEffect(() => {
      setIsLocationsOpen(false);
      setIsMobileLocationsOpen(false);
   }, [pathname]);

   useEffect(() => {
      if (isMobileCategoriesOpen) {
         void loadCategories();
      }
   }, [isMobileCategoriesOpen, loadCategories]);

   const handleNavClick = (href: string, openMobileCategories?: boolean) => {
      if (openMobileCategories) {
         setIsMobileCategoriesOpen(true);
         void loadCategories();
         return;
      }

      setIsMobileMenuOpen(false);

      if (href.startsWith("#")) {
         // Always route through hash URL so section-scroll logic runs consistently.
         router.push("/" + href);
      } else {
         router.push(href);
      }
   };

   const handleRouteChange = useCallback(
      (path: string) => {
         if (path === "/tasks/new" || path.startsWith("/tasks/new")) {
            redirectToAppStore();
            return;
         }
         router.push(path);
      },
      [router]
   );

   const handleRoleSwitch = useCallback(
      (role: "poster" | "tasker") => {
         setActiveRole((prev) => {
            if (prev !== role) {
               void import("@/lib/services/mixpanel").then(({ trackRoleSwitched }) => {
                  trackRoleSwitched(prev, role);
               });
            }
            return role;
         });
      },
      []
   );

   const handleMobileRoleSwitch = useCallback(
      (role: "poster" | "tasker") => {
         setMobileActiveRole((prev) => {
            if (prev !== role) {
               void import("@/lib/services/mixpanel").then(({ trackRoleSwitched }) => {
                  trackRoleSwitched(prev, role);
               });
            }
            return role;
         });
      },
      []
   );

   const handleLogout = useCallback(async () => {
      try {
         await logout();
      } catch (error) {
         console.error("Logout failed", error);
      } finally {
         router.push("/");
      }
   }, [logout, router]);

   const isLocationActive =
      locationItems.some((loc) => pathname === loc.href) ||
      pathname.startsWith("/locations");

   return (
      <Dialog open={isAppDownloadOpen} onOpenChange={setIsAppDownloadOpen}>
         <header
            style={{
               position: "fixed",
               top: 0,
               left: 0,
               right: 0,
               zIndex: 40,
               width: "100%",
               backgroundColor: "rgba(255, 255, 255, 0.95)",
            }}
            className={cn(
               "fixed top-0 left-0 right-0 z-40 transition-[background-color,box-shadow,border-color] duration-300",
               "bg-white/95 backdrop-blur-md shadow-sm border-b border-secondary-100"
            )}
         >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
               <div className="flex items-center justify-between lg:justify-start lg:gap-8 h-14 md:h-16" style={{ minHeight: "3.5rem" }}>
                  {/* Logo */}
                  <Link href="/" className="flex items-center gap-2 shrink-0">
                     <Image
                        src="/assets/images/logo-icon.webp"
                        alt="ExtraHand logo"
                        width={32}
                        height={32}
                        className="size-7 md:size-8"
                        unoptimized
                     />
                     <span className="text-lg md:text-xl font-bold text-secondary-900">
                        ExtraHand
                     </span>
                  </Link>

                  {/* Desktop Navigation */}
                  <nav className="hidden lg:flex items-center gap-4 xl:gap-6">
                     <Button
                        variant={pathname === "/book-now" ? "default" : "ghost"}
                        className={cn(
                           "font-semibold",
                           pathname === "/book-now"
                              ? "bg-primary-500 hover:bg-primary-600 text-secondary-900 shadow-sm"
                              : "text-secondary-600 hover:text-secondary-900 hover:bg-secondary-50"
                        )}
                        onClick={() => router.push("/book-now")}
                     >
                        Book Now
                     </Button>
                     {navItems.map((item) =>
                        item.hasDropdown ? (
                           <div
                              key={item.label}
                              className="relative"
                              ref={categoriesRef}
                              onMouseEnter={handleMouseEnter}
                              onMouseLeave={handleMouseLeave}
                           >
                              <button
                                 className={cn(
                                    "flex items-center gap-1 text-sm font-medium transition-colors py-2",
                                    isCategoriesOpen
                                       ? "text-primary-600"
                                       : "text-secondary-600 hover:text-secondary-900"
                                 )}
                              >
                                 {item.label}
                                 <ChevronDown
                                    className={cn(
                                       "h-4 w-4 transition-transform",
                                       isCategoriesOpen && "rotate-180"
                                    )}
                                 />
                              </button>

                              {/* Dropdown Menu */}
                              {isCategoriesOpen && (
                                 <div className="absolute left-0 top-full pt-2 z-50">
                                    <div className="w-[720px] bg-white rounded-xl shadow-xl border border-secondary-200 p-5">
                                       <div className="flex gap-6">
                                          {/* Left sidebar */}
                                          <div className="w-44 shrink-0 border-r border-secondary-100 pr-5">
                                             <h3 className="text-base font-semibold text-secondary-900 mb-1">
                                                What are you looking for?
                                             </h3>
                                             <p className="text-xs text-secondary-500 mb-4">
                                                Pick a type of work.
                                             </p>
                                             <div className="space-y-2">
                                                <button
                                                   type="button"
                                                   onClick={() =>
                                                      handleRoleSwitch("tasker")
                                                   }
                                                   className={cn(
                                                      "w-full text-left rounded-lg border p-2.5 transition-colors",
                                                      activeRole === "tasker"
                                                         ? "bg-primary-50 border-primary-200"
                                                         : "bg-white border-secondary-200 hover:bg-secondary-50"
                                                   )}
                                                >
                                                   <span className="text-xs font-semibold text-primary-600 uppercase tracking-wide">
                                                      As a Partner
                                                   </span>
                                                   <p className="text-xs text-secondary-600 mt-0.5">
                                                      I&apos;m looking for work
                                                      in ...
                                                   </p>
                                                </button>
                                                <button
                                                   type="button"
                                                   onClick={() =>
                                                      handleRoleSwitch("poster")
                                                   }
                                                   className={cn(
                                                      "w-full text-left rounded-lg border p-2.5 transition-colors",
                                                      activeRole === "poster"
                                                         ? "bg-primary-50 border-primary-200"
                                                         : "bg-white border-secondary-200 hover:bg-secondary-50"
                                                   )}
                                                >
                                                   <span className="text-xs font-semibold text-primary-600 uppercase tracking-wide">
                                                      As a Customer
                                                   </span>
                                                   <p className="text-xs text-secondary-600 mt-0.5">
                                                      I&apos;m looking to hire
                                                      someone for ...
                                                   </p>
                                                </button>
                                             </div>
                                          </div>

                                          {/* Task types grid */}
                                          <div className="flex-1 text-sm max-h-[360px] overflow-y-auto overflow-x-hidden pr-1 grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-2 content-start auto-rows-fr">
                                             {categoriesLoading ? (
                                                <div className="text-secondary-500">
                                                   Loading categories...
                                                </div>
                                             ) : categories.length === 0 ? (
                                                <div className="text-secondary-500">
                                                   No categories available
                                                </div>
                                             ) : (
                                                desktopCategoriesForNav.map((cat) => {
                                                   const primaryHref =
                                                      activeRole === "poster"
                                                         ? `/services/${encodeURIComponent(cat.slug)}`
                                                         : `/jobs/${encodeURIComponent(cat.slug)}`;
                                                   return (
                                                      <Link
                                                         key={cat.slug}
                                                         href={primaryHref}
                                                         className="flex min-h-[44px] w-full items-center text-left rounded-lg border border-secondary-200 bg-white px-2.5 py-2 hover:bg-secondary-50 transition-colors"
                                                         onClick={() =>
                                                            setIsCategoriesOpen(false)
                                                         }
                                                      >
                                                         <span className="block text-sm font-semibold text-secondary-800 wrap-break-word leading-snug">
                                                            {getCategoryDisplayName(
                                                               cat.name,
                                                               activeRole
                                                            )}
                                                         </span>
                                                      </Link>
                                                   );
                                                })
                                             )}
                                          </div>
                                       </div>
                                    </div>
                                 </div>
                              )}
                           </div>
                        ) : (
                           <Button
                              key={item.label}
                              onClick={() => handleNavClick(item.href)}
                              variant="ghost"
                              size="sm"
                              className={cn(
                                 "font-semibold",
                                 (pathname === item.href ||
                                    (item.href === "/how-it-works#how-it-works" &&
                                       pathname === "/how-it-works"))
                                    ? "bg-primary-500 hover:bg-primary-600 text-secondary-900 shadow-sm"
                                    : "text-secondary-600 hover:text-secondary-900 hover:bg-secondary-50"
                              )}
                           >
                              {item.label}
                           </Button>
                        )
                     )}

                     {/* Our Locations Dropdown */}
                     <div className="relative" ref={locationsRef}>
                        <Button
                           type="button"
                           onClick={() => {
                              setIsLocationsOpen((prev) => !prev);
                              setIsCategoriesOpen(false);
                              setIsUserMenuOpen(false);
                           }}
                           variant="ghost"
                           size="sm"
                           className={cn(
                              "font-semibold flex items-center gap-1",
                              isLocationActive
                                 ? "bg-primary-500 hover:bg-primary-600 text-secondary-900 shadow-sm"
                                 : isLocationsOpen
                                 ? "text-primary-600 bg-secondary-50"
                                 : "text-secondary-600 hover:text-secondary-900 hover:bg-secondary-50"
                           )}
                           aria-expanded={isLocationsOpen}
                           aria-haspopup="true"
                        >
                           <span>Our Locations</span>
                           <ChevronDown
                              className={cn(
                                 "h-4 w-4 transition-transform duration-200",
                                 isLocationsOpen && "rotate-180"
                              )}
                           />
                        </Button>

                        {/* Our Locations Dropdown Menu */}
                        {isLocationsOpen && (
                           <div className="absolute left-0 top-full pt-2 z-50">
                              <div className="w-48 bg-white rounded-xl shadow-xl border border-secondary-200 p-2">
                                 <div className="px-3 py-1.5 text-[11px] font-semibold text-secondary-400 uppercase tracking-wider">
                                    Our Locations
                                 </div>
                                 <div className="flex flex-col gap-1">
                                    {locationItems.map((loc) => {
                                       const isActive = pathname === loc.href;
                                       return (
                                          <Link
                                             key={loc.slug}
                                             href={loc.href}
                                             onClick={() => setIsLocationsOpen(false)}
                                             className={cn(
                                                "block rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                                                isActive
                                                   ? "bg-primary-50 text-primary-700 font-semibold"
                                                   : "text-secondary-700 hover:bg-secondary-50 hover:text-secondary-900"
                                             )}
                                          >
                                             {loc.name}
                                          </Link>
                                       );
                                    })}
                                 </div>
                              </div>
                           </div>
                        )}
                     </div>
                  </nav>

                  <div className="hidden lg:flex items-center justify-end gap-2 lg:ml-auto">
                     <DialogTrigger asChild>
                        <Button
                           size="sm"
                           className="bg-primary-500 font-semibold text-secondary-900 shadow-sm hover:bg-primary-600"
                        >
                           <Download className="mr-1.5 size-4" />
                           Download App
                        </Button>
                     </DialogTrigger>
                     {isAuthenticated && (
                        <>
                           <NotificationCenter />

                           <UserMenu
                              displayName={displayName}
                              initials={initials}
                              role={activeRole}
                              onNavigate={handleRouteChange}
                              onLogout={handleLogout}
                              open={isUserMenuOpen}
                              onOpenChange={(nextOpen) => {
                                 setIsUserMenuOpen(nextOpen);
                                 if (nextOpen) {
                                    setIsCategoriesOpen(false);
                                    setIsLocationsOpen(false);
                                 }
                              }}
                           />
                        </>
                     )}
                  </div>

                  {/* Mobile menu button — reserved width for stable header */}
                  <div className="flex items-center justify-end gap-2 lg:hidden min-w-[148px]">
                     <DialogTrigger asChild>
                        <Button
                           size="sm"
                           className="bg-primary-500 font-semibold text-secondary-900 shadow-sm hover:bg-primary-600"
                        >
                           Download App
                        </Button>
                     </DialogTrigger>
                     <button
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        className="p-2 rounded-lg hover:bg-secondary-100 transition-colors"
                        aria-label="Toggle menu"
                     >
                        {isMobileMenuOpen ? (
                           <X className="w-6 h-6 text-secondary-700" />
                        ) : (
                           <Menu className="w-6 h-6 text-secondary-700" />
                        )}
                     </button>
                  </div>
               </div>
            </div>
         </header>



         {/* Mobile Menu - Professional Slide-out Drawer */}
         {isMobileMenuOpen && (
            <div className="fixed inset-0 z-[100] lg:hidden">
               {/* Backdrop */}
               <div
                  className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                  onClick={() => setIsMobileMenuOpen(false)}
               />

               {/* Slide-out Drawer */}
               <div className="absolute top-0 right-0 h-full w-[85%] max-w-sm bg-white shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
                  {!isMobileCategoriesOpen ? (
                     <>
                        {/* User Profile Section */}
                        {isAuthenticated ? (
                           <div className="bg-gradient-to-br from-primary-500 to-primary-600 px-4 py-4">
                              <div className="flex items-center gap-3">
                                 <div className="h-12 w-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center border-2 border-white/30">
                                    <span className="text-lg font-bold text-white">
                                       {initials}
                                    </span>
                                 </div>
                                 <div className="flex-1 min-w-0">
                                    <p className="text-xs text-white/80 font-medium">
                                       Hello,
                                    </p>
                                    <p className="text-base font-bold text-white truncate">
                                       {displayName}
                                    </p>
                                 </div>
                                 <button
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                                    aria-label="Close menu"
                                 >
                                    <X className="w-5 h-5 text-white" />
                                 </button>
                              </div>
                           </div>
                        ) : (
                           <div className="bg-gradient-to-br from-primary-500 to-primary-600 px-4 py-4">
                              <div className="flex items-center justify-between">
                                 <div>
                                    <h2 className="text-lg font-bold text-white">ExtraHand</h2>
                                    <p className="text-xs text-white/80 mt-0.5">Find help or earn money</p>
                                 </div>
                                 <button
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                                    aria-label="Close menu"
                                 >
                                    <X className="w-5 h-5 text-white" />
                                 </button>
                              </div>
                           </div>
                        )}

                        {/* Navigation Items */}
                        <nav className="flex-1 overflow-y-auto py-1">
                           {isAuthenticated && (
                              <>
                                 {/* Main Menu Items */}
                                 <div className="px-2 mb-1">
                                    <button
                                       onClick={() => {
                                          setIsMobileMenuOpen(false);
                                          handleRouteChange("/home");
                                       }}
                                       className="w-full flex items-center gap-3 px-3 py-2.5 text-secondary-700 hover:bg-secondary-50 rounded-lg transition-colors"
                                    >
                                       <Home className="w-4 h-4" />
                                       <span className="text-sm font-medium">Home</span>
                                    </button>
                                    <button
                                       onClick={() => {
                                          setIsMobileMenuOpen(false);
                                          handleRouteChange(tasksRoute);
                                       }}
                                       className="w-full flex items-center gap-3 px-3 py-2.5 text-secondary-700 hover:bg-secondary-50 rounded-lg transition-colors"
                                    >
                                       <LayoutDashboard className="w-4 h-4" />
                                       <span className="text-sm font-medium">
                                          {activeRole === "poster" ? "My Tasks" : "My Applications"}
                                       </span>
                                    </button>
                                    <button
                                       onClick={() => {
                                          setIsMobileMenuOpen(false);
                                          handleRouteChange("/chat");
                                       }}
                                       className="w-full flex items-center gap-3 px-3 py-2.5 text-secondary-700 hover:bg-secondary-50 rounded-lg transition-colors"
                                    >
                                       <MessageCircle className="w-4 h-4" />
                                       <span className="text-sm font-medium">Chat</span>
                                    </button>
                                    <button
                                       onClick={() => {
                                          setIsMobileMenuOpen(false);
                                          handleRouteChange("/profile");
                                       }}
                                       className="w-full flex items-center gap-3 px-3 py-2.5 text-secondary-700 hover:bg-secondary-50 rounded-lg transition-colors"
                                    >
                                       <UserIcon className="w-4 h-4" />
                                       <span className="text-sm font-medium">Profile</span>
                                    </button>
                                 </div>

                                 <div className="h-px bg-secondary-200 my-1" />
                              </>
                           )}

                           {/* Public Navigation */}
                           <div className="px-2">
                              <button
                                 onClick={() => handleNavClick("#categories", true)}
                                 className="w-full flex items-center gap-3 px-3 py-2.5 text-secondary-700 hover:bg-secondary-50 rounded-lg transition-colors"
                              >
                                 <Grid3x3 className="w-4 h-4" />
                                 <span className="text-sm font-medium">Categories</span>
                              </button>
                              <button
                                 onClick={() =>
                                    handleNavClick("/how-it-works#how-it-works")
                                 }
                                 className={cn(
                                    "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors",
                                    pathname === "/how-it-works"
                                       ? "text-primary-600 bg-primary-50 font-semibold"
                                       : "text-secondary-700 hover:bg-secondary-50"
                                 )}
                              >
                                 <HelpCircle className="w-4 h-4" />
                                 <span className="text-sm font-medium">How it Works</span>
                              </button>

                              {/* Our Locations Mobile Section */}
                              <div>
                                 <button
                                    onClick={() =>
                                       setIsMobileLocationsOpen((prev) => !prev)
                                    }
                                    className={cn(
                                       "w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-colors",
                                       isLocationActive
                                          ? "text-primary-600 bg-primary-50 font-semibold"
                                          : "text-secondary-700 hover:bg-secondary-50"
                                    )}
                                 >
                                    <span className="text-sm font-medium">Our Locations</span>
                                    <ChevronDown
                                       className={cn(
                                          "w-4 h-4 text-secondary-500 transition-transform duration-200",
                                          isMobileLocationsOpen && "rotate-180"
                                       )}
                                    />
                                 </button>
                                 {isMobileLocationsOpen && (
                                    <div className="pl-6 pr-2 py-1 space-y-1 bg-secondary-50/60 rounded-lg mt-1">
                                       {locationItems.map((loc) => {
                                          const isActive = pathname === loc.href;
                                          return (
                                             <Link
                                                key={loc.slug}
                                                href={loc.href}
                                                onClick={() => {
                                                   setIsMobileMenuOpen(false);
                                                   setIsMobileLocationsOpen(false);
                                                }}
                                                className={cn(
                                                   "block px-3 py-2 rounded-md text-sm transition-colors",
                                                   isActive
                                                      ? "text-primary-600 font-semibold bg-white shadow-xs"
                                                      : "text-secondary-700 hover:text-secondary-900 hover:bg-white/60"
                                                )}
                                             >
                                                {loc.name}
                                             </Link>
                                          );
                                       })}
                                    </div>
                                 )}
                              </div>
                           </div>

                           <div className="h-px bg-secondary-200 my-1" />

                           {/* CTA Section */}
                           <div className="px-2">
                              <button
                                 onClick={() => {
                                    setIsMobileMenuOpen(false);
                                    router.push("/book-now");
                                 }}
                                 className={cn(
                                    "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors font-semibold",
                                    pathname === "/book-now"
                                       ? "text-primary-600 bg-primary-50"
                                       : "text-secondary-700 hover:bg-secondary-50"
                                 )}
                              >
                                 <PlusCircle className="w-4 h-4" />
                                 <span className="text-sm">Book Now</span>
                              </button>
                           </div>
                        </nav>

                        {/* Bottom Section */}
                        <div className="border-t border-secondary-200 p-3">
                           {isAuthenticated && (
                              <button
                                 onClick={async () => {
                                    setIsMobileMenuOpen(false);
                                    await handleLogout();
                                 }}
                                 className="w-full flex items-center justify-center gap-2 px-3 py-2.5 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg transition-colors font-semibold text-sm"
                              >
                                 <LogOut className="w-4 h-4" />
                                 <span>Logout</span>
                              </button>
                           )}
                        </div>
                     </>
                  ) : (
                     <div className="p-4">
                        {/* Back Button and Close Button */}
                        <div className="flex items-center justify-between mb-4">
                           <button
                              onClick={() => setIsMobileCategoriesOpen(false)}
                              className="flex items-center gap-2 text-secondary-700 font-medium hover:text-secondary-900"
                           >
                              <ChevronDown className="w-5 h-5 rotate-90" />
                              Back
                           </button>
                           <button
                              onClick={() => setIsMobileMenuOpen(false)}
                              className="p-2 hover:bg-secondary-100 rounded-lg transition-colors"
                              aria-label="Close menu"
                           >
                              <X className="w-5 h-5 text-secondary-700" />
                           </button>
                        </div>

                        {/* Role Selection */}
                        <div className="mb-4">
                           <h3 className="text-sm font-semibold text-secondary-900 mb-3">
                              What are you looking for?
                           </h3>
                           <div className="flex gap-4">
                              <button
                                 type="button"
                                 onClick={() => handleMobileRoleSwitch("tasker")}
                                 className={cn(
                                    "w-full text-left rounded-lg border p-2 transition-colors",
                                    mobileActiveRole === "tasker"
                                       ? "bg-primary-50 border-primary-200"
                                       : "bg-white border-secondary-200"
                                 )}
                              >
                                 <span className="text-xs font-semibold text-primary-600 uppercase tracking-wide">
                                    As a Partner
                                 </span>
                                 <p className="text-[10px] text-secondary-600 mt-0.5">
                                    I&apos;m looking for work
                                 </p>
                              </button>
                              <button
                                 type="button"
                                 onClick={() => handleMobileRoleSwitch("poster")}
                                 className={cn(
                                    "w-full text-left rounded-lg border p-2 transition-colors",
                                    mobileActiveRole === "poster"
                                       ? "bg-primary-50 border-primary-200"
                                       : "bg-white border-secondary-200"
                                 )}
                              >
                                 <span className="text-xs font-semibold text-primary-600 uppercase tracking-wide">
                                    As a Customer
                                 </span>
                                 <p className="text-[10px] text-secondary-600 mt-0.5">
                                    I&apos;m looking to hire someone
                                 </p>
                              </button>
                           </div>
                        </div>

                        {/* Categories List */}
                        <div className="max-h-[50vh] overflow-y-auto space-y-1 mb-4">
                           {categoriesLoading ? (
                              <div className="py-2 px-3 text-sm text-secondary-500">Loading categories...</div>
                           ) : mobileCategoriesForNav.length === 0 ? (
                              <div className="py-2 px-3 text-sm text-secondary-500">No categories available</div>
                           ) : (
                              mobileCategoriesForNav.map((cat) => {
                                 const primaryHref =
                                    mobileActiveRole === "poster"
                                       ? `/services/${encodeURIComponent(cat.slug)}`
                                       : `/jobs/${encodeURIComponent(cat.slug)}`;
                                 return (
                                    <Link
                                       key={cat.slug}
                                       href={primaryHref}
                                       className="block rounded-lg border border-secondary-200 p-2 text-left text-sm font-semibold text-secondary-800 hover:bg-secondary-50 transition-colors"
                                       onClick={() => {
                                          setIsMobileCategoriesOpen(false);
                                          setIsMobileMenuOpen(false);
                                       }}
                                    >
                                       {getCategoryDisplayName(
                                          cat.name,
                                          mobileActiveRole
                                       )}
                                    </Link>
                                 );
                              })
                           )}
                        </div>

                        {/* View All Button */}
                        <Link
                           href={
                              mobileActiveRole === "poster"
                                 ? "/services"
                                 : "/jobs"
                           }
                           className="block w-full text-center py-3 text-sm font-medium text-primary-600 hover:bg-primary-50 rounded-lg border border-primary-200"
                           onClick={() => {
                              setIsMobileCategoriesOpen(false);
                              setIsMobileMenuOpen(false);
                           }}
                        >
                           View All Categories
                        </Link>
                     </div>
                  )}
               </div>
            </div>
         )}

         {/* Spacer for fixed header */}
         <div className="h-14 md:h-16" style={{ minHeight: "3.5rem" }} />
         <DialogContent className="max-w-2xl rounded-3xl border-0 bg-white px-6 py-10 shadow-2xl sm:px-10 sm:py-12">
            <DialogTitle className="text-center text-3xl font-extrabold tracking-tight text-secondary-950 sm:text-4xl">
               Get the <span className="text-primary-500">ExtraHand</span> App
            </DialogTitle>
            <DialogDescription className="mx-auto max-w-xl text-center text-base leading-relaxed text-secondary-600 sm:text-lg">
               Book trusted home services and shop for groceries, fruits,
               vegetables and everyday essentials right from your phone.
            </DialogDescription>
            <div className="mt-4 flex flex-col justify-center gap-4 sm:flex-row">
               <a
                  href={PLAY_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Get ExtraHand on Google Play"
                  className="inline-flex min-h-14 items-center justify-center gap-3 rounded-xl bg-black px-5 py-3 text-white shadow-sm transition hover:bg-secondary-900"
               >
                  <svg aria-hidden="true" width="30" height="30" viewBox="0 0 36 36" fill="none">
                     <polygon points="3,2 33,18 3,34" fill="#34A853" />
                     <polygon points="3,2 19,18 3,34" fill="#FBBC05" />
                     <polygon points="19,18 33,18 3,34" fill="#EA4335" />
                  </svg>
                  <span className="flex flex-col text-left leading-tight">
                     <span className="text-[10px]">GET IT ON</span>
                     <span className="text-lg font-semibold">Google Play</span>
                  </span>
               </a>
               <a
                  href={APP_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Download ExtraHand on the App Store"
                  className="inline-flex min-h-14 items-center justify-center gap-3 rounded-xl bg-black px-5 py-3 text-white shadow-sm transition hover:bg-secondary-900"
               >
                  <svg aria-hidden="true" width="30" height="30" viewBox="0 0 28 28" fill="none">
                     <path
                        d="M21.7 14.7c-.1-2.1 1.7-3.1 1.8-3.2-1-1.5-2.6-1.7-3.1-1.7-1.3-.1-2.5.8-3.1.8-.6 0-1.6-.8-2.7-.8-1.4.1-2.7.8-3.4 2-1.5 2.6-.4 6.4 1.1 8.5.7 1 1.5 2.1 2.6 2.1 1 0 1.3-.7 2.6-.7s1.6.7 2.7.7c1.1 0 1.8-1 2.5-2 .8-1.1 1.1-2.2 1.1-2.3 0-.1-2.1-.8-2.1-3.2zm-2-6c.6-.7 1-1.7.9-2.7-.9.1-2 .6-2.6 1.3-.6.6-1.1 1.6-.9 2.5 1 .1 2-.5 2.6-1.1z"
                        fill="white"
                     />
                  </svg>
                  <span className="flex flex-col text-left leading-tight">
                     <span className="text-[10px]">Download on the</span>
                     <span className="text-lg font-semibold">App Store</span>
                  </span>
               </a>
            </div>
            <div className="mx-auto mt-2 flex w-full max-w-sm items-center gap-4 text-sm text-secondary-500">
               <span className="h-px flex-1 bg-secondary-200" />
               <span>Available on Android and iOS</span>
               <span className="h-px flex-1 bg-secondary-200" />
            </div>
         </DialogContent>
      </Dialog>
   );
};
