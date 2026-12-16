import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

export const isDbConfigured = Boolean(process.env.DATABASE_URL);

function createDb() {
  if (!process.env.DATABASE_URL) return null;
  const client = postgres(process.env.DATABASE_URL, { max: 5, prepare: false });
  return drizzle(client, { schema });
}

export const db = createDb();
export { schema };
