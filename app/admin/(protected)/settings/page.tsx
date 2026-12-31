"use client";

import { DownloadSettingsForm } from "@/components/admin/download-settings-form";
import { AdminCard, AdminPageHeader } from "@/components/admin-ui";
import { PageLoading } from "@/components/page-states";
import { getAdminCatalog } from "@/lib/admin-data";
import { useAsyncData } from "@/lib/use-async";

export default function AdminSettingsPage() {
  const { data, loading } = useAsyncData(() => getAdminCatalog());
  if (loading || !data) return <PageLoading label="Loading settings…" />;

  return (
    <div>
      <AdminPageHeader
        title="Download Settings"
        description="Control the download interstitial ad and countdown timer."
      />
      <AdminCard>
        <DownloadSettingsForm settings={data.settings} />
      </AdminCard>
    </div>
  );
}
