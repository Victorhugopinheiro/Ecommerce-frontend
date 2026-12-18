"use client";

import { Children, type ReactNode } from "react";

/**
 * Product row that peeks the next card on small screens.
 * Card width is (visible width − gap) / 1.5, so one full card and half of the next stay in view.
 */
export function ProductScroll({ children }: { children: ReactNode }) {
    return (
        <div className="@container mt-10 px-4 md:px-0">
            <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain scrollbar-none [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-3 md:gap-5 md:overflow-visible lg:grid-cols-4">
                {Children.map(children, (child) => (
                    <div className="w-[calc((100cqw-1rem)/1.5)] min-w-0 shrink-0 snap-start overflow-hidden md:w-auto ">
                        {child}
                    </div>
                ))}
            </div>
        </div>
    );
}
