"use client";

import { SeriesForm } from "@/components/admin/series-form";
import { AdminPageHeader } from "@/components/admin-ui";

export default function NewSeriesPage() {
  return (
    <div>
      <AdminPageHeader
        title="Add Series"
        description="Create seasons and episodes with external video URLs."
      />
      <SeriesForm />
    </div>
  );
}
