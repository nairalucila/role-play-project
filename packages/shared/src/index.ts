import { z } from "zod";

// Personaje público con el que se puede conversar (ej: "Chico popular de la escuela").
export const characterInputSchema = z.object({
  name: z.string().trim().min(1).max(80),
  gender: z.string().trim().min(1).max(40),
  personality: z.string().trim().min(1).max(2000),
  greeting: z.string().trim().min(1).max(2000),
});
export type CharacterInput = z.infer<typeof characterInputSchema>;

// Filtros de GET /characters/search. Todos opcionales; cada uno busca texto parcial, sin distinguir mayúsculas.
export const characterSearchSchema = z.object({
  name: z.string().trim().max(80).optional(),
  description: z.string().trim().max(200).optional(), // se busca en la personalidad
  // creatorId: futuro (requiere guardar quién creó cada personaje)
});
export type CharacterSearch = z.infer<typeof characterSearchSchema>;

// Personaje que interpreta el usuario dentro de una conversación (ej: "Chica tímida y misteriosa").
export const personaSchema = z.object({
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().min(1).max(2000),
});
export type Persona = z.infer<typeof personaSchema>;

// Constante aparte para que la DB (pgEnum de Drizzle) use exactamente los mismos valores.
export const MESSAGE_ROLES = ["user", "assistant"] as const;
export const messageRoleSchema = z.enum(MESSAGE_ROLES);
export type MessageRole = z.infer<typeof messageRoleSchema>;
