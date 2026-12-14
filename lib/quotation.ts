export type DocumentType = "quotation" | "invoice";

export type PaymentStatus = "paid" | "unpaid";

export interface Item {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface Quotation {
  type: DocumentType;
  paymentStatus: PaymentStatus;

  number: string;
  date: string;
  dueDate: string;

  businessAddress?: string;

  clientName: string;
  clientEmail: string;
  clientPhone: string;
  clientAddress?: string;

  items: Item[];
  discountPercentage: number;
}

export const money = (amount: number): string => {
  return new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
    minimumFractionDigits: 2,
  }).format(amount);
};

export const calculateSubtotal = (
    items: Item[]
): number => {
  return items.reduce(
      (total, item) =>
          total + item.quantity * item.unitPrice,
      0
  );
};

export const calculateDiscount = (
    subtotal: number,
    percentage: number
): number => {
  const rate = Math.min(
      100,
      Math.max(0, percentage)
  );

  return subtotal * (rate / 100);
};

export const calculateTotal = (
    quotation: Quotation
): number => {
  const subtotal = calculateSubtotal(quotation.items);

  const discount = calculateDiscount(
      subtotal,
      quotation.discountPercentage
  );

  return subtotal - discount;
};
