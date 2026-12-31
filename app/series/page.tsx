"use client";

import { DetailSkeleton, PageError, PageNotFound } from "@/components/page-states";
import { SeriesDetailView } from "@/components/series-detail-view";
import { getActiveAdvertisements } from "@/lib/ads";
import { getSeriesBySlug } from "@/lib/data";
import { useAsyncData, usePathParam } from "@/lib/use-async";

export default function SeriesDetailPage() {
  const slug = usePathParam("/series");

  const { data, loading, error } = useAsyncData(async () => {
    if (!slug) return null;
    const [series, ads] = await Promise.all([
      getSeriesBySlug(slug),
      getActiveAdvertisements(),
    ]);
    if (!series) return null;
    return { series, ads };
  }, slug ?? "pending");

  if (slug === null || loading) return <DetailSkeleton />;
  if (error) return <PageError message={error} />;
  if (!data) return <PageNotFound label="Series not found" />;

  return <SeriesDetailView series={data.series} ads={data.ads} />;
}
