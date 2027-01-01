import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BrowsePage, COLLECTIONS, type BrowseSearchParams } from "@/components/browse-page";
import type { TmdbCollection } from "@/lib/tmdb";

/** Browse grids refresh hourly via ISR (TMDB responses are cached too). */
export const revalidate = 3600;

function isCollection(value: string): value is TmdbCollection {
  return value in COLLECTIONS;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ collection: string }>;
}): Promise<Metadata> {
  const { collection } = await params;
  if (!isCollection(collection)) return { title: "Not found — VIPVideoZoneBD" };
  const meta = COLLECTIONS[collection];
  return {
    title: `${meta.title} — VIPVideoZoneBD`,
    description: meta.description,
    openGraph: {
      title: `${meta.title} — VIPVideoZoneBD`,
      description: meta.description,
      type: "website",
    },
  };
}

export default async function BrowseCollectionPage({
  params,
  searchParams,
}: {
  params: Promise<{ collection: string }>;
  searchParams: Promise<BrowseSearchParams>;
}) {
  const { collection } = await params;
  if (!isCollection(collection)) notFound();
  return <BrowsePage collection={collection} searchParams={await searchParams} />;
}
