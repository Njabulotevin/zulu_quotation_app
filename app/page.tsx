"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

import {
    money,
    type Item,
    type Quotation,
    calculateSubtotal,
    calculateDiscount,
    calculateTotal,
} from "../lib/quotation";

import { generatePDF } from "../lib/pdf";

// ========================================
// PDF VIEWER
// ========================================

const QuotationPDFViewer = dynamic(
    () => import("../components/QuotationPDFViewer"),
    {
        ssr: false,
        loading: () => (
            <div className="flex h-full w-full items-center justify-center">
                <p className="text-sm text-gray-500">
                    Loading PDF preview...
                </p>
            </div>
        ),
    }
);

// ========================================
// INITIAL QUOTATION
// ========================================

const initial: Quotation = {
    type: "quotation",
    paymentStatus: "unpaid",

    number: "GZ-001",
    date: new Date().toISOString().slice(0, 10),
    dueDate: new Date().toISOString().slice(0, 10),

    businessAddress: "",

    clientName: "",
    clientEmail: "",
    clientPhone: "",
    clientAddress: "",

    discountPercentage: 0,

    items: [
        {
            id: "first",
            description: "Photography package",
            quantity: 1,
            unitPrice: 1500,
        },
    ],
};
// ========================================
// MAIN COMPONENT
// ========================================

