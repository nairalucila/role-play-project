import { beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { findCharacters, insertCharacter } from "../../src/characters/characters.repository.ts";
import {
  createCharacter,
  listCharacters,
  searchCharacters,
} from "../../src/characters/characters.service.ts";

// Repositorio simulado: el servicio se prueba sin base de datos.
vi.mock("../../src/characters/characters.repository.ts", () => ({
  findCharacters: vi.fn(),
  insertCharacter: vi.fn(async (input: object, creatorId: string | null) => ({ id: "id-nuevo", ...input, creatorId })),
}));

const CREATOR_ID = "00000000-0000-4000-8000-000000000001";

const validInput = {
  name: "Kai",
  gender: "masculino",
  personality: "Chico popular de la escuela",
  greeting: "¡Hola! ¿Sos nueva?",
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("listCharacters", () => {
  it("pide todos los personajes (sin filtros) y devuelve lo que trae el repositorio", async () => {
    const rows = [{ id: "1", ...validInput }];
    vi.mocked(findCharacters).mockResolvedValueOnce(rows as never);
    await expect(listCharacters()).resolves.toBe(rows);
    expect(findCharacters).toHaveBeenCalledWith();
  });
});

describe("searchCharacters", () => {
  it("le pasa al repositorio los filtros validados", async () => {
    await searchCharacters({ name: "  Leo ", description: "mago", otro: "se descarta" });
    expect(findCharacters).toHaveBeenCalledWith({ name: "Leo", description: "mago" });
  });

  it("devuelve lo que trae el repositorio", async () => {
    const rows = [{ id: "1", ...validInput }];
    vi.mocked(findCharacters).mockResolvedValueOnce(rows as never);
    await expect(searchCharacters({ name: "kai" })).resolves.toBe(rows);
  });

  it("sin filtros le pasa un objeto vacío al repositorio (trae todos)", async () => {
    await searchCharacters({});
    expect(findCharacters).toHaveBeenCalledWith({});
  });

  it("con filtros inválidos lanza un ZodError y no toca el repositorio", () => {
    expect(() => searchCharacters({ name: "a".repeat(81) })).toThrow(z.ZodError);
    expect(() => searchCharacters({ name: ["leo", "kai"] })).toThrow(z.ZodError);
    expect(findCharacters).not.toHaveBeenCalled();
  });
});

describe("createCharacter", () => {
  it("guarda los datos validados con su creador y devuelve el personaje creado", async () => {
    const created = await createCharacter(validInput, CREATOR_ID);
    expect(insertCharacter).toHaveBeenCalledWith(validInput, CREATOR_ID);
    expect(created).toEqual({ id: "id-nuevo", ...validInput, creatorId: CREATOR_ID });
  });

  it("el creador no se puede elegir desde el body: se ignora el creatorId que mande el cliente", async () => {
    await createCharacter({ ...validInput, creatorId: "otro-usuario" }, CREATOR_ID);
    expect(insertCharacter).toHaveBeenCalledWith(validInput, CREATOR_ID);
  });

  it("limpia los datos antes de guardar (espacios y campos extra)", async () => {
    await createCharacter({ ...validInput, name: "  Kai  ", id: "no-se-puede-elegir" }, CREATOR_ID);
    expect(insertCharacter).toHaveBeenCalledWith(validInput, CREATOR_ID);
  });

  it("con datos inválidos lanza un ZodError y no toca el repositorio", async () => {
    expect(() => createCharacter({ ...validInput, name: "" }, CREATOR_ID)).toThrow(z.ZodError);
    expect(() => createCharacter(undefined, CREATOR_ID)).toThrow(z.ZodError);
    expect(insertCharacter).not.toHaveBeenCalled();
  });
});
