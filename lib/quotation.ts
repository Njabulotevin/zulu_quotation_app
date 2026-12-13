export interface Item {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface Quotation {
  number: string;
  date: string;
  dueDate: string;

  clientName: string;
  clientEmail: string;
  clientPhone: string;

  items: Item[];
  discountPercentage: number;
}

export const money = (amount: number): string => {
  return new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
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

  return subtotal - calculateDiscount(
      subtotal,
      quotation.discountPercentage
  );
};
