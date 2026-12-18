import { characterInputSchema, characterSearchSchema } from "@rp/shared";
import { findCharacters, insertCharacter } from "./characters.repository.ts";

// Lógica de personajes. No conoce Express: recibe datos y devuelve datos.
// Si los datos son inválidos lanza un ZodError; el manejador de errores lo convierte en 400.

export function listCharacters() {
  return findCharacters();
}

// query = los parámetros de la URL, ej: { name: "leo", description: "estudiante" }.
export function searchCharacters(query: unknown) {
  const filters = characterSearchSchema.parse(query);
  return findCharacters(filters);
}

export function createCharacter(input: unknown, creatorId: string | null) {
  const character = characterInputSchema.parse(input);
  return insertCharacter(character, creatorId);
}
