import { z } from "zod";

export const UserSchema = z.object({
  user_id: z.number().int().optional(),
  full_name: z.string().min(1, "Full name is required"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  phone: z.string().optional().nullable(),
  occupation: z.string().optional().nullable(),
  city: z.string().optional().nullable(),
  role: z.enum(["admin", "coordinator", "volunteer"]),
  experience_level: z.string().optional().nullable(),
  has_height_license: z.boolean().default(false),
  total_rescues: z.number().int().default(0),
  is_available: z.boolean().default(true),
  created_at: z.string().optional(),
});

export const CaseSchema = z.object({
  case_id: z.number().int().optional(),
  requester_first_name: z.string().min(1, "First name is required"),
  requester_last_name: z.string().min(1, "Last name is required"),
  requester_phone: z.string().min(1, "Phone number is required"),
  city: z.string().min(1, "City is required"),
  street: z.string().optional().nullable(),
  house_number: z.string().optional().nullable(),
  location_description: z.string().optional().nullable(),
  height_from_ground: z.number().optional().nullable(),
  navigation_link: z.string().optional().nullable(),
  urgency: z.enum(["low", "medium", "high"]),
  first_seen: z.string().optional().nullable(),
  status: z.enum(["open", "in_progress", "closed"]),
  result: z.string().optional().nullable(),
  coordinator_id: z.number().int(),
  case_complexity: z.enum(["simple", "complex", "very_complex"]),
  opened_at: z.string().optional(),
  closed_at: z.string().optional(),
});

export const BackupLogSchema = z.object({
  backup_log_id: z.number().int().optional(),
  backup_type: z.enum(["manual", "automatic"]),
  performed_by: z.number().int(),
  executed_at: z.string().default(() => new Date().toISOString()),
});
