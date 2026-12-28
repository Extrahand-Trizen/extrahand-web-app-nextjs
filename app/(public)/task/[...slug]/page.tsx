import React from "react";
import { notFound } from "next/navigation";
import { categoriesApi } from "@/lib/api/endpoints/categories";
import CategoryDetailClient from "@/components/categories/CategoryDetailClient";
import { CategoryDetail } from "@/types/category";
import { CategoryNotFound } from "@/components/shared/CategoryNotFound";
import { getTaskCatchAllStaticParams } from "@/lib/data/categoryStaticParams";
import { isAllowedPublicCategorySlug } from "@/lib/data/public-category-allowlist";

// Required for static export: pre-build every published /task/* page at build time.
export async function generateStaticParams() {
   return getTaskCatchAllStaticParams();
}

// Allow un-prebuilt task paths to render on-demand via ISR
export const dynamicParams = true;

interface TaskPageProps {
   params: Promise<{
      slug: string | string[];
   }>;
}

function normalizeIncomeOpportunitiesData(
   data: CategoryDetail
): CategoryDetail {
   if (data.incomeOpportunitiesData) {
      if (!Array.isArray(data.incomeOpportunitiesData.weekly)) {
         data.incomeOpportunitiesData.weekly = [];
      }
      if (!Array.isArray(data.incomeOpportunitiesData.monthly)) {
         data.incomeOpportunitiesData.monthly = [];
      }
      if (!Array.isArray(data.incomeOpportunitiesData.yearly)) {
         data.incomeOpportunitiesData.yearly = [];
      }
   }
   return data;
}

export default async function TaskPage({ params }: TaskPageProps) {
   const resolved = await params;
   const slugParam = resolved.slug;
   const segments = Array.isArray(slugParam)
      ? slugParam.filter(Boolean)
      : typeof slugParam === "string"
         ? [slugParam]
         : [];
   const slug = segments[segments.length - 1] || "";
   const fullSlug = segments.join("/");

   if (!slug) {
      return <CategoryNotFound type="job" />;
   }

   if (!isAllowedPublicCategorySlug(segments[0])) {
      notFound();
   }

   // Try category first; if not found, fall back to subcategory by slug,
   // then finally by full \"category/subcategory\" slug.
   let categoryData = await categoriesApi.getCategoryBySlug(slug, segments[0]);
   if (!categoryData) {
      categoryData = await categoriesApi.getSubcategoryBySlug(slug, segments[0]);
   }
   if (!categoryData && fullSlug) {
      categoryData = await categoriesApi.getSubcategoryBySlug(fullSlug, segments[0]);
   }

   if (!categoryData) {
      console.log(`Job category with slug "${slug}" not found.`);
      return <CategoryNotFound type="job" categoryName={slug} />;
   }

   if (!categoryData.isPublished) {
      console.warn(
         `Job category "${slug}" is not published. Showing anyway in development mode.`
      );
   }

   const normalizedData = normalizeIncomeOpportunitiesData(categoryData);

   return (
      <CategoryDetailClient
         category={normalizedData}
         breadcrumbCategory="Tasks"
         breadcrumbCategoryLink="/task"
      />
   );
}

export async function generateMetadata({ params }: TaskPageProps) {
   const resolved = await params;
   const slugParam = resolved.slug;
   const segments = Array.isArray(slugParam)
      ? slugParam.filter(Boolean)
      : typeof slugParam === "string"
         ? [slugParam]
         : [];
   const slug = segments[segments.length - 1] || "";
   const fullSlug = segments.join("/");

   if (!isAllowedPublicCategorySlug(segments[0])) {
      return {
         title: "Page Not Found",
      };
   }

   let category = slug
      ? await categoriesApi.getCategoryBySlug(slug, segments[0])
      : null;

   if (!category && slug) {
      category = await categoriesApi.getSubcategoryBySlug(slug, segments[0]);
   }
   if (!category && fullSlug) {
      category = await categoriesApi.getSubcategoryBySlug(fullSlug, segments[0]);
   }

   if (!category) {
      return {
         title: "Page Not Found",
      };
   }

   return {
      title:
         category.metaTitle || category.heroTitle || `${category.name} Jobs`,
      description: category.metaDescription || category.heroDescription,
      alternates: {
         canonical: `${process.env.NEXT_PUBLIC_APP_URL}/task/${fullSlug}`,
      },
   };
}
