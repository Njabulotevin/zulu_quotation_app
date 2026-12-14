import {
    Document,
    Page,
    View,
    Text,
    Image,
    Font,
    StyleSheet,
} from "@react-pdf/renderer";

import {
    type Quotation,
    money,
    calculateSubtotal,
    calculateDiscount,
    calculateTotal,
} from "../lib/quotation";

// ========================================
// ASSETS
// ========================================

const getAssetUrl = (path: string): string => {
    if (typeof window === "undefined") {
        return path;
    }

    return `${window.location.origin}${path}`;
};

const ASSETS = {
    logo: getAssetUrl("/images/logo.png"),
    watermark: getAssetUrl("/images/watermark.png"),
    font: getAssetUrl("/fonts/EuphoriaScript-Regular.ttf"),
};

// ========================================
// FONT REGISTRATION
// ========================================

Font.register({
    family: "EuphoriaScript",
    src: ASSETS.font,
});

Font.registerHyphenationCallback((word) => [word]);

// ========================================
// COLORS
// ========================================

const COLORS = {
    background: "#F7F7F7",
    gold: "#C6A056",
    darkGold: "#A47F3C",
    brown: "#65502B",
    text: "#30291F",
    muted: "#777777",
    border: "#E8E0D3",
    white: "#FFFFFF",
};

// ========================================
// PDF STYLES
// ========================================

