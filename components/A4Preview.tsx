"use client";

import { useEffect, useRef, useState } from "react";

import QuotationPreview from "./QuotationPreview";

import type { Quotation } from "../lib/quotation";

interface A4PreviewProps {
    quotation: Quotation;
    quotationRef: React.RefObject<HTMLDivElement | null>;
}

export default function A4Preview({
                                      quotation,
                                      quotationRef,
                                  }: A4PreviewProps) {
    const containerRef = useRef<HTMLDivElement>(null);

    const [scale, setScale] = useState(1);

    const [pageSize, setPageSize] = useState({
        width: 794,
        height: 1123,
    });

    useEffect(() => {
        const container = containerRef.current;
        const documentElement = quotationRef.current;

        if (!container || !documentElement) return;

        const updateScale = () => {
            const availableWidth = container.clientWidth;

            const documentWidth = documentElement.offsetWidth;
            const documentHeight = documentElement.offsetHeight;

            if (!availableWidth || !documentWidth || !documentHeight) {
                return;
            }

            // Scale based on WIDTH only
            const nextScale = Math.min(
                availableWidth / documentWidth,
                1
            );

            setScale(nextScale);

            setPageSize({
                width: documentWidth,
                height: documentHeight,
            });
        };

        const observer = new ResizeObserver(updateScale);

        observer.observe(container);
        observer.observe(documentElement);

        updateScale();

        return () => observer.disconnect();
    }, [quotationRef]);

    return (
        <div
            ref={containerRef}
            className="h-full w-full overflow-y-auto overflow-x-hidden"
        >
            <div className="flex justify-center">
                <div
                    style={{
                        width: pageSize.width * scale,
                        height: pageSize.height * scale,
                        flexShrink: 0,
                        position: "relative",
                    }}
                >
                    <div
                        style={{
                            width: pageSize.width,
                            height: pageSize.height,
                            transform: `scale(${scale})`,
                            transformOrigin: "top left",
                            boxShadow: "0 4px 20px rgba(0,0,0,0.12)",
                        }}
                    >
                        <QuotationPreview
                            ref={quotationRef}
                            quotation={quotation}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