export default function Home() {
    // ========================================
    // STATE
    // ========================================

    const [data, setData] = useState<Quotation>(initial);

    const [status, setStatus] = useState("");

    const [recipient, setRecipient] = useState("");

    const [sending, setSending] = useState(false);

    const [generating, setGenerating] = useState(false);

    // ========================================
    // UPDATE QUOTATION DETAILS
    // ========================================

    const update = (
        key: keyof Pick<
            Quotation,
            | "number"
            | "date"
            | "dueDate"
            | "businessAddress"
            | "clientName"
            | "clientEmail"
            | "clientPhone"
            | "clientAddress"
        >,
        value: string
    ) => {
        setData((prev) => ({
            ...prev,
            [key]: value,
        }));
    };

    // ========================================
    // UPDATE QUOTATION ITEM
    // ========================================

    const updateItem = (
        id: string,
        key: keyof Omit<Item, "id">,
        value: string
    ) => {
        setData((prev) => ({
            ...prev,

            items: prev.items.map((item) =>
                item.id === id
                    ? {
                        ...item,

                        [key]:
                            key === "description"
                                ? value
                                : Math.max(0, Number(value) || 0),
                    }
                    : item
            ),
        }));
    };

    // ========================================
    // ADD QUOTATION ITEM
    // ========================================

    const addItem = () => {
        setData((prev) => ({
            ...prev,

            items: [
                ...prev.items,
                {
                    id: crypto.randomUUID(),
                    description: "",
                    quantity: 1,
                    unitPrice: 0,
                },
            ],
        }));
    };

    // ========================================
    // REMOVE QUOTATION ITEM
    // ========================================

    const removeItem = (id: string) => {
        setData((prev) => ({
            ...prev,

            items: prev.items.filter(
                (item) => item.id !== id
            ),
        }));
    };

    // ========================================
    // UPDATE DISCOUNT
    // ========================================

    const updateDiscount = (value: string) => {
        const percentage = Math.min(
            100,
            Math.max(0, Number(value) || 0)
        );

        setData((prev) => ({
            ...prev,
            discountPercentage: percentage,
        }));
    };

    // ========================================
    // GENERATE PDF
    // ========================================

    const build = async (): Promise<Blob> => {
        return generatePDF(data);
    };

    // ========================================
    // DOWNLOAD PDF
    // ========================================

    const download = async () => {
        setGenerating(true);
        setStatus("");

        try {
            const blob = await build();

            const url = URL.createObjectURL(blob);

            const link = document.createElement("a");

            link.href = url;

            link.download = `${data.type}-${data.number || "draft"}.pdf`;

            document.body.appendChild(link);

            link.click();

            document.body.removeChild(link);

            setStatus("PDF downloaded successfully.");

            setTimeout(() => {
                URL.revokeObjectURL(url);
            }, 10000);
        } catch (error) {
            console.error("PDF download error:", error);

            setStatus("Unable to download the PDF.");
        } finally {
            setGenerating(false);
        }
    };

    // ========================================
    // PRINT PDF
    // ========================================

    const print = async () => {
        // Open immediately to avoid popup blockers
        const printWindow = window.open("", "_blank");

        if (!printWindow) {
            setStatus(
                "Please allow popups to print the quotation."
            );
            return;
        }

        setGenerating(true);
        setStatus("");

        try {
            const blob = await build();

            const url = URL.createObjectURL(blob);

            printWindow.location.href = url;

            setStatus(
                "Use the PDF viewer's print button in the opened tab."
            );

            setTimeout(() => {
                URL.revokeObjectURL(url);
            }, 120000);
        } catch (error) {
            console.error("PDF print error:", error);

            printWindow.close();

            setStatus("Unable to open the PDF.");
        } finally {
            setGenerating(false);
        }
    };

    // ========================================
    // SEND PDF VIA EMAIL
    // ========================================

    const send = async () => {
        if (
            !recipient.trim() ||
            !/^\S+@\S+\.\S+$/.test(recipient)
        ) {
            setStatus("Enter a valid recipient email.");
            return;
        }

        setSending(true);
        setStatus("Sending quotation...");

        try {
            const blob = await build();

            const buffer = await blob.arrayBuffer();

            const bytes = Array.from(
                new Uint8Array(buffer)
            );

            const res = await fetch("/api/send", {
                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                },

                body: JSON.stringify({
                    recipient,
                    documentType: data.type,
                    documentNumber: data.number,
                    pdf: bytes,
                }),
            });

            const json = await res.json();

            if (!res.ok) {
                throw new Error(
                    json.error || "Failed to send quotation"
                );
            }

            setStatus("Quotation emailed successfully.");
        } catch (error) {
            console.error("Email error:", error);

            setStatus(
                error instanceof Error
                    ? error.message
                    : "Unable to send quotation."
            );
        } finally {
            setSending(false);
        }
    };

    // ========================================
    // CALCULATIONS
    // ========================================

    const subtotal = calculateSubtotal(data.items);

    const discount = calculateDiscount(
        subtotal,
        data.discountPercentage
    );

    const total = calculateTotal(data);

    // ========================================
    // RENDER
    // ========================================

    return (
        <main className="invoice-app">

            {/* =====================================
          APPLICATION HEADER
      ======= */}

            <header className="invoice-header">
                <div>
                    <h1>Given Zulu Photography</h1>

                    <p>Quotation generator</p>
                </div>

        {/*        <span className="badge">*/}
        {/*  A4 PDF*/}
        {/*</span>*/}
            </header>

            {/* =====================================
          APPLICATION CONTENT
      ===================================== */}

            <div className="invoice-layout">

                {/* =====================================
            LEFT PANEL: QUOTATION SETTINGS
        ===================================== */}

                <section className="panel invoice-settings">

                    <div className="document-type-section">
                        <h2>Document type</h2>

                        <div className="document-type-switch">
                            <button
                                type="button"
                                className={data.type === "quotation" ? "active" : ""}
                                onClick={() =>
                                    setData((prev) => ({
                                        ...prev,
                                        type: "quotation",
                                    }))
                                }
                            >
                                Quotation
                            </button>

                            <button
                                type="button"
                                className={data.type === "invoice" ? "active" : ""}
                                onClick={() =>
                                    setData((prev) => ({
                                        ...prev,
                                        type: "invoice",
                                    }))
                                }
                            >
                                Invoice
                            </button>
                        </div>
                    </div>

                    {data.type === "invoice" && (
                        <div className="payment-status-section">
                            <h2>Payment status</h2>

                            <label>
                                Status

                                <select
                                    value={data.paymentStatus}
                                    onChange={(e) =>
                                        setData((prev) => ({
                                            ...prev,
                                            paymentStatus:
                                                e.target.value === "paid"
                                                    ? "paid"
                                                    : "unpaid",
                                        }))
                                    }
                                >
                                    <option value="unpaid">Unpaid</option>
                                    <option value="paid">Paid</option>
                                </select>
                            </label>
                        </div>
                    )}



                    {/* QUOTATION DETAILS */}

                    <h2>
                        {data.type === "invoice"
                            ? "Invoice details"
                            : "Quotation details"}
                    </h2>

                    <div className="two">
                        <label>
                            {data.type === "invoice"
                                ? "Invoice number"
                                : "Quote number"}

                            <input
                                value={data.number}
                                onChange={(e) =>
                                    update("number", e.target.value)
                                }
                                placeholder="GZ-001"
                            />
                        </label>

                        <label>
                            {data.type === "invoice"
                                ? "Invoice date"
                                : "Quote date"}

                            <input
                                type="date"
                                value={data.date}
                                onChange={(e) =>
                                    update("date", e.target.value)
                                }
                            />
                        </label>
                    </div>

                    {/* DUE DATE */}

                    <label>
                        Due date

                        <input
                            type="date"
                            value={data.dueDate}
                            onChange={(e) =>
                                update("dueDate", e.target.value)
                            }
                        />
                    </label>

                    <h2>Business details</h2>

                    <label>
                        Business address (optional)

                        <textarea
                            value={data.businessAddress || ""}
                            onChange={(e) =>
                                update("businessAddress", e.target.value)
                            }
                            placeholder="Street address, suburb, city, postal code"
                            rows={3}
                            className="address-input"
                        />
                    </label>

                    {/* =====================================
              CLIENT DETAILS
          ===================================== */}

                    <h2>Client details</h2>

                    <label>
                        Client name

                        <input
                            value={data.clientName}
                            onChange={(e) =>
                                update("clientName", e.target.value)
                            }
                            placeholder="Client full name"
                        />
                    </label>

                    <label>
                        Email

                        <input
                            type="email"
                            value={data.clientEmail}
                            onChange={(e) =>
                                update("clientEmail", e.target.value)
                            }
                            placeholder="client@example.com"
                        />
                    </label>

                    <label>
                        Phone

                        <input
                            value={data.clientPhone}
                            onChange={(e) =>
                                update("clientPhone", e.target.value)
                            }
                            placeholder="+27 ..."
                        />
                    </label>

                    <label>
                        Client address (optional)

                        <textarea
                            value={data.clientAddress || ""}
                            onChange={(e) =>
                                update("clientAddress", e.target.value)
                            }
                            placeholder="Street address, suburb, city, postal code"
                            rows={3}
                            className="address-input"
                        />
                    </label>

                    {/* =====================================
              QUOTATION ITEMS
          ===================================== */}

                    <div className="section-title">
                        <h2>Quotation items</h2>

                        <button
                            type="button"
                            className="secondary"
                            onClick={addItem}
                        >
                            + Add item
                        </button>
                    </div>

                    {data.items.map((item, index) => (
                        <div
                            className="item"
                            key={item.id}
                        >

                            {/* ITEM HEADER */}

                            <div className="section-title">
                                <strong>
                                    Item {index + 1}
                                </strong>

                                <button
                                    type="button"
                                    className="text-button"
                                    onClick={() =>
                                        removeItem(item.id)
                                    }
                                >
                                    Remove
                                </button>
                            </div>

                            {/* DESCRIPTION */}

                            <label>
                                Description

                                <input
                                    value={item.description}
                                    onChange={(e) =>
                                        updateItem(
                                            item.id,
                                            "description",
                                            e.target.value
                                        )
                                    }
                                    placeholder="Photography service"
                                />
                            </label>

                            {/* QUANTITY AND PRICE */}

                            <div className="two">
                                <label>
                                    Quantity

                                    <input
                                        type="number"
                                        min="0"
                                        step="1"
                                        value={item.quantity}
                                        onChange={(e) =>
                                            updateItem(
                                                item.id,
                                                "quantity",
                                                e.target.value
                                            )
                                        }
                                    />
                                </label>

                                <label>
                                    Unit price (R)

                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={item.unitPrice}
                                        onChange={(e) =>
                                            updateItem(
                                                item.id,
                                                "unitPrice",
                                                e.target.value
                                            )
                                        }
                                    />
                                </label>
                            </div>

                            {/* ITEM AMOUNT */}

                            <div className="item-total">
                                Amount:{" "}
                                {money(
                                    item.quantity * item.unitPrice
                                )}
                            </div>
                        </div>
                    ))}

                    {/* =====================================
              DISCOUNT
          ===================================== */}

                    <h2>Discount</h2>

                    <label>
                        Discount percentage (%)

                        <input
                            type="number"
                            min="0"
                            max="100"
                            step="0.01"
                            value={data.discountPercentage}
                            onChange={(e) =>
                                updateDiscount(e.target.value)
                            }
                        />
                    </label>

                    {/* =====================================
              TOTALS
          ===================================== */}

                    <div className="mt-6 space-y-3">

                        {/* SUBTOTAL */}

                        <div className="flex justify-between text-sm">
                            <span>Subtotal</span>

                            <strong>
                                {money(subtotal)}
                            </strong>
                        </div>

                        {/* DISCOUNT */}

                        <div className="flex justify-between text-sm">
              <span>
                Discount ({data.discountPercentage}%)
              </span>

                            <strong>
                                -{money(discount)}
                            </strong>
                        </div>

                        {/* GRAND TOTAL */}

                        <div className="grand-total">
                            <strong>Total</strong>

                            <strong>
                                {money(total)}
                            </strong>
                        </div>

                    </div>

                </section>

                {/* =====================================
            RIGHT PANEL: PDF PREVIEW
        ===================================== */}

                {/* MIDDLE: PDF PREVIEW */}
                <section className="panel invoice-preview-panel">
                    <h2>
                        {data.type === "invoice"
                            ? "Invoice Preview"
                            : "Quotation Preview"}
                    </h2>

                    <div className="pdf-wrap">
                        <QuotationPDFViewer quotation={data} />
                    </div>
                </section>

                {/* RIGHT: PDF ACTIONS */}
                <aside className="panel pdf-actions-panel">
                    <h2>PDF Actions</h2>

                    <button
                        type="button"
                        onClick={download}
                        disabled={generating || sending}
                    >
                        {generating ? "Generating..." : "Download PDF"}
                    </button>

                    <button
                        type="button"
                        className="secondary"
                        onClick={print}
                        disabled={generating || sending}
                    >
                        Print PDF
                    </button>

                    <div className="pdf-email-action">
                        <h3>Send by email</h3>

                        <label>
                            Recipient email

                            <input
                                type="email"
                                value={recipient}
                                onChange={(e) => setRecipient(e.target.value)}
                                placeholder="client@example.com"
                            />
                        </label>

                        <button
                            type="button"
                            onClick={send}
                            disabled={sending || generating}
                        >
                            {sending ? "Sending..." : "Send PDF"}
                        </button>
                    </div>

                    <p className="status" role="status">
                        {status}
                    </p>
                </aside>

            </div>
        </main>
    );
}
