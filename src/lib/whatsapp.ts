import { normalizeWhatsAppPhone } from "@/lib/utils";

export function buildInvoiceWhatsAppMessage(input: {
  customerName: string;
  invoiceNumber: string;
  pickupDate: string;
  expectedDeliveryDate: string;
  totalAmount: string;
  invoiceLink: string;
}) {
  return `Hi ${input.customerName}, your Laundry Lab pickup invoice has been generated.

Invoice No: ${input.invoiceNumber}
Pickup Date: ${input.pickupDate}
Expected Delivery: ${input.expectedDeliveryDate}
Total Payable: ₹${input.totalAmount}

View Invoice:
${input.invoiceLink}

Thank you,
Laundry Lab
Laundry & Dry Cleaning`;
}

export function buildWhatsAppUrl(phone: string, message: string) {
  const normalized = normalizeWhatsAppPhone(phone);
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${normalized}?text=${encoded}`;
}
