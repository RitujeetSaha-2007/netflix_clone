import BrowseView from "@/components/BrowseView";
import { getCatalogRows } from "@/lib/tmdb";

export default async function Home() {
  const { featured, rows, usingFallback } = await getCatalogRows();

  return (
    <BrowseView
      featured={featured}
      rows={rows}
      usingFallback={usingFallback}
    />
  );
}
