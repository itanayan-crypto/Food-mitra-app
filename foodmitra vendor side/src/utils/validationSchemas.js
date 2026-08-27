import { z } from "zod";
export const loginSchema = z.object({
  email: z.string().min(1, "Email is required").email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
  rememberMe: z.boolean().optional()
});
export const signupSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().min(10, "Enter a valid 10-digit phone number").max(15, "Phone number looks too long").regex(/^[0-9+\-\s]+$/, "Phone number can only contain digits"),
  businessName: z.string().min(2, "Business name must be at least 2 characters"),
  email: z.string().min(1, "Email is required").email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters").regex(/[A-Za-z]/, "Password must include at least one letter").regex(/[0-9]/, "Password must include at least one number")
});
// ==========================================
// 5-STEP VENDOR SIGNUP WIZARD SCHEMA
// ==========================================

const GST_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;
export const wizardSchema = z.object({
  // Step 1 — Personal Details
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  mobileNumber: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
  email: z.string().min(1, "Email is required").email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters").regex(/[A-Za-z]/, "Include at least one letter").regex(/[0-9]/, "Include at least one number"),
  confirmPassword: z.string().min(1, "Please confirm your password"),
  // Step 2 — Business Details
  businessName: z.string().min(2, "Business name must be at least 2 characters"),
  businessType: z.string().min(1, "Select a business type"),
  gstNumber: z.string().trim().optional().or(z.literal("")),
  fssaiNumber: z.string().regex(/^\d{14}$/, "FSSAI number must be exactly 14 digits"),
  address: z.string().min(5, "Enter a complete address"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(1, "Select a state"),
  pincode: z.string().regex(/^\d{6}$/, "Enter a valid 6-digit pincode"),
  // Step 4 — Bank Details
  accountHolderName: z.string().min(2, "Account holder name is required"),
  bankName: z.string().min(1, "Select a bank"),
  accountNumber: z.string().regex(/^\d{9,18}$/, "Enter a valid account number"),
  confirmAccountNumber: z.string().min(1, "Please confirm the account number"),
  ifscCode: z.string().regex(IFSC_REGEX, "Enter a valid IFSC code (e.g. SBIN0001234)"),
  upiId: z.string().optional().or(z.literal("")),
  // Step 5 — Review
  agreeToTerms: z.boolean().refine(v => v === true, {
    message: "You must agree to the Terms & Conditions"
  })
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"]
}).refine(data => data.accountNumber === data.confirmAccountNumber, {
  message: "Account numbers do not match",
  path: ["confirmAccountNumber"]
});
export const WIZARD_STEP_FIELDS = {
  1: ["fullName", "mobileNumber", "email", "password", "confirmPassword"],
  2: ["businessName", "businessType", "gstNumber", "fssaiNumber", "address", "city", "state", "pincode"],
  3: [],
  4: ["accountHolderName", "bankName", "accountNumber", "confirmAccountNumber", "ifscCode", "upiId"],
  5: ["agreeToTerms"]
};