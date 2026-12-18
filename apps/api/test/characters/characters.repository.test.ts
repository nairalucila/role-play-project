import { describe, expect, it, vi } from "vitest";
import { findCharacters } from "../../src/characters/characters.repository.ts";

// drizzle.mock() arma las consultas igual que la base real, pero sin conectarse.
// Así se puede ver el SQL que se mandaría (con .toSQL()) sin necesitar Neon ni el .env.
vi.mock("../../src/db/client.ts", async () => {
  const { drizzle } = await import("drizzle-orm/postgres-js");
  return { db: drizzle.mock() };
});

// Devuelve solo la parte del WHERE del SQL generado (lo que hay entre "where" y "order by").
function whereOf(sql: string) {
  return sql.match(/ where (.*) order by /)?.[1];
}

describe("findCharacters", () => {
  it("sin filtros no agrega WHERE (trae todos) y ordena por fecha de creación", () => {
    const { sql, params } = findCharacters().toSQL();
    expect(sql).not.toContain(" where ");
    expect(sql).toMatch(/order by "characters"\."created_at"$/);
    expect(params).toEqual([]);
  });

  it("filtra por nombre, sin distinguir mayúsculas y por texto parcial", () => {
    const { sql, params } = findCharacters({ name: "leo" }).toSQL();
    expect(whereOf(sql)).toBe('"characters"."name" ilike $1');
    expect(params).toEqual(["%leo%"]);
  });

  it("la descripción se busca en la personalidad", () => {
    const { sql, params } = findCharacters({ description: "mago" }).toSQL();
    expect(whereOf(sql)).toBe('"characters"."personality" ilike $1');
    expect(params).toEqual(["%mago%"]);
  });

  it("con varios filtros trae los que cumplen al menos uno (OR)", () => {
    const { sql, params } = findCharacters({ name: "leo", description: "mago" }).toSQL();
    expect(whereOf(sql)).toBe('("characters"."name" ilike $1 or "characters"."personality" ilike $2)');
    expect(params).toEqual(["%leo%", "%mago%"]);
  });

  it("ignora los filtros vacíos", () => {
    const { sql } = findCharacters({ name: "", description: "mago" }).toSQL();
    expect(whereOf(sql)).toBe('"characters"."personality" ilike $1');
  });

  it("escapa los comodines de LIKE (% y _) y la barra invertida", () => {
    const { params } = findCharacters({ name: "50%_off\\" }).toSQL();
    expect(params).toEqual(["%50\\%\\_off\\\\%"]);
  });

  it("el texto del usuario va como parámetro, nunca pegado al SQL", () => {
    const { sql } = findCharacters({ name: "'; drop table characters; --" }).toSQL();
    expect(sql).not.toContain("drop table");
  });
});
