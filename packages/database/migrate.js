import postgres from 'postgres';

const sql = postgres({
  host: 'aws-1-sa-east-1.pooler.supabase.com',
  port: 6543,
  database: 'postgres',
  username: 'postgres.eqvsghbhjrjshnamtmcj',
  password: 'ShopifySaaS2026',
  ssl: 'require',
  prepare: false,
});

async function main() {
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS saas.collections (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        store_id uuid NOT NULL REFERENCES saas.stores(id),
        title text NOT NULL,
        slug text NOT NULL,
        description text,
        image_url text,
        created_at timestamp DEFAULT now() NOT NULL,
        updated_at timestamp DEFAULT now() NOT NULL
      );
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS saas.product_collections (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        product_id uuid NOT NULL REFERENCES saas.products(id),
        collection_id uuid NOT NULL REFERENCES saas.collections(id)
      );
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS saas.menus (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        store_id uuid NOT NULL REFERENCES saas.stores(id),
        title text NOT NULL,
        slug text NOT NULL,
        created_at timestamp DEFAULT now() NOT NULL,
        updated_at timestamp DEFAULT now() NOT NULL
      );
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS saas.menu_items (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        menu_id uuid NOT NULL REFERENCES saas.menus(id),
        parent_id uuid REFERENCES saas.menu_items(id),
        label text NOT NULL,
        href text NOT NULL,
        "order" numeric(10, 2) DEFAULT 0 NOT NULL
      );
    `;
    console.log("Migration completed successfully.");
  } catch (err) {
    console.error("Error running migration", err);
  } finally {
    process.exit(0);
  }
}

main();
