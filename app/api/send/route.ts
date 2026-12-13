import {NextResponse} from 'next/server';
import {Resend} from 'resend';

export const runtime = 'nodejs';

export async function POST(request: Request) {
    if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) return NextResponse.json({error: 'Configure RESEND_API_KEY and EMAIL_FROM in .env.local first.'}, {status: 503});
    try {
        const {
            recipient,
            documentType,
            documentNumber,
            pdf,
        } = await request.json();
        if (typeof recipient !== 'string' || !/^\S+@\S+\.\S+$/.test(recipient) || !Array.isArray(pdf) || pdf.length > 8_000_000 || !pdf.every((n: unknown) => Number.isInteger(n) && (n as number) >= 0 && (n as number) <= 255)) return NextResponse.json({error: 'Invalid recipient or PDF.'}, {status: 400});

        if (
            documentType !== "quotation" &&
            documentType !== "invoice"
        ) {
            return NextResponse.json(
                { error: "Invalid document type." },
                { status: 400 }
            );
        }

        const bytes = Buffer.from(pdf);
        if (bytes.subarray(0, 5).toString() !== '%PDF-') return NextResponse.json({error: 'Invalid PDF.'}, {status: 400});
        const safeNumber = String(documentNumber || "draft")
            .replace(/[^a-zA-Z0-9_-]/g, "")
            .slice(0, 50);

        const documentTitle =
            documentType === "invoice"
                ? "Invoice"
                : "Quotation";
        const resend = new Resend(process.env.RESEND_API_KEY);
        const { error } = await resend.emails.send({
            from: process.env.EMAIL_FROM!,
            to: recipient,

            subject: `Given Zulu Photography ${documentTitle} ${safeNumber}`,

            text:
                `Please find your ${documentTitle.toLowerCase()} attached.\n\n` +
                "Kind regards,\nGiven Zulu Photography",

            attachments: [
                {
                    filename: `${documentType}-${safeNumber}.pdf`,
                    content: bytes,
                },
            ],
        });
        if (error) return NextResponse.json({error: error.message}, {status: 502});
        return NextResponse.json({success: true});
    } catch {
        return NextResponse.json({error: 'Unable to send email.'}, {status: 500});
    }
}
