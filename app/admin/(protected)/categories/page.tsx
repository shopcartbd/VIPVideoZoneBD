"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { getAdminCatalog } from "@/lib/admin-data";
import { PageLoading } from "@/components/page-states";
import { useAsyncData } from "@/lib/use-async";
import { CategoryManager } from "@/components/admin/category-manager";
import { AdminNotice, AdminPageHeader } from "@/components/admin-ui";

export default function AdminCategoriesPage() {
  return (
    <Suspense fallback={<PageLoading label="Loading admin data…" />}>
      <AdminCategoriesPageView />
    </Suspense>
  );
}

function AdminCategoriesPageView() {
  const searchParams = useSearchParams();
  const params = Object.fromEntries(searchParams.entries());
  const { data, loading } = useAsyncData(() => getAdminCatalog());
  if (loading || !data) return <PageLoading label="Loading admin data…" />;
  const { categories } = data;
    return (
    <div>
      <AdminPageHeader title="Categories" description="Organize your movie catalog." />
      <AdminNotice searchParams={params} />
      <CategoryManager categories={categories} />
    </div>
  );
}
