"use client";

import { useEffect, useRef, useState } from "react";

import { generatePDF } from "../lib/pdf";

import type { Quotation } from "../lib/quotation";

interface Props {
    quotation: Quotation;
}

export default function QuotationPDFViewer({
                                               quotation,
                                           }: Props) {
    const [pdfUrl, setPdfUrl] = useState<string>("");

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");

    const currentUrlRef = useRef<string>("");

    const generationRef = useRef(0);

    useEffect(() => {
        const generationId = ++generationRef.current;

        const timer = setTimeout(async () => {
            setLoading(true);
            setError("");

            try {
                const blob = await generatePDF(quotation);

                // Ignore outdated PDF generations
                if (generationId !== generationRef.current) {
                    return;
                }

                const newUrl = URL.createObjectURL(blob);

                const previousUrl = currentUrlRef.current;

                currentUrlRef.current = newUrl;

                setPdfUrl(newUrl);

                if (previousUrl) {
                    URL.revokeObjectURL(previousUrl);
                }
            } catch (err) {
                if (generationId === generationRef.current) {
                    console.error("PDF preview error:", err);

                    setError("Unable to update PDF preview.");
                }
            } finally {
                if (generationId === generationRef.current) {
                    setLoading(false);
                }
            }
        }, 600);

        return () => {
            clearTimeout(timer);
            generationRef.current++;
        };
    }, [quotation]);

    useEffect(() => {
        return () => {
            if (currentUrlRef.current) {
                URL.revokeObjectURL(currentUrlRef.current);
            }
        };
    }, []);

    return (
        <div className="relative h-full w-full overflow-hidden">
            {/* PDF VIEWER */}

            {pdfUrl ? (
                <iframe
                    src={`${pdfUrl}#toolbar=0`}
                    title="Quotation PDF Preview"
                    className="h-full w-full border-0"
                />
            ) : (
                <div className="flex h-full items-center justify-center">
                    <p className="text-sm text-gray-500">
                        Generating PDF preview...
                    </p>
                </div>
            )}

            {/* UPDATE INDICATOR */}

            {loading && pdfUrl && (
                <div className="absolute right-3 top-3 rounded-md bg-white px-3 py-2 text-xs shadow">
                    Updating preview...
                </div>
            )}

            {/* ERROR */}

            {error && (
                <div className="absolute bottom-3 left-3 right-3 rounded-md bg-red-50 p-3 text-xs text-red-700">
                    {error}
                </div>
            )}
        </div>
    );
}
