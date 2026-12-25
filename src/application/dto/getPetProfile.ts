import { z } from "zod";

export const getPetProfileSchema = z.object({ petId: z.uuid() });
