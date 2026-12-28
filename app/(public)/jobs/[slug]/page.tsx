import React from "react";
import { notFound } from "next/navigation";
import { categoriesApi } from "@/lib/api/endpoints/categories";
import CategoryDetailClient from "@/components/categories/CategoryDetailClient";
import { CategoryDetail } from "@/types/category";
import { CategoryNotFound } from "@/components/shared/CategoryNotFound";
import { getJobCategoryStaticParams } from "@/lib/data/categoryStaticParams";
import { isAllowedPublicCategorySlug } from "@/lib/data/public-category-allowlist";

// Required for static export: pre-build all known job/category pages at build time.
export async function generateStaticParams() {
   return getJobCategoryStaticParams();
}

// Allow un-prebuilt category slugs to render on-demand via ISR
export const dynamicParams = true;

interface JobPageProps {
   params: Promise<{
      slug: string;
   }>;
}

/**
 * Ensure incomeOpportunitiesData has proper array structure
 */
function normalizeIncomeOpportunitiesData(data: CategoryDetail): CategoryDetail {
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

async function withSubcategoriesFromApi(
   slug: string,
   category: CategoryDetail
): Promise<CategoryDetail> {
   const embedded = category.subcategories;
   if (Array.isArray(embedded) && embedded.length > 0) {
      return category;
   }
   const fetched = await categoriesApi.getSubcategories(slug);
   return {
      ...category,
      subcategories: Array.isArray(fetched) ? fetched : [],
   };
}

export default async function JobPage({ params }: JobPageProps) {
   const { slug } = await params;

   if (!slug) {
      return <CategoryNotFound type="job" />;
   }

   if (!isAllowedPublicCategorySlug(slug)) {
      notFound();
   }

   const categoryData = await categoriesApi.getCategoryBySlug(slug);

   if (!categoryData) {
      console.log(`Job category with slug "${slug}" not found.`);
      return <CategoryNotFound type="job" categoryName={slug} />;
   }

   if (!categoryData.isPublished) {
      console.warn(
         `Job category "${slug}" is not published. Showing anyway in development mode.`
      );
   }

   let normalizedData = normalizeIncomeOpportunitiesData(categoryData);
   normalizedData = await withSubcategoriesFromApi(slug, normalizedData);

   return (
      <CategoryDetailClient
         category={normalizedData}
         breadcrumbCategory="Tasks"
         breadcrumbCategoryLink="/task"
      />
   );
}

export async function generateMetadata({ params }: JobPageProps) {
   const { slug } = await params;

   if (!isAllowedPublicCategorySlug(slug)) {
      return {
         title: "Page Not Found",
      };
   }

   const category = await categoriesApi.getCategoryBySlug(slug);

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
         // Full absolute URL required: Next.js trailingSlash:true would append "/"
         // to a relative path, breaking the exact match with the Excel.
         canonical: `${process.env.NEXT_PUBLIC_APP_URL}/jobs/${slug}`,
      },
   };
}
