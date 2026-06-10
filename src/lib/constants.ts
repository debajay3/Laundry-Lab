export const SERVICE_TYPES = [
  "Wash & Fold",
  "Wash & Iron",
  "Steam Iron",
  "Dry Clean",
  "Shoe Cleaning",
] as const;

export type ServiceType = (typeof SERVICE_TYPES)[number];

export const ORDER_STATUSES = [
  "PICKUP_PENDING",
  "PICKUP_STARTED",
  "PICKED_UP",
  "IN_PROCESS",
  "READY_FOR_DELIVERY",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_STATUSES = [
  "PAY_ON_DELIVERY",
  "UNPAID",
  "PARTIALLY_PAID",
  "PAID",
  "CANCELLED",
] as const;

export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const USER_ROLES = ["ADMIN", "DELIVERY"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PICKUP_PENDING: "Pickup Pending",
  PICKUP_STARTED: "Pickup Started",
  PICKED_UP: "Picked Up",
  IN_PROCESS: "In Process",
  READY_FOR_DELIVERY: "Ready for Delivery",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  PAY_ON_DELIVERY: "Pay on Delivery",
  UNPAID: "Unpaid",
  PARTIALLY_PAID: "Partially Paid",
  PAID: "Paid",
  CANCELLED: "Cancelled",
};

export const BRAND = {
  primary: "#0F766E",
  primaryDark: "#115E59",
  background: "#F8FAFC",
  card: "#FFFFFF",
  border: "#E2E8F0",
  text: "#0F172A",
  muted: "#64748B",
  success: "#16A34A",
  warning: "#F59E0B",
  error: "#DC2626",
} as const;
