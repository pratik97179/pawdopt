import { z } from "zod";

export const dismissPetSchema = z.object({ petId: z.uuid() });
