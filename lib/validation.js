import { z } from "zod";

export const bookingSchema = z.object({
  campId: z.string().uuid(),
  participantName: z.string().min(2).max(120),
  participantAge: z.coerce.number().int().min(5).max(18),
  guardianName: z.string().min(2).max(120),
  guardianEmail: z.string().email(),
  guardianPhone: z.string().min(7).max(30),
  emergencyContactName: z.string().min(2).max(120),
  emergencyContactPhone: z.string().min(7).max(30),
  medicalNotes: z.string().max(1500).optional().or(z.literal("")),
  consentAccepted: z.boolean().refine((value) => value === true, "Consent is required.")
});

export const campSchema = z.object({
  title: z.string().min(3).max(120),
  shortDescription: z.string().min(10).max(220),
  description: z.string().min(30).max(4000),
  campDate: z.string().min(1),
  startTime: z.string().min(1),
  endTime: z.string().min(1),
  location: z.string().min(3).max(180),
  ageGroup: z.string().min(2).max(60),
  priceGbp: z.coerce.number().positive().max(1000),
  capacity: z.coerce.number().int().min(1).max(500),
  imageUrl: z.string().url().optional().or(z.literal("")),
  isPublished: z.boolean()
});

export function parseBookingPayload(payload) {
  return bookingSchema.parse({
    ...payload,
    consentAccepted: payload.consentAccepted === true || payload.consentAccepted === "true"
  });
}

export function parseCampPayload(payload) {
  const parsed = campSchema.parse({
    ...payload,
    isPublished: payload.isPublished === true || payload.isPublished === "true"
  });

  if (parsed.endTime <= parsed.startTime) {
    throw new Error("End time must be after start time.");
  }

  return parsed;
}
