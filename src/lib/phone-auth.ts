import { z } from "zod";

export const phoneSchema = z
  .string()
  .transform((value) => value.replace(/[\s()\-]/g, ""))
  .pipe(
    z
      .string()
      .regex(/^\+[1-9]\d{7,14}$/, "Include the country code, for example +91 98765 43210."),
  );

export const usernameSchema = z
  .string()
  .trim()
  .min(2, "Use at least 2 characters.")
  .max(30, "Keep your username within 30 characters.")
  .regex(/^[\p{L}\p{N}][\p{L}\p{N} ._-]*$/u, "Use letters, numbers, spaces, dots, dashes or underscores.");

export function authErrorMessage(error: { message?: string } | null, action: "send" | "verify") {
  const message = error?.message ?? "";
  if (/provider|not enabled|unsupported/i.test(message))
    return "Phone sign-in is not enabled yet. Enable Phone in Users → Auth settings → Phone, then try again.";
  if (/rate limit|too many/i.test(message))
    return "Too many attempts. Wait a little before requesting another code.";
  if (action === "verify")
    return "That code is invalid or has expired. Check the code or request a new one.";
  return "We could not send a code to this number. Check the number and try again.";
}
