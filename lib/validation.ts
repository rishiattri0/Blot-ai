import { z } from "zod";
import { CHAT } from "./constants";

const email = z
  .string()
  .trim()
  .max(254)
  .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address.")
  .transform((value) => value.toLowerCase());

const password = z
  .string()
  .min(8, "Use at least 8 characters.")
  .max(200, "That password is too long.");

const name = z
  .string()
  .trim()
  .min(1, "Add a name.")
  .max(40, "Keep the name under 40 characters.");

export const signupSchema = z.object({
  email,
  password,
  name: name.optional(),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1).max(200),
});

export const nameSchema = z.object({ name });

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: password,
});

export const deleteAccountSchema = z.object({ email });

export const chatSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(CHAT.maxCharsPerMessage),
      })
    )
    .min(1)
    .max(CHAT.maxTurns),
});

export type ChatTurn = z.infer<typeof chatSchema>["messages"][number];
