import { z } from "zod";

export const heartPetSchema = z.object({ petId: z.uuid(), hearted: z.boolean() });