const styles = StyleSheet.create({
    addressRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: 28,
        gap: 24,
    },

    clientSection: {
        width: "50%",
    },

    businessAddressSection: {
        width: "45%",
        alignItems: "flex-end",
    },

    businessAddress: {
        width: "100%",
        fontSize: 9,
        lineHeight: 1.5,
        color: COLORS.muted,
        textAlign: "right",
    },
    businessInfo: {
        width: "42%",
        alignItems: "flex-start",
    },

    clientAddress: {
        fontSize: 9,
        lineHeight: 1.5,
        color: COLORS.muted,
        marginTop: 6,
        maxWidth: 260,
    },

    page: {
        backgroundColor: COLORS.background,
        fontFamily: "Helvetica",
        fontSize: 9,
        color: COLORS.text,

        paddingTop: 48,
        paddingHorizontal: 40,
        paddingBottom: 195,
    },
    ribbonContainer: {
        position: "absolute",
        top: 0,
        right: 0,
        width: 120,
        height: 100,
        overflow: "hidden",
    },

    ribbon: {
        position: "absolute",
        top: 18,
        right: -38,
        width: 170,
        height: 32,
        transform: "rotate(35deg)",
        alignItems: "center",
        justifyContent: "center",
    },

    ribbonPaid: {
        backgroundColor: "#2ECC91",
    },

    ribbonUnpaid: {
        backgroundColor: "#FF3333",
    },

    ribbonText: {
        fontFamily: "Helvetica-Bold",
        fontSize: 13,
        color: "#000000",
        textAlign: "center",
    },

    // ----------------------------------------
    // TOP BAR
    // ----------------------------------------

    topBar: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,

        height: 14,

        backgroundColor: COLORS.gold,
    },

    // ----------------------------------------
    // WATERMARK
    // ----------------------------------------

    watermark: {
        position: "absolute",

        top: 240,
        left: 125,

        width: 345,
        height: 345,

        opacity: 0.055,

        objectFit: "contain",
    },

    // ----------------------------------------
    // HEADER
    // ----------------------------------------

    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",

        marginBottom: 30,
    },

    logo: {
        width: 120,
        height: 100,

        objectFit: "contain",
    },

    headerRight: {
        alignItems: "flex-end",
    },

    quoteTitle: {
        fontFamily: "EuphoriaScript",

        fontSize: 62,

        color: COLORS.gold,

        textAlign: "right",

        marginBottom: 8,
    },

    quoteDetails: {
        alignItems: "flex-end",
    },

    detailRow: {
        flexDirection: "row",
        justifyContent: "flex-end",

        marginBottom: 7,
    },

    detailLabel: {
        fontFamily: "Helvetica-Bold",

        fontSize: 8.5,

        color: COLORS.brown,

        marginRight: 8,
    },

    detailValue: {
        fontSize: 8.5,
        color: COLORS.text,
    },

    // ----------------------------------------
    // CLIENT DETAILS// ----------------------------------------

    sectionHeading: {
        fontFamily: "Helvetica-Bold",

        fontSize: 11,

        color: COLORS.brown,

        marginBottom: 10,

        letterSpacing: 1,
    },

    clientName: {
        fontFamily: "Helvetica-Bold",

        fontSize: 11,
    },

    clientDetail: {
        fontSize: 9,

        marginTop: 5,

        color: COLORS.muted,
    },

    // ----------------------------------------
    // TABLE
    // ----------------------------------------

    table: {
        width: "100%",
        marginTop: 10,
    },

    tableHeader: {
        flexDirection: "row",

        backgroundColor: COLORS.gold,

        paddingVertical: 11,
        paddingHorizontal: 10,
    },

    tableHeaderText: {
        fontFamily: "Helvetica-Bold",

        fontSize: 9,

        color: COLORS.white,
    },

    tableRow: {
        flexDirection: "row",

        paddingVertical: 12,
        paddingHorizontal: 10,

        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,

        minHeight: 36,
    },

    tableRowText: {
        fontSize: 9,
        lineHeight: 1.4,
    },

    descriptionColumn: {
        width: "40%",
    },

    quantityColumn: {
        width: "12%",
        textAlign: "center",
    },

    priceColumn: {
        width: "24%",
        textAlign: "right",
    },

    amountColumn: {
        width: "24%",
        textAlign: "right",
    },

    // ----------------------------------------
    // TOTALS
    // ----------------------------------------

    totalsSection: {
        alignSelf: "flex-end",

        width: 230,

        marginTop: 22,
    },

    totalRow: {
        flexDirection: "row",
        justifyContent: "space-between",

        marginBottom: 10,
    },

    totalLabel: {
        fontSize: 9,
        color: COLORS.muted,
    },

    totalValue: {
        fontSize: 9,

        fontFamily: "Helvetica-Bold",
    },

    grandTotal: {
        flexDirection: "row",
        justifyContent: "space-between",

        borderTopWidth: 2,
        borderTopColor: COLORS.gold,

        paddingTop: 12,
        marginTop: 4,
    },

    grandTotalText: {
        fontFamily: "Helvetica-Bold",

        fontSize: 12,

        color: COLORS.brown,
    },

    // ----------------------------------------
    // PAYMENT AND BANKING
    // ----------------------------------------

    bottomSection: {
        position: "absolute",

        bottom: 80,
        left: 40,
        right: 40,

        flexDirection: "row",
        justifyContent: "space-between",

        gap: 24,
    },

    paymentTerms: {
        width: "58%",
    },

    bankingDetails: {
        width: "38%",
    },

    bottomHeading: {
        fontFamily: "Helvetica-Bold",

        fontSize: 10,

        color: COLORS.brown,

        marginBottom: 10,

        letterSpacing: 1,
    },

    bottomText: {
        fontSize: 8,

        lineHeight: 1.5,

        color: COLORS.text,

        marginBottom: 7,
    },

    // ----------------------------------------
    // FOOTER
    // ----------------------------------------

    footer: {
        position: "absolute",

        bottom: 0,
        left: 0,
        right: 0,

        height: 62,

        backgroundColor: COLORS.gold,

        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",

        paddingHorizontal: 40,
    },

    footerColumn: {
        maxWidth: "50%",
    },

    footerText: {
        fontSize: 8,

        lineHeight: 1.5,

        color: COLORS.white,
    },

    footerLabel: {
        fontFamily: "Helvetica-Bold",

        fontSize: 8,

        color: COLORS.white,

        marginBottom: 3,
    },

    // ----------------------------------------
    // PAGE NUMBER
    // ----------------------------------------

    pageNumber: {
        position: "absolute",

        bottom: 68,
        right: 40,

        fontSize: 7,

        color: COLORS.muted,
    },
});

