import { z } from "zod";
import { isValidPhoneNumber, type CountryCode } from "libphonenumber-js";

/**
 * Shared Lead Schema for Client and API Route validation
 */
export const leadSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name (at least 2 characters)")
    .max(100, "Name is too long"),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .max(120, "Email is too long"),
  phone: z
    .string()
    .trim()
    .min(6, "Please enter a valid phone or WhatsApp number")
    .refine((val) => {
      try {
        if (val.startsWith("+")) {
          return isValidPhoneNumber(val);
        }
        const defaultCountry = (process.env.DEFAULT_COUNTRY as CountryCode) || "BD";
        return isValidPhoneNumber(val, defaultCountry) || /^[0-9+\s()-]{7,20}$/.test(val);
      } catch {
        return /^[0-9+\s()-]{7,20}$/.test(val);
      }
    }, "Please enter a valid international or local phone number"),
  social: z
    .string()
    .trim()
    .max(200, "Link is too long")
    .optional()
    .or(z.literal("")),
  // Honeypot field for spam bots - must remain empty
  honeypot: z.string().max(0, "Spam detection triggered").optional().or(z.literal("")),
  // Metadata fields for context capture & origin attribution
  source: z.string().optional(),
  fillTimeMs: z.number().optional(),
  pagePath: z.string().optional(),
  referrer: z.string().optional(),
  utm: z.record(z.string()).optional(),
});

export type LeadFormData = z.infer<typeof leadSchema>;
