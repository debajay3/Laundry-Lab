export function calculateLineAmount(quantity: number, rate: number) {
  return Math.round(quantity * rate * 100) / 100;
}

export function calculateOrderTotals(input: {
  items: { quantity: number; rate: number }[];
  deliveryCharge?: number;
  discount?: number;
}) {
  const subtotal = input.items.reduce(
    (sum, item) => sum + calculateLineAmount(item.quantity, item.rate),
    0,
  );
  const deliveryCharge = input.deliveryCharge ?? 0;
  const discount = input.discount ?? 0;
  const maxDiscount = subtotal + deliveryCharge;
  const safeDiscount = Math.min(discount, maxDiscount);
  const total = Math.max(0, subtotal + deliveryCharge - safeDiscount);

  return {
    subtotal: Math.round(subtotal * 100) / 100,
    deliveryCharge: Math.round(deliveryCharge * 100) / 100,
    discount: Math.round(safeDiscount * 100) / 100,
    totalAmount: Math.round(total * 100) / 100,
  };
}

export function parseAmount(value: string | number | null | undefined) {
  if (value === null || value === undefined) return 0;
  return typeof value === "number" ? value : parseFloat(value);
}
