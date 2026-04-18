import { defineConfig } from 'prisma/config'

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    // env() throws if DATABASE_URL is unset (e.g. during `prisma generate` at Docker
    // build time). Fall back to a placeholder — generate never connects to the DB.
    url: process.env.DATABASE_URL ?? 'postgresql://localhost:5432/checkin',
  },
})
