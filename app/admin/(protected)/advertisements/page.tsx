"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { getAdminCatalog } from "@/lib/admin-data";
import { PageLoading } from "@/components/page-states";
import { useAsyncData } from "@/lib/use-async";
import { AdvertisementManager } from "@/components/admin/advertisement-manager";
import { AdminNotice, AdminPageHeader } from "@/components/admin-ui";

export default function AdminAdvertisementsPage() {
  return (
    <Suspense fallback={<PageLoading label="Loading admin data…" />}>
      <AdminAdvertisementsPageView />
    </Suspense>
  );
}

function AdminAdvertisementsPageView() {
  const searchParams = useSearchParams();
  const params = Object.fromEntries(searchParams.entries());
  const { data, loading } = useAsyncData(() => getAdminCatalog());
  if (loading || !data) return <PageLoading label="Loading admin data…" />;
  const { advertisements } = data;
    return (
    <div>
      <AdminPageHeader
        title="Advertisements"
        description="Manage Adsterra and custom ad placements across the site."
      />
      <AdminNotice searchParams={params} />
      <AdvertisementManager advertisements={advertisements} />
    </div>
  );
}
