import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../../src/app.ts";
import { DEV_USER_ID } from "../../src/db/seed-data.ts";

// Repositorio en memoria: las rutas se prueban de punta a punta sin base de datos.
const store = vi.hoisted(() => ({ rows: [] as object[] }));

type Row = { name: string; personality: string };
const includes = (text: string, part: string) => text.toLowerCase().includes(part.toLowerCase());

vi.mock("../../src/characters/characters.repository.ts", () => ({
  // Imita el filtro real: sin filtros trae todos; con filtros, los que cumplen al menos uno.
  findCharacters: async (filters: { name?: string; description?: string } = {}) => {
    const rows = store.rows as Row[];
    const { name, description } = filters;
    if (!name && !description) return rows;
    return rows.filter(
      (row) =>
        (!!name && includes(row.name, name)) ||
        (!!description && includes(row.personality, description)),
    );
  },
  insertCharacter: async (input: object, creatorId: string | null) => {
    const row = { id: `id-${store.rows.length + 1}`, ...input, avatarUrl: null, creatorId };
    store.rows.push(row);
    return row;
  },
}));

const app = createApp();

const validInput = {
  name: "Kai",
  gender: "masculino",
  personality: "Chico popular de la escuela",
  greeting: "¡Hola! ¿Sos nueva?",
};

beforeEach(() => {
  store.rows = [];
});

describe("GET /characters", () => {
  it("responde 200 con la lista de personajes", async () => {
    const res = await request(app).get("/characters");
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});

describe("GET /characters/search", () => {
  const names = (body: { name: string }[]) => body.map((c) => c.name);

  beforeEach(async () => {
    await request(app).post("/characters").send(validInput);
    await request(app).post("/characters").send({ ...validInput, name: "Mia", personality: "Chica tímida" });
    await request(app).post("/characters").send({ ...validInput, name: "Aurelio", personality: "Mago excéntrico" });
  });

  it("filtra por nombre", async () => {
    const res = await request(app).get("/characters/search").query({ name: "MIA" });
    expect(res.status).toBe(200);
    expect(names(res.body)).toEqual(["Mia"]);
  });

  it("filtra por descripción (busca en la personalidad)", async () => {
    const res = await request(app).get("/characters/search").query({ description: "mago" });
    expect(res.status).toBe(200);
    expect(names(res.body)).toEqual(["Aurelio"]);
  });

  it("con nombre y descripción trae los que cumplen al menos uno", async () => {
    const res = await request(app).get("/characters/search").query({ name: "kai", description: "mago" });
    expect(res.status).toBe(200);
    expect(names(res.body)).toEqual(["Kai", "Aurelio"]);
  });

  it("sin filtros trae todos", async () => {
    const res = await request(app).get("/characters/search");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(3);
  });

  it("sin coincidencias responde 200 con una lista vacía", async () => {
    const res = await request(app).get("/characters/search").query({ name: "dragón" });
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it("con un filtro repetido (?name=a&name=b) responde 400 con el detalle", async () => {
    const res = await request(app).get("/characters/search?name=leo&name=kai");
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Invalid data");
    expect(res.body.details.fieldErrors).toHaveProperty("name");
  });
});

describe("POST /characters", () => {
  it("responde 201 con el personaje creado", async () => {
    const res = await request(app).post("/characters").send(validInput);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ id: "id-1", ...validInput });
  });

  it("guarda como creador al usuario de desarrollo (todavía no hay login)", async () => {
    const res = await request(app).post("/characters").send({ ...validInput, creatorId: "otro-usuario" });
    expect(res.status).toBe(201);
    expect(res.body.creatorId).toBe(DEV_USER_ID);
  });

  it("el personaje creado aparece en el listado", async () => {
    await request(app).post("/characters").send(validInput);
    const res = await request(app).get("/characters");
    expect(res.body).toHaveLength(1);
    expect(res.body[0]).toMatchObject(validInput);
  });

  it("con un body inválido responde 400 con el detalle del error", async () => {
    const res = await request(app)
      .post("/characters")
      .send({ ...validInput, name: "", greeting: undefined });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Invalid data");
    expect(Object.keys(res.body.details.fieldErrors).sort()).toEqual(["greeting", "name"]);
    expect(store.rows).toHaveLength(0);
  });

  it("sin body responde 400", async () => {
    const res = await request(app).post("/characters");
    expect(res.status).toBe(400);
  });
});
