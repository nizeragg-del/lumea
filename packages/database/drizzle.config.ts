import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/schema/index.ts",
  out: "./supabase/migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: "postgresql://postgres.eqvsghbhjrjshnamtmcj:ShopifySaaS2026@aws-1-sa-east-1.pooler.supabase.com:6543/postgres"
  }
});