// ========================================
// PROPS
// ========================================

interface QuotationDocumentProps {
    quotation: Quotation;
}

// ========================================
// DATE FORMAT
// ========================================

const formatDate = (date: string): string => {
    if (!date) return "";

    const parsedDate = new Date(`${date}T12:00:00`);

    if (Number.isNaN(parsedDate.getTime())) {
        return date;
    }

    return parsedDate.toLocaleDateString("en-ZA", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
};

// ========================================
// COMPONENT
// ========================================

export default function QuotationDocument({
                                              quotation,
                                          }: QuotationDocumentProps) {
    const isInvoice = quotation.type === "invoice";

    const documentTitle = isInvoice
        ? "Invoice"
        : "Quote";

    const numberLabel = isInvoice
        ? "INVOICE NO #:"
        : "QUOTE NO #:";

    const dateLabel = isInvoice
        ? "INVOICE DATE:"
        : "QUOTE DATE:";

    // ----------------------------------------
    // CALCULATIONS
    // ----------------------------------------

    const subtotal = calculateSubtotal(quotation.items);

    const discount = calculateDiscount(
        subtotal,
        quotation.discountPercentage
    );

    const total = calculateTotal(quotation);

    // ========================================
    // RENDER PDF
    // ========================================

    return (
        <Document
            title={`${documentTitle} ${quotation.number}`}
            author="Given Zulu Photography"
            subject={`${documentTitle} document`}
            creator="Given Zulu Photography"
        >
            <Page
                size="A4"
                style={styles.page}
                wrap
            >
                {/* =====================================
            TOP GOLD BAR
        ===================================== */}

                <View
                    style={styles.topBar}
                    fixed
                />
                {isInvoice && (
                    <View style={styles.ribbonContainer} fixed>
                        <View
                            style={[
                                styles.ribbon,
                                quotation.paymentStatus === "paid"
                                    ? styles.ribbonPaid
                                    : styles.ribbonUnpaid,
                            ]}
                        >
                            <Text style={styles.ribbonText}>
                                {quotation.paymentStatus === "paid"
                                    ? "PAID"
                                    : "UNPAID"}
                            </Text>
                        </View>
                    </View>
                )}

                {/* =====================================
            WATERMARK
        ===================================== */}

                <Image
                    src={ASSETS.watermark}
                    style={styles.watermark}
                    fixed
                />

                {/* =====================================
            HEADER
        ===================================== */}

                {/* =====================================
    HEADER
===================================== */}

                <View style={styles.header} wrap={false}>

                    {/* LEFT: BUSINESS LOGO AND ADDRESS */}
                    <View style={styles.businessInfo}>
                        <Image
                            src={ASSETS.logo}
                            style={styles.logo}
                        />
                    </View>

                    {/* RIGHT: DOCUMENT DETAILS */}
                    <View style={styles.headerRight}>

                        <Text style={styles.quoteTitle}>
                            {documentTitle}
                        </Text>

                        <View style={styles.quoteDetails}>

                            {/* DOCUMENT NUMBER */}
                            <View style={styles.detailRow}>
                                <Text style={styles.detailLabel}>
                                    {numberLabel}
                                </Text>

                                <Text style={styles.detailValue}>
                                    {quotation.number}
                                </Text>
                            </View>

                            {/* DOCUMENT DATE */}
                            <View style={styles.detailRow}>
                                <Text style={styles.detailLabel}>
                                    {dateLabel}
                                </Text>

                                <Text style={styles.detailValue}>
                                    {formatDate(quotation.date)}
                                </Text>
                            </View>

                            {/* DUE DATE */}
                            <View style={styles.detailRow}>
                                <Text style={styles.detailLabel}>
                                    DUE DATE:
                                </Text>

                                <Text style={styles.detailValue}>
                                    {formatDate(quotation.dueDate)}
                                </Text>
                            </View>

                        </View>

                    </View>

                </View>

                {/* =====================================
    CLIENT AND BUSINESS DETAILS
===================================== */}

                <View style={styles.addressRow} wrap={false}>

                    {/* LEFT: CLIENT DETAILS */}
                    <View style={styles.clientSection}>

                        <Text style={styles.sectionHeading}>
                            BILLED TO
                        </Text>

                        <Text style={styles.clientName}>
                            {quotation.clientName || "Client Name"}
                        </Text>

                        {quotation.clientEmail?.trim() && (
                            <Text style={styles.clientDetail}>
                                {quotation.clientEmail.trim()}
                            </Text>
                        )}

                        {quotation.clientPhone?.trim() && (
                            <Text style={styles.clientDetail}>
                                {quotation.clientPhone.trim()}
                            </Text>
                        )}

                        {quotation.clientAddress?.trim() && (
                            <Text style={styles.clientAddress}>
                                {quotation.clientAddress.trim()}
                            </Text>
                        )}

                    </View>

                    {/* RIGHT: BUSINESS ADDRESS */}
                    {quotation.businessAddress?.trim() && (
                        <View style={styles.businessAddressSection}>

                            <Text style={styles.sectionHeading}>
                                BUSINESS ADDRESS
                            </Text>

                            <Text style={styles.businessAddress}>
                                {quotation.businessAddress.trim()}
                            </Text>

                        </View>
                    )}

                </View>

                {/* =====================================
            QUOTATION ITEMS TABLE
        ===================================== */}

                <View style={styles.table}>

                    {/* TABLE HEADER */}

                    <View
                        style={styles.tableHeader}
                        fixed
                    >
                        <Text
                            style={[
                                styles.tableHeaderText,
                                styles.descriptionColumn,
                            ]}
                        >
                            Description
                        </Text>

                        <Text
                            style={[
                                styles.tableHeaderText,
                                styles.quantityColumn,
                            ]}
                        >
                            Qty
                        </Text>

                        <Text
                            style={[
                                styles.tableHeaderText,
                                styles.priceColumn,
                            ]}
                        >
                            Price
                        </Text>

                        <Text
                            style={[
                                styles.tableHeaderText,
                                styles.amountColumn,
                            ]}
                        >
                            Amount
                        </Text>
                    </View>

                    {/* TABLE ROWS */}

                    {quotation.items.map((item) => (
                        <View
                            key={item.id}
                            style={styles.tableRow}
                            wrap={false}
                        >
                            {/* DESCRIPTION */}

                            <Text
                                style={[
                                    styles.tableRowText,
                                    styles.descriptionColumn,
                                ]}
                            >
                                {item.description || "Service"}
                            </Text>

                            {/* QUANTITY */}

                            <Text
                                style={[
                                    styles.tableRowText,
                                    styles.quantityColumn,
                                ]}
                            >
                                {item.quantity}
                            </Text>

                            {/* UNIT PRICE */}

                            <Text
                                style={[
                                    styles.tableRowText,
                                    styles.priceColumn,
                                ]}
                            >
                                {money(item.unitPrice)}
                            </Text>

                            {/* AMOUNT */}

                            <Text
                                style={[
                                    styles.tableRowText,
                                    styles.amountColumn,
                                ]}
                            >
                                {money(
                                    item.quantity * item.unitPrice
                                )}
                            </Text>

                        </View>
                    ))}

                </View>

                {/* =====================================
            TOTALS
        ===================================== */}

                <View
                    style={styles.totalsSection}
                    wrap={false}
                >
                    {/* SUBTOTAL */}

                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>
                            Subtotal
                        </Text>

                        <Text style={styles.totalValue}>
                            {money(subtotal)}
                        </Text>
                    </View>

                    {/* DISCOUNT */}

                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>
                            Discount ({quotation.discountPercentage}%)
                        </Text>

                        <Text style={styles.totalValue}>
                            -{money(discount)}
                        </Text>
                    </View>

                    {/* GRAND TOTAL */}

                    <View style={styles.grandTotal}>
                        <Text style={styles.grandTotalText}>
                            TOTAL
                        </Text>

                        <Text style={styles.grandTotalText}>
                            {money(total)}
                        </Text>
                    </View>

                </View>

                {/* =====================================
            PAYMENT TERMS AND BANKING DETAILS
        ===================================== */}

                <View
                    style={styles.bottomSection}
                    fixed
                >
                    {/* PAYMENT TERMS */}

                    <View style={styles.paymentTerms}>
                        <Text style={styles.bottomHeading}>
                            {isInvoice
                                ? "PAYMENT INFORMATION"
                                : "PAYMENT TERMS"}
                        </Text>

                        {isInvoice ? (
                            quotation.paymentStatus === "paid" ? (
                                <Text style={styles.bottomText}>
                                    Payment received. Thank you for your business.
                                </Text>
                            ) : (
                                <>
                                    <Text style={styles.bottomText}>
                                        Payment is due on {formatDate(quotation.dueDate)}.
                                    </Text>

                                    <Text style={styles.bottomText}>
                                        Please use invoice number {quotation.number}
                                        as your payment reference.
                                    </Text>
                                </>
                            )
                        ) : (
                            <>
                                <Text style={styles.bottomText}>
                                    A 50% NON REFUNDABLE deposit is required
                                    to confirm any booking of Given Zulu Photography.
                                </Text>

                                <Text style={styles.bottomText}>
                                    Bookings are made on a strictly
                                    first-come-first-served basis.
                                    Dates will ONLY be secured upon receipt
                                    of the deposit.
                                </Text>

                                <Text style={styles.bottomText}>
                                    Your packages will be delivered within
                                    8 weeks after the shoot.
                                </Text>
                            </>
                        )}
                    </View>

                    {/* BANKING DETAILS */}

                    <View style={styles.bankingDetails}>
                        <Text style={styles.bottomHeading}>
                            PAYABLE TO
                        </Text>

                        <Text style={styles.bottomText}>
                            Given Zulu Photography
                        </Text>

                        <Text style={styles.bottomText}>
                            Bank Name: Nedbank
                        </Text>

                        <Text style={styles.bottomText}>
                            Account Number: 1197743375
                        </Text>

                        <Text style={styles.bottomText}>
                            Branch Code: 198765
                        </Text>
                    </View>

                </View>

                {/* =====================================
            PAGE NUMBER
        ===================================== */}

                <Text
                    style={styles.pageNumber}
                    fixed
                    render={({pageNumber, totalPages}) =>
                        `Page ${pageNumber} of ${totalPages}`
                    }
                />

                {/* =====================================
            FOOTER
        ===================================== */}

                <View
                    style={styles.footer}
                    fixed
                >
                    {/* CONTACT INFORMATION */}

                    <View style={styles.footerColumn}>

                        <Text style={styles.footerLabel}>
                            Email Us:
                        </Text>

                        <Text style={styles.footerText}>
                            info@givenzuluphotography.com
                        </Text>

                        <Text style={[styles.footerLabel, {marginTop: 5}]}>
                            Call or WhatsApp
                        </Text>

                        <Text style={styles.footerText}>
                            (+27) 78 721 8721
                        </Text>

                    </View>

                    {/* SOCIAL MEDIA */}

                    <View style={styles.footerColumn}>

                        <Text style={styles.footerLabel}>
                            Follow Us on Socials
                        </Text>

                        <Text style={styles.footerText}>
                            @givenzuluphotography
                        </Text>

                    </View>

                </View>

            </Page>
        </Document>
    );
}
