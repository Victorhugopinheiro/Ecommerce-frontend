import { Suspense } from "react";
import { CollectionContent } from "../_components/content";

export default function CollectionCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <CollectionByCategory params={params} />
    </Suspense>
  );
}

async function CollectionByCategory({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;

  return <CollectionContent category={decodeURIComponent(category)} />;
}
