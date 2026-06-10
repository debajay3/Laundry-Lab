import { z } from "zod";
import {
  ORDER_STATUSES,
  PAYMENT_STATUSES,
  SERVICE_TYPES,
  USER_ROLES,
} from "@/lib/constants";

const serviceTypeSchema = z.enum(SERVICE_TYPES);
const orderStatusSchema = z.enum(ORDER_STATUSES);
const paymentStatusSchema = z.enum(PAYMENT_STATUSES);

export const createCustomerSchema = z.object({
  name: z.string().min(1),
  phone: z.string().min(1),
  address: z.string().min(1),
  landmark: z.string().optional(),
  notes: z.string().optional(),
});

export const updateCustomerSchema = createCustomerSchema.partial();

export const createRateCardSchema = z.object({
  itemName: z.string().min(1),
  serviceType: serviceTypeSchema,
  rate: z.coerce.number().positive(),
});

export const updateRateCardSchema = z.object({
  itemName: z.string().min(1).optional(),
  serviceType: serviceTypeSchema.optional(),
  rate: z.coerce.number().positive().optional(),
});

export const createOrderSchema = z.object({
  customerId: z.string().uuid(),
  pickupAddress: z.string().min(1),
  pickupScheduledAt: z.string().datetime().optional().nullable(),
  assignedDeliveryUserId: z.string().uuid().optional().nullable(),
  expectedDeliveryDate: z.string().optional().nullable(),
  paymentStatus: paymentStatusSchema.optional(),
  notes: z.string().optional().nullable(),
});

/** Delivery walk-in: new or existing customer, order auto-assigned to logged-in delivery user */
export const createDeliveryWalkInOrderSchema = z
  .object({
    customerId: z.string().uuid().optional(),
    customerName: z.string().min(1).optional(),
    customerPhone: z.string().min(1).optional(),
    customerAddress: z.string().min(1).optional(),
    pickupAddress: z.string().min(1).optional(),
    notes: z.string().optional().nullable(),
  })
  .refine(
    (data) =>
      data.customerId ||
      (data.customerName && data.customerPhone && data.customerAddress),
    {
      message: "Provide customer details or select an existing customer",
    },
  );

export const updateOrderSchema = z.object({
  pickupAddress: z.string().min(1).optional(),
  pickupScheduledAt: z.string().datetime().optional().nullable(),
  assignedDeliveryUserId: z.string().uuid().optional().nullable(),
  expectedDeliveryDate: z.string().optional().nullable(),
  deliveryCharge: z.coerce.number().min(0).optional(),
  discount: z.coerce.number().min(0).optional(),
  paymentStatus: paymentStatusSchema.optional(),
  notes: z.string().optional().nullable(),
});

export const updateOrderStatusSchema = z.object({
  status: orderStatusSchema,
});

export const updatePaymentStatusSchema = z.object({
  paymentStatus: paymentStatusSchema,
});

export const createOrderItemSchema = z.object({
  rateCardId: z.string().uuid(),
  quantity: z.coerce.number().int().positive(),
});

export const updateOrderItemSchema = z.object({
  quantity: z.coerce.number().int().positive(),
});

export const updateBusinessSettingsSchema = z.object({
  businessName: z.string().min(1).optional(),
  tagline: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  whatsappNumber: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  gstin: z.string().optional().nullable(),
  logoUrl: z.string().optional().nullable(),
  invoiceFooter: z.string().optional().nullable(),
  defaultPaymentStatus: paymentStatusSchema.optional(),
});

export const createDeliveryUserSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional().nullable(),
  password: z.string().min(6),
});

export const orderListQuerySchema = z.object({
  status: orderStatusSchema.optional(),
  paymentStatus: paymentStatusSchema.optional(),
  assignedDeliveryUserId: z.string().uuid().optional(),
  fromDate: z.string().optional(),
  toDate: z.string().optional(),
  search: z.string().optional(),
});

export const rateCardListQuerySchema = z.object({
  activeOnly: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => v === "true"),
});

export const userListQuerySchema = z.object({
  role: z.enum(USER_ROLES).optional(),
  activeOnly: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => v === "true"),
});
