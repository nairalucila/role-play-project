import type { CharacterInput, CharacterSearch } from "@rp/shared";
import { ilike, or, type SQL } from "drizzle-orm";
import { db } from "../db/client.ts";
import { characters } from "../db/schema.ts";

// Patrón para "contiene este texto". En LIKE, "%" y "_" son comodines:
function contains(text: string) {
  // se escapan para que se busquen como texto literal.
  return `%${text.replace(/[\\%_]/g, "\\$&")}%`;
}

// Trae personajes que cumplen AL MENOS UNO de los filtros recibidos, para darle opciones al usuario.
// Sin filtros, trae todos. TODO: de ultima que traiga sugeridos en lugar de traer todos.
export function findCharacters(filters: CharacterSearch = {}) {
  const conditions: SQL[] = [];

  if (filters.name) {
    conditions.push(ilike(characters.name, contains(filters.name)));
  }
  if (filters.description) {
    conditions.push(ilike(characters.personality, contains(filters.description)));
  }
  // Futuro: if (filters.creatorId) conditions.push(eq(characters.creatorId, filters.creatorId));

  // or() sin condiciones da undefined, y .where(undefined) no filtra.
  return db
    .select()
    .from(characters)
    .where(or(...conditions))
    .orderBy(characters.createdAt);
}

export async function insertCharacter(input: CharacterInput, creatorId: string | null) {
  const [created] = await db.insert(characters).values({ ...input, creatorId }).returning();
  if (!created) throw new Error("The character insert did not return any rows");
  return created;
}
