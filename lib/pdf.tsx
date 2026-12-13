import { pdf } from "@react-pdf/renderer";

import QuotationDocument from "../components/QuotationDocument";

import type { Quotation } from "./quotation";

export async function generatePDF(
    quotation: Quotation
): Promise<Blob> {
    return pdf(
        <QuotationDocument quotation={quotation} />
    ).toBlob();
}
