import { Router } from "express";
import { DEV_USER_ID } from "../db/seed-data.ts";
import { createCharacter, listCharacters, searchCharacters } from "./characters.service.ts";

export const charactersRouter = Router();

charactersRouter.get("/", async (_req, res) => {
  res.json(await listCharacters());
});

// GET /characters/search?name=leo&description=estudiante → los que cumplen al menos un filtro
// Tiene que ir ANTES de una futura ruta /:id; si no, "search" se tomaría como un id.
charactersRouter.get("/search", async (req, res) => {
  res.json(await searchCharacters(req.query));
});

// POST /characters
// Sin login todavía, el creador es siempre el usuario de desarrollo. Con login, saldrá del usuario autenticado.
charactersRouter.post("/", async (req, res) => {
  res.status(201).json(await createCharacter(req.body, DEV_USER_ID));
});
