import { Suspense } from "react";
import { CollectionContent } from "./_components/content";

export default function CollectionPage() {
  return (
    <Suspense fallback={null}>
      <CollectionContent />
    </Suspense>
  );
}
