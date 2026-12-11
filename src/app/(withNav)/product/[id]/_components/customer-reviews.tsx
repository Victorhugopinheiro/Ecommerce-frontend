"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { CircleCheck, Play, Star } from "lucide-react";
import { cn } from "cn";

import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
} from "@/components/ui/pagination";
import { Separator } from "@/components/ui/separator";
import type { Review } from "@/types/mongoose.gen";

const REVIEWS_PER_PAGE = 5;

const AVATAR_TONES = [
  "bg-blue-500",
  "bg-red-500",
  "bg-green-600",
  "bg-amber-500",
  "bg-cyan-500",
] as const;

type CustomerReviewsProps = {
  reviews: Review[];
  isLoading: boolean;
};

type OpenMedia = {
  url: string;
  userName: string;
  dateLabel: string;
  mediaType: "image" | "video";
};

function formatReviewDate(timestamp?: number) {
  if (timestamp == null || !Number.isFinite(timestamp)) {
    return "";
  }

  const milliseconds = timestamp < 1_000_000_000_000 ? timestamp * 1000 : timestamp;
  const date = new Date(milliseconds);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("pt-BR").format(date);
}

function splitReviewMessage(message: string) {
  const trimmed = message.trim();
  const newlineIndex = trimmed.indexOf("\n");

  if (newlineIndex > 0) {
    const title = trimmed.slice(0, newlineIndex).trim();
    const body = trimmed.slice(newlineIndex + 1).trim();

    return {
      title: title || undefined,
      body: body || undefined,
    };
  }

  const isShortTitle = trimmed.length > 0 && trimmed.length <= 28 && !/[.!?,]/.test(trimmed);

  if (isShortTitle) {
    return { title: trimmed, body: undefined };
  }

  return {
    title: undefined,
    body: trimmed || undefined,
  };
}

function BrazilFlag({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 14" className={className} aria-hidden="true">
      <rect width="20" height="14" rx="1" fill="#009B3A" />
      <polygon points="10,1.4 18.2,7 10,12.6 1.8,7" fill="#FEDD00" />
      <circle cx="10" cy="7" r="2.5" fill="#002776" />
    </svg>
  );
}

function ReviewItem({
  review,
  index,
  onOpenMedia,
}: {
  review: Review;
  index: number;
  onOpenMedia: (media: OpenMedia) => void;
}) {
  const userName =
    typeof review.userName === "string" && review.userName.trim().length > 0
      ? review.userName.trim()
      : "Cliente";
  const initial = userName.charAt(0).toUpperCase();
  const tone = AVATAR_TONES[index % AVATAR_TONES.length];
  const dateLabel =
    formatReviewDate(review.date) ||
    formatReviewDate(review.createdAt ? Date.parse(review.createdAt) : undefined);
  const { title, body } = splitReviewMessage(review.message);
  const canOpenImage = Boolean(review.mediaUrl) && review.mediaType === "image";
  const canOpenVideo = Boolean(review.mediaUrl) && review.mediaType === "video";

  function handleOpenMedia() {
    if (!review.mediaUrl || (!canOpenImage && !canOpenVideo)) {
      return;
    }

    onOpenMedia({
      url: review.mediaUrl,
      userName,
      dateLabel,
      mediaType: canOpenVideo ? "video" : "image",
    });
  }

  return (
    <article className="flex flex-col gap-3 py-4">
      <div className="inline-flex w-fit items-center gap-2 rounded-full bg-muted py-0.5 pr-3 pl-0.5">
        <Avatar className="size-7">
          <AvatarFallback className={cn("text-xs font-semibold text-white", tone)}>
            {initial}
          </AvatarFallback>
        </Avatar>
        <p className="text-sm text-foreground">{userName}</p>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
        <span className="flex items-center gap-0.5 text-amber-400" aria-label="5 de 5 estrelas">
          {Array.from({ length: 5 }).map((_, starIndex) => (
            <Star key={starIndex} className="size-3.5 fill-current" />
          ))}
        </span>
        <span className="inline-flex text-sky-600" title="Compra verificada">
          <CircleCheck className="size-4" aria-hidden="true" />
          <span className="sr-only">Compra verificada</span>
        </span>
        <BrazilFlag className="h-3.5 w-5" />
        <span className="sr-only">Brasil</span>
        {dateLabel ? <span>avaliado em {dateLabel}</span> : null}
      </div>

      <div className="flex items-start gap-3">
        {(canOpenImage || canOpenVideo) && review.mediaUrl ? (
          <button
            type="button"
            onClick={handleOpenMedia}
            className="relative size-20 shrink-0 overflow-hidden rounded-md bg-muted ring-1 ring-foreground/10 focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={
              canOpenVideo
                ? `Reproduzir vídeo enviado por ${userName}`
                : `Abrir foto enviada por ${userName}`
            }
          >
            {canOpenImage ? (
              <Image
                fill
                src={review.mediaUrl}
                alt=""
                sizes="80px"
                className="object-cover"
              />
            ) : (
              <video
                src={review.mediaUrl}
                className="size-full object-cover"
                muted
                playsInline
                preload="metadata"
              />
            )}
            {canOpenVideo ? (
              <span className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
                <span className="flex size-7 items-center justify-center rounded-full bg-black/60">
                  <Play className="size-3.5 fill-white text-white" aria-hidden="true" />
                </span>
              </span>
            ) : null}
          </button>
        ) : null}

        <div className="flex min-w-0 flex-col gap-1">
          {title ? <p className="text-sm font-medium text-foreground">{title}</p> : null}
          {body ? <p className="text-sm leading-6 text-muted-foreground">{body}</p> : null}
        </div>
      </div>
    </article>
  );
}

