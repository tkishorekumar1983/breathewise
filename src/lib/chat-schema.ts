import { z } from "zod";
import { activities, sensitivities } from "./air-quality";
import { coordinatesSchema } from "./geo";

export const MAX_CHAT_MESSAGES = 40;
export const MAX_MESSAGE_LENGTH = 3000;
export const chatSchema = z.object({
  city: z.string().trim().min(1).max(100),
  coordinates: coordinatesSchema.optional(),
  activity: z.enum(activities),
  sensitivity: z.enum(sensitivities),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(MAX_MESSAGE_LENGTH),
      }),
    )
    .min(1)
    .max(MAX_CHAT_MESSAGES),
});

export type ChatMessage = z.infer<typeof chatSchema>["messages"][number];
