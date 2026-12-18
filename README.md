# Role Play Project

Aplicación web para jugar rol con personajes interpretados por IA.

## Requisitos

- Node.js 24+
- pnpm (se descarga automáticamente para este proyecto vía `devEngines`; no hace falta instalarlo global)

## Estructura

```
apps/
  api/        Backend Express 5
  web/        Frontend React + Vite (en construcción)
packages/
  shared/     Esquemas Zod y tipos compartidos
```

## Primeros pasos

```bash
pnpm install
cp .env.example .env   # completar DATABASE_URL, AI_API_KEY y AI_MODEL
pnpm typecheck
```

## Base de datos: qué correr y en qué orden

Todos los comandos se corren desde la raíz del repo y necesitan `DATABASE_URL` en `.env`.

### Primera vez (base vacía)

```bash
pnpm db:migrate   # 1. crea las tablas aplicando todas las migraciones de apps/api/drizzle/
pnpm db:seed      # 2. carga el usuario de desarrollo y los personajes de ejemplo
pnpm dev:api      # 3. levanta la API en http://localhost:3000
```

### Cuando cambiás `apps/api/src/db/schema.ts`

```bash
pnpm db:generate  # 1. genera un .sql nuevo en apps/api/drizzle/ comparando el schema con la última migración
                  # 2. revisá ese .sql antes de seguir (sobre todo si borra o renombra columnas)
pnpm db:migrate   # 3. aplica en la base las migraciones que todavía no se aplicaron
pnpm db:seed      # 4. (si hace falta) actualiza los datos de ejemplo con las columnas nuevas
pnpm test         # 5. confirma que todo sigue andando
```

- Las migraciones generadas **se suben al repo**: así cada persona (y producción) aplica exactamente los mismos cambios.
- No edites ni borres una migración que ya se aplicó; si algo quedó mal, generá una nueva que lo corrija.
- `db:seed` se puede correr las veces que quieras: si los datos ya existen, los actualiza en lugar de duplicarlos.
- `pnpm db:studio` abre un visor web para mirar las tablas y los datos.

## Scripts

| Script | Qué hace |
|---|---|
| `pnpm dev` | Levanta todos los paquetes que tengan script `dev` (con recarga automática) |
| `pnpm dev:api` | Levanta solo la API en modo desarrollo |
| `pnpm start` | Levanta la API sin recarga automática |
| `pnpm build` | Build de todos los paquetes |
| `pnpm typecheck` | Chequeo de tipos en todo el monorepo |
| `pnpm test` | Corre los tests unitarios de todos los paquetes |
| `pnpm db:generate` | Genera una migración SQL a partir de `apps/api/src/db/schema.ts` |
| `pnpm db:migrate` | Aplica las migraciones pendientes en la base |
| `pnpm db:studio` | Abre un visor web de la base de datos |
| `pnpm db:seed` | Carga el usuario de desarrollo y personajes de ejemplo (se puede correr varias veces) |