export function CustomerReviews({ reviews, isLoading }: CustomerReviewsProps) {
  const [openMedia, setOpenMedia] = useState<OpenMedia | null>(null);
  const [isMediaOpen, setIsMediaOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [page, setPage] = useState(1);
  const pageCount = Math.ceil(reviews.length / REVIEWS_PER_PAGE);
  const currentPage = pageCount === 0 ? 1 : Math.min(page, pageCount);
  const pageStart = (currentPage - 1) * REVIEWS_PER_PAGE;
  const visibleReviews = reviews.slice(pageStart, pageStart + REVIEWS_PER_PAGE);

  useEffect(() => {
    if (page > pageCount && pageCount > 0) {
      setPage(pageCount);
    }
  }, [page, pageCount]);

  function handlePageChange(nextPage: number) {
    if (nextPage < 1 || nextPage > pageCount || nextPage === currentPage) {
      return;
    }

    setPage(nextPage);

    const heading = document.getElementById("customer-reviews-heading");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    heading?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  }

  return (
    <section aria-labelledby="customer-reviews-heading" className="mb-10 flex flex-col gap-4">
      <h2 id="customer-reviews-heading" className="text-xl font-semibold text-foreground">
        Avaliações
        {!isLoading ? (
          <span className="ml-2 text-base font-normal text-muted-foreground">({reviews.length})</span>
        ) : null}
      </h2>

      <div className="overflow-hidden rounded-xl bg-card px-4 ring-1 ring-foreground/10">
        {isLoading ? (
          <p className="py-8 text-center text-sm text-muted-foreground">Carregando avaliações...</p>
        ) : reviews.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Ainda não há avaliações para este produto.
          </p>
        ) : (
          visibleReviews.map((review, index) => (
            <div key={review._id}>
              {index > 0 ? <Separator /> : null}
              <ReviewItem
                review={review}
                index={pageStart + index}
                onOpenMedia={(media) => {
                 
                  setOpenMedia(media);
                  setIsMediaOpen(true);
                }}
              />
            </div>
          ))
        )}
      </div>

      {pageCount > 1 ? (
        <Pagination aria-label="Paginação das avaliações" className="py-4">
          <PaginationContent className="gap-1">
            <PaginationItem>
              <PaginationLink
                href="#customer-reviews-heading"
                aria-label="Página anterior"
                aria-disabled={currentPage === 1}
                className={cn(
                  "border-transparent bg-transparent text-base text-muted-foreground shadow-none hover:bg-transparent hover:text-foreground",
                  currentPage === 1 && "pointer-events-none opacity-40",
                )}
                onClick={(event) => {
                  event.preventDefault();
                  handlePageChange(currentPage - 1);
                }}
              >
                ‹
              </PaginationLink>
            </PaginationItem>

            {Array.from({ length: pageCount }, (_, index) => {
              const pageNumber = index + 1;
              

              return (
                <PaginationItem key={pageNumber}>
                  <PaginationLink
                    href="#customer-reviews-heading"
                    isActive={pageNumber === currentPage}
                    aria-label={`Página ${pageNumber}`}
                    className={cn(
                      "border-transparent bg-transparent text-sm shadow-none hover:bg-transparent",
                      pageNumber === currentPage
                        ? "font-medium text-foreground"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                    onClick={(event) => {
                      event.preventDefault();
                      handlePageChange(pageNumber);
                    }}
                  >
                    {pageNumber}
                  </PaginationLink>
                </PaginationItem>
              );
            })}

            <PaginationItem>
              <PaginationLink
                href="#customer-reviews-heading"
                aria-label="Próxima página"
                aria-disabled={currentPage === pageCount}
                className={cn(
                  "border-transparent bg-transparent text-base text-muted-foreground shadow-none hover:bg-transparent hover:text-foreground",
                  currentPage === pageCount && "pointer-events-none opacity-40",
                )}
                onClick={(event) => {
                  event.preventDefault();
                  handlePageChange(currentPage + 1);
                }}
              >
                ›
              </PaginationLink>
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      ) : null}

      <Dialog
        open={isMediaOpen}
        onOpenChange={(open) => {
          if (!open) {
            videoRef.current?.pause();
          }
          setIsMediaOpen(open);
        }}
        onOpenChangeComplete={(open) => {
          if (!open) {
            setOpenMedia(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader className="pr-8">
            <DialogTitle>{openMedia?.userName ?? "Foto da avaliação"}</DialogTitle>
            <DialogDescription>
              {openMedia?.dateLabel
                ? `avaliado em ${openMedia.dateLabel}`
                : "Mídia enviada na avaliação"}
            </DialogDescription>
          </DialogHeader>

          {openMedia?.mediaType === "image" ? (
            <div className="relative h-[min(70vh,720px)] w-full">
              <Image
                fill
                src={openMedia.url}
                alt={`Foto enviada por ${openMedia.userName}`}
                sizes="(max-width: 768px) calc(100vw - 2rem), 768px"
                className="object-contain"
              />
            </div>
          ) : null}

          {openMedia?.mediaType === "video" ? (
            <video
              ref={videoRef}
              src={openMedia.url}
              controls
              autoPlay
              playsInline
              className="max-h-[70vh] w-full rounded-lg"
            />
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  );
}
