# LifeBridge AI Database

This directory contains database schema definitions, SQL migration scripts, and synthetic seed datasets for PostgreSQL and Drizzle ORM.

## Structure

- `schema/schema.ts` — Drizzle ORM TypeScript schema for all domain entities.
- `migrations/0001_initial.sql` — PostgreSQL DDL migration script with performance indexes.
- `seeds/seed-data.ts` — Synthetic seed generator.

## Running Migrations

```bash
# Push schema via Drizzle ORM
pnpm --filter @lifebridge/backend run db:push

# Or execute raw SQL migration
psql $DATABASE_URL -f database/migrations/0001_initial.sql
```

## Note on Synthetic Data
All seeded records (hospitals, blood banks, donors, couriers, phone numbers) are purely synthetic representations created for development and evaluation.
