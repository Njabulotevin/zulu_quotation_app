"use client";

import { forwardRef } from "react";
import { money, type Quotation } from "../lib/quotation";

interface QuotationPreviewProps {
    quotation: Quotation;
}

const QuotationPreview = forwardRef<
    HTMLDivElement,
    QuotationPreviewProps
>(({ quotation }, ref) => {
    const total = quotation.items.reduce(
        (sum, item) => sum + item.quantity * item.unitPrice,
        0
    );

    const formattedDate = quotation.date
        ? new Date(`${quotation.date}T12:00:00`).toLocaleDateString(
            "en-ZA",
            {
                day: "numeric",
                month: "long",
                year: "numeric",
            }
        )
        : "";

    return (
        <div
            ref={ref}
            className="relative flex bg-white text-[#30291f]"
            style={{
                width: "210mm",
                height: "297mm",
                minWidth: "210mm",
                overflow: "hidden",
            }}
        >
            {/* LEFT SIDEBAR */}
            <aside className="relative flex w-[35.6%] flex-col bg-[#C6A056] text-white">
                {/* Decorative background */}
                <div className="pointer-events-none absolute left-0 top-40 select-none font-serif text-[260px] leading-none text-white/10">
                    Z
                </div>

                {/* BRANDING */}
                <div className="relative z-10 px-4 pt-10">
                    <div className="mx-auto flex h-44 w-44 flex-col items-center justify-center rounded-full border-[6px] border-white bg-[#C6A056] text-center shadow-lg">
                        <div className="font-serif text-5xl">
                            GZ
                        </div>

                        <div className="mt-2 font-serif text-sm tracking-[3px]">
                            GIVEN ZULU
                        </div>

                        <div className="mt-1 text-[7px] tracking-[3px]">
                            PHOTOGRAPHY
                        </div>
                    </div>
                </div>

                {/* PAYMENT TERMS */}
                <div className="relative z-10 mt-auto px-5 pb-32 text-[10px] leading-[1.4]">
                    <h3 className="mb-3 text-xs font-bold uppercase">
                        Payment Terms
                    </h3>

                    <p className="mb-4">
                        A 50% NON REFUNDABLE deposit is required to
                        confirm any booking of Given Zulu Photography.
                        Bookings are made on a strictly first-come-first-served
                        basis.
                    </p>

                    <p className="mb-4">
                        Dates will ONLY be secured upon receipt of
                        the deposit. The deposit will be at the
                        Photographer&apos;s discretion at the time
                        of contract signing.
                    </p>

                    <p className="mb-4">
                        The deposit is usually necessary for events
                        that are scheduled some time out.
                    </p>

                    <p>
                        Your packages will be delivered within 8 weeks
                        after the shoot. For any questions, don&apos;t
                        hesitate to contact us. Thank you for contacting us.
                    </p>
                </div>
            </aside>

            {/* MAIN CONTENT */}
            <div className="flex min-w-0 flex-1 flex-col">
                {/* HEADER */}
                <div className="px-6 pt-10">
                    <div className="flex items-start justify-between gap-3">
                        <h1 className="text-[28px] font-bold text-[#C6A056]">
                            Quotation
                        </h1>

                        <div className="text-right">
                            <div className="bg-[#C6A056] px-4 py-3 text-[10px] text-white">
                                Quote #: {quotation.number}
                            </div>

                            <p className="mt-2 text-[10px] text-[#C6A056]">
                                {formattedDate}
                            </p>
                        </div>
                    </div>

                    {/* CLIENT DETAILS */}
                    <div className="mt-8 text-[11px]">
                        <h3 className="mb-2 font-bold text-[#C6A056]">
                            Client Details:
                        </h3>

                        <p>
              <span className="font-semibold text-[#C6A056]">
                Name:
              </span>{" "}
                            {quotation.clientName || "Client name"}
                        </p>

                        {quotation.clientEmail && (
                            <p className="mt-1">
                <span className="font-semibold text-[#C6A056]">
                  Email:
                </span>{" "}
                                {quotation.clientEmail}
                            </p>
                        )}

                        {quotation.clientPhone && (
                            <p className="mt-1">
                <span className="font-semibold text-[#C6A056]">
                  Phone:
                </span>{" "}
                                {quotation.clientPhone}
                            </p>
                        )}
                    </div>
                </div>

                {/* QUOTATION ITEMS */}
                <div className="mt-10 px-6">
                    <table className="w-full border-collapse text-[10px]">
                        <thead>
                        <tr className="bg-[#C6A056] text-white">
                            <th className="px-2 py-3 text-left">
                                Description
                            </th>

                            <th className="px-2 py-3 text-center">
                                Qty
                            </th>

                            <th className="px-2 py-3 text-right">
                                Price
                            </th>

                            <th className="px-2 py-3 text-right">
                                Amount
                            </th>
                        </tr>
                        </thead>

                        <tbody>
                        {quotation.items.map((item) => (
                            <tr
                                key={item.id}
                                className="border-b border-gray-200"
                            >
                                <td className="break-words px-2 py-3">
                                    {item.description || "Service description"}
                                </td>

                                <td className="px-2 py-3 text-center">
                                    {item.quantity}
                                </td>

                                <td className="px-2 py-3 text-right">
                                    {money(item.unitPrice)}
                                </td>

                                <td className="px-2 py-3 text-right">
                                    {money(item.quantity * item.unitPrice)}
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>

                    {/* TOTAL */}
                    <div className="mt-5 flex justify-end">
                        <div className="flex w-48 justify-between border-t-2 border-[#C6A056] pt-3 text-xs font-bold">
                            <span>Total</span>

                            <span className="text-[#C6A056]">
                {money(total)}
              </span>
                        </div>
                    </div>
                </div>

                {/* BANKING DETAILS */}
                <div className="mt-auto px-6 pb-32 text-[10px]">
                    <h3 className="mb-2 text-xs font-bold text-[#65502B]">
                        PAYABLE TO
                    </h3>

                    <div className="leading-[1.4] text-[#C6A056]">
                        <p>Given Zulu Photography</p>
                        <p>Bank Name: Nedbank</p>
                        <p>Account Number: 1197743375</p>
                        <p>Branch Code: 198765</p>
                    </div>
                </div>
            </div>

            {/* FOOTER */}
            <footer className="absolute bottom-0 left-0 flex h-[105px] w-full items-start justify-between bg-[#65502B] px-5 py-5 text-[10px] text-white">
                <div>
                    <p className="font-bold">
                        Email Us:
                    </p>

                    <p>info@givenzuluphotography.com</p>

                    <p className="mt-3 font-bold">
                        Call or WhatsApp
                    </p>

                    <p>(+27) 78 721 8721</p>
                </div>

                <div className="text-right">
                    <p className="font-bold">
                        Follow Us on Socials
                    </p>

                    <p>@givenzuluphotography</p>
                </div>
            </footer>
        </div>
    );
});

QuotationPreview.displayName = "QuotationPreview";

export default QuotationPreview;
