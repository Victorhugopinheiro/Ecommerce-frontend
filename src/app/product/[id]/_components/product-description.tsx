type ProductCharacteristic = {
  title: string;
  description: string;
};

type ProductDescriptionProps = {
  title: string;
  description?: string;
  characteristics?: unknown;
  benefits?: string[];
  video?: {
    url?: string;
    placement?: string;
  };
};

function normalizeBenefits(value?: string[]): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.flatMap((item) => {
    if (typeof item !== "string") {
      return [];
    }

    const text = item.trim();
    return text ? [text] : [];
  });
}

function normalizeCharacteristics(value: unknown): ProductCharacteristic[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.flatMap((item) => {
    if (typeof item === "string") {
      const text = item.trim();
      return text ? [{ title: text, description: "" }] : [];
    }

    if (!item || typeof item !== "object") {
      return [];
    }

    const record = item as Record<string, unknown>;
    const title = typeof record.title === "string" ? record.title.trim() : "";
    const description =
      typeof record.description === "string" ? record.description.trim() : "";

    if (!title && !description) {
      return [];
    }

    return [{ title, description }];
  });
}

function formatCharacteristic(item: ProductCharacteristic) {
  if (item.title && item.description) {
    return `${item.title}: ${item.description}`;
  }

  return item.title || item.description;
}

export function ProductDescription({
  title,
  description,
  characteristics,
  benefits,
  video,
}: ProductDescriptionProps) {
  const descriptionText = description?.trim() ?? "";
  const showVideo = video?.placement === "description" && Boolean(video.url);
  const items = normalizeCharacteristics(characteristics);
  const benefitItems = normalizeBenefits(benefits);

  if (!descriptionText && !showVideo && items.length === 0 && benefitItems.length === 0) {
    return null;
  }

  return (
    <section className="w-full space-y-6">
      <h2 className="text-center text-lg font-medium text-gray-500">{title}</h2>

      {descriptionText ? (
        <p className="whitespace-pre-line text-sm leading-relaxed text-gray-500">
          {descriptionText}
        </p>
      ) : null}

      {showVideo ? (
        <video
          src={video?.url}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-label={`Vídeo de ${title}`}
          className="pointer-events-none w-full bg-neutral-100"
        />
      ) : null}

      {items.length > 0 ? (
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-gray-600">Especificações:</h3>
          <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-gray-500">
            {items.map((item, index) => (
              <li key={`${item.title}-${item.description}-${index}`}>
                {formatCharacteristic(item)}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {benefitItems.length > 0 ? (
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-gray-600">Benefícios:</h3>
          <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-gray-500">
            {benefitItems.map((benefit, index) => (
              <li key={`${benefit}-${index}`}>{benefit}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
