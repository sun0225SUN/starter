import '../../../../env.config'
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import { env } from '@/env'
import * as schema from '../schema'
import { seedSuperAdmin } from './admin'

export async function runSeeds() {
  const client = postgres(env.DATABASE_URL, { max: 1 })
  const db = drizzle(client, { schema })

  try {
    await seedSuperAdmin(db)
  } finally {
    await client.end()
  }
}

if (import.meta.main) {
  await runSeeds()
}
