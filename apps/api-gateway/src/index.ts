import dotenv from 'dotenv';
import path from 'path';

// Load .env from the project root
// __dirname = apps/api-gateway/src/ → need 3 levels up to reach root
const envPath = path.resolve(__dirname, '../../../.env');
console.log('📁 Loading .env from:', envPath);
const result = dotenv.config({ path: envPath });
if (result.error) {
  console.warn('⚠️ Failed to load .env:', result.error.message);
} else {
  console.log('✅ Loaded env vars:', Object.keys(result.parsed || {}).length);
}

import Fastify from 'fastify';
import cors from '@fastify/cors';
import { z } from 'zod';
import { db, pages, stores, users, products, collections, productCollections, menus, menuItems, customers, orders, eq, and, desc } from '@shopify/database';
import { createClient } from '@supabase/supabase-js';
import Stripe from 'stripe';

// Initialize Stripe only if key is present
const stripe = process.env.STRIPE_SECRET_KEY 
  ? new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2024-12-18.acacia' as any })
  : null;

declare module 'fastify' {
  interface FastifyInstance {
    authenticate: any;
  }
}

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'dummy-key'
);

const fastify = Fastify({
  logger: true
});

fastify.register(cors, {
  origin: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
});

// Middleware to protect admin routes and extract store_id
fastify.decorate('authenticate', async (request: any, reply: any) => {
  const authHeader = request.headers.authorization;
  if (!authHeader) {
    return reply.status(401).send({ error: 'No authorization header' });
  }

  const token = authHeader.replace('Bearer ', '');
  const { data: { user }, error } = await supabase.auth.getUser(token);

  if (error || !user) {
    return reply.status(401).send({ error: 'Invalid token' });
  }

  // Find the store associated with this user
  const userRecord = await db.query.users.findFirst({
    where: (u, { eq }) => eq(u.email, user.email!),
  });

  if (!userRecord) {
    return reply.status(403).send({ error: 'User not found in SaaS database' });
  }

  // Attach user and storeId to request
  request.user = user;
  request.storeId = userRecord.storeId;
});

// Health check
fastify.get('/health', async () => {
  return { status: 'ok', timestamp: new Date().toISOString() };
});

/**
 * ADMIN ENDPOINTS (Protected)
 */

// List all pages for the store
fastify.get('/v1/admin/pages', { preHandler: [fastify.authenticate] }, async (request: any, reply) => {
  try {
    const storePages = await db.query.pages.findMany({
        where: (p: any, { eq }: any) => eq(p.storeId, request.storeId),
        orderBy: (p: any, { desc }: any) => [desc(p.createdAt)],
    });
    return storePages;
  } catch (error) {
    fastify.log.error(error);
    return reply.status(500).send({ error: 'Erro ao carregar páginas' });
  }
});

// Get single page details — supports 'default' or 'home' as aliases for the home page
fastify.get('/v1/admin/pages/:id', { preHandler: [fastify.authenticate] }, async (request: any, reply) => {
  try {
    const { id } = request.params as { id: string };
    let page;

    // ... existing content ...
    // If 'default' or 'home', find the store's home page
    if (id === 'default' || id === 'home') {
      page = await db.query.pages.findFirst({
        where: (p: any, { eq, and }: any) => and(eq(p.isHome, true), eq(p.storeId, request.storeId)),
      });

      // If no home page exists, create one with default content
      if (!page) {
        const storeName = 'Minha Loja';
        const defaultContent = {
          sections: [
            { id: '1', type: 'header', settings: { logoText: storeName, showSearch: true, announcement: 'Frete grátis para todo o Brasil!' }, blocks: [] },
            { id: '2', type: 'hero', settings: { title: 'Bem-vindo à sua loja', subtitle: 'Descubra produtos incríveis', buttonText: 'Comprar Agora', backgroundColor: '#000000', textColor: '#ffffff' }, blocks: [] },
            { id: '3', type: 'footer', settings: {}, blocks: [] },
          ]
        };
        const [newPage] = await db.insert(pages).values({
          storeId: request.storeId,
          title: 'Página Inicial',
          slug: 'home',
          content: defaultContent,
          isHome: true,
        }).returning();
        page = newPage;
      }
    } else {
      page = await db.query.pages.findFirst({
        where: (p: any, { eq, and }: any) => and(eq(p.id, id), eq(p.storeId, request.storeId)),
      });
    }
    
    if (!page) return reply.status(404).send({ error: 'Página não encontrada' });
    return page;
  } catch (error) {
    fastify.log.error(error);
    return reply.status(500).send({ error: 'Erro ao carregar página' });
  }
});

// Create a new page
fastify.post('/v1/admin/pages', { preHandler: [fastify.authenticate] }, async (request: any, reply) => {
    const pageSchema = z.object({
        title: z.string().min(1),
        slug: z.string().min(1),
    });

    try {
        const body = pageSchema.parse(request.body);
        
        // Simple default content for new pages so they can be opened in the visual editor
        const defaultContent = {
          sections: [
            { id: '1', type: 'header', settings: {}, blocks: [] },
            { id: '2', type: 'rich-text', settings: { title: body.title, content: '<p>Insira o conteúdo da página aqui...</p>' }, blocks: [] },
            { id: '3', type: 'footer', settings: {}, blocks: [] }
          ]
        };

        const [newPage] = await db.insert(pages).values({
            storeId: request.storeId,
            title: body.title,
            slug: body.slug,
            content: defaultContent,
            isHome: false,
        }).returning();

        return newPage;
    } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({ error: 'Erro ao criar página' });
    }
});

// Delete a page
fastify.delete('/v1/admin/pages/:id', { preHandler: [fastify.authenticate] }, async (request: any, reply) => {
    const { id } = request.params;
    try {
        await db.delete(pages).where(and(eq(pages.id, id), eq(pages.storeId, request.storeId)));
        return { success: true };
    } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({ error: 'Erro ao remover página' });
    }
});

/**
 * PRODUCT ENDPOINTS (Protected)
 */

// List all products for the store
fastify.get('/v1/admin/products', { preHandler: [fastify.authenticate] }, async (request: any, reply) => {
    try {
        const storeProducts = await db.query.products.findMany({
            where: (p, { eq }) => eq(p.storeId, request.storeId),
            orderBy: (p, { desc }) => [desc(p.createdAt)],
        });
        return storeProducts;
    } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({ error: 'Erro ao carregar produtos' });
    }
});

// Create a new product
fastify.post('/v1/admin/products', { preHandler: [fastify.authenticate] }, async (request: any, reply) => {
    const productSchema = z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        price: z.number().multipleOf(0.01),
        stock: z.number().optional().default(0),
        images: z.array(z.string()).optional().default([]),
    });

    try {
        const body = productSchema.parse(request.body);
        
        // Ensure values are numbers before converting to string for database
        const priceVal = typeof body.price === 'number' && !isNaN(body.price) ? body.price : 0;
        const stockVal = typeof body.stock === 'number' && !isNaN(body.stock) ? body.stock : 0;

        const newProduct = await db.insert(products).values({
            ...body,
            price: priceVal.toString(),
            stock: stockVal.toString(),
            storeId: request.storeId,
        }).returning();

        return newProduct[0];
    } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({ error: 'Erro ao criar produto. Verifique se os dados estão corretos.' });
    }
});

// List all collections
fastify.get('/v1/admin/collections', { preHandler: [fastify.authenticate] }, async (request: any, reply) => {
    try {
        const storeCollections = await db.query.collections.findMany({
            where: (c, { eq }) => eq(c.storeId, request.storeId),
            orderBy: (c, { desc }) => [desc(c.createdAt)],
        });
        return storeCollections;
    } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({ error: 'Erro ao carregar as coleções' });
    }
});

// Create a new collection
fastify.post('/v1/admin/collections', { preHandler: [fastify.authenticate] }, async (request: any, reply) => {
    const collectionSchema = z.object({
        title: z.string().min(1),
        slug: z.string().min(1),
        description: z.string().optional(),
        imageUrl: z.string().optional(),
        productIds: z.array(z.string()).optional().default([]),
    });

    try {
        const body = collectionSchema.parse(request.body);
        
        // 1. Insert collection
        const [newCollection] = await db.insert(collections).values({
            storeId: request.storeId,
            title: body.title,
            slug: body.slug,
            description: body.description,
            imageUrl: body.imageUrl,
        }).returning();

        // 2. Associate products if provided
        if (body.productIds.length > 0) {
            const productRelations = body.productIds.map(productId => ({
                collectionId: newCollection.id,
                productId,
            }));
            await db.insert(productCollections).values(productRelations);
        }

        return newCollection;
    } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({ error: 'Erro ao criar coleção' });
    }
});

// Update a collection
fastify.patch('/v1/admin/collections/:id', { preHandler: [fastify.authenticate] }, async (request: any, reply) => {
    const { id } = request.params;
    const updateSchema = z.object({
        title: z.string().min(1).optional(),
        slug: z.string().min(1).optional(),
        description: z.string().optional(),
        imageUrl: z.string().optional(),
        productIds: z.array(z.string()).optional(),
    });

    try {
        const body = updateSchema.parse(request.body);
        
        // Exclude productIds from the collection update object
        const { productIds, ...collectionData } = body;

        // 1. Update collection if there's any collection data
        if (Object.keys(collectionData).length > 0) {
            await db.update(collections)
                .set({ ...collectionData, updatedAt: new Date() })
                .where(and(eq(collections.id, id), eq(collections.storeId, request.storeId)));
        }

        // 2. Update product relations if provided
        if (productIds) {
            // Delete existing relations
            await db.delete(productCollections).where(eq(productCollections.collectionId, id));
            // Insert new relations
            if (productIds.length > 0) {
                const productRelations = productIds.map(productId => ({
                    collectionId: id,
                    productId,
                }));
                await db.insert(productCollections).values(productRelations);
            }
        }

        return { success: true };
    } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({ error: 'Erro ao atualizar coleção' });
    }
});

// Get a single collection
fastify.get('/v1/admin/collections/:id', { preHandler: [fastify.authenticate] }, async (request: any, reply) => {
    const { id } = request.params;
    try {
        const collection = await db.query.collections.findFirst({
            where: (c, { and, eq }) => and(eq(c.id, id), eq(c.storeId, request.storeId)),
        });
        if (!collection) return reply.status(404).send({ error: 'Coleção não encontrada' });

        const productsInCollection = await db.query.productCollections.findMany({
            where: (pc, { eq }) => eq(pc.collectionId, id),
            with: {
                // To do this 'with', we would need product to be defined in Drizzle relations. 
                // Alternatively, we just fetch IDs and that's enough for the form.
            }
        });

        return { ...collection, productIds: productsInCollection.map(pc => pc.productId) };
    } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({ error: 'Erro ao buscar coleção' });
    }
});

// Delete a collection
fastify.delete('/v1/admin/collections/:id', { preHandler: [fastify.authenticate] }, async (request: any, reply) => {
    const { id } = request.params;
    try {
        // First delete relations
        await db.delete(productCollections).where(eq(productCollections.collectionId, id));
        // Then delete collection
        await db.delete(collections).where(and(eq(collections.id, id), eq(collections.storeId, request.storeId)));
        return { success: true };
    } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({ error: 'Erro ao remover coleção' });
    }
});

/**
 * NAVIGATION / MENUS ENDPOINTS
 */

// List all menus
fastify.get('/v1/admin/menus', { preHandler: [fastify.authenticate] }, async (request: any, reply) => {
    try {
        const storeMenus = await db.query.menus.findMany({
            where: (m, { eq }) => eq(m.storeId, request.storeId),
            orderBy: (m, { desc }) => [desc(m.createdAt)],
        });
        return storeMenus;
    } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({ error: 'Erro ao carregar os menus' });
    }
});

// Create a new menu
fastify.post('/v1/admin/menus', { preHandler: [fastify.authenticate] }, async (request: any, reply) => {
    const menuSchema = z.object({
        title: z.string().min(1),
        slug: z.string().min(1),
    });

    try {
        const body = menuSchema.parse(request.body);
        const [newMenu] = await db.insert(menus).values({
            storeId: request.storeId,
            title: body.title,
            slug: body.slug,
        }).returning();

        return newMenu;
    } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({ error: 'Erro ao criar menu' });
    }
});

// Get a single menu with its active items
fastify.get('/v1/admin/menus/:id', { preHandler: [fastify.authenticate] }, async (request: any, reply) => {
    const { id } = request.params;
    try {
        const menu = await db.query.menus.findFirst({
            where: (m, { and, eq }) => and(eq(m.id, id), eq(m.storeId, request.storeId)),
        });
        if (!menu) return reply.status(404).send({ error: 'Menu não encontrado' });

        const items = await db.query.menuItems.findMany({
            where: (mi, { eq }) => eq(mi.menuId, id),
            // We order by order decimal
        });

        // Sort manually by order just in case
        items.sort((a, b) => parseFloat(a.order) - parseFloat(b.order));

        return { ...menu, items };
    } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({ error: 'Erro ao buscar menu' });
    }
});

// Update a menu and its items
fastify.patch('/v1/admin/menus/:id', { preHandler: [fastify.authenticate] }, async (request: any, reply) => {
    const { id } = request.params;
    const updateSchema = z.object({
        title: z.string().min(1).optional(),
        slug: z.string().min(1).optional(),
        items: z.array(z.object({
            id: z.string().optional(), // If exists, might be used to reference, but usually we just wipe and recreate to avoid orphans
            label: z.string().min(1),
            href: z.string(),
            order: z.number().default(0),
            parentId: z.string().optional(),
        })).optional(),
    });

    try {
        const body = updateSchema.parse(request.body);
        const { items, ...menuData } = body;

        // 1. Update menu details
        if (Object.keys(menuData).length > 0) {
            await db.update(menus)
                .set({ ...menuData, updatedAt: new Date() })
                .where(and(eq(menus.id, id), eq(menus.storeId, request.storeId)));
        }

        // 2. Refresh items if provided. For deep trees, we usually just clear and replace
        if (items) {
            await db.delete(menuItems).where(eq(menuItems.menuId, id));
            
            if (items.length > 0) {
                // To keep parent-child relations without complex ID mapping on the client side,
                // we assume the client provides a flat array with 'order' and maybe temporary 'id' and 'parentId' that we can map.
                // However, for V1, we will just support flat menus, or 1 level deep where client sends everything.
                // For safety, we just insert them as they come. If a parent is missing due to delete, it becomes orphan (won't happen if wiped)
                // We'll rely on the frontend sending valid data and generating UUIDs (or temporary ids to map, but let's keep it simple: flat array for now)
                
                // Let's implement a naive insert. If frontend doesn't send UUIDs, we let DB generate.
                // If they have nested, it's safer frontend manages their UUID strings up front so parentId perfectly matches.
                const itemsToInsert = items.map(item => ({
                    id: item.id || undefined, // use provided UUID or let DB generate
                    menuId: id as string,
                    parentId: item.parentId || null,
                    label: item.label,
                    href: item.href,
                    order: item.order.toString(),
                }));
                await db.insert(menuItems).values(itemsToInsert);
            }
        }

        return { success: true };
    } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({ error: 'Erro ao atualizar menu' });
    }
});

// Delete a menu
fastify.delete('/v1/admin/menus/:id', { preHandler: [fastify.authenticate] }, async (request: any, reply) => {
    const { id } = request.params;
    try {
        await db.delete(menuItems).where(eq(menuItems.menuId, id));
        await db.delete(menus).where(and(eq(menus.id, id), eq(menus.storeId, request.storeId)));
        return { success: true };
    } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({ error: 'Erro ao remover menu' });
    }
});
fastify.get('/v1/admin/customers', { preHandler: [fastify.authenticate] }, async (request: any, reply) => {
    try {
        const storeCustomers = await db.query.customers.findMany({
            where: (c: any, { eq }: any) => eq(c.storeId, request.storeId),
            orderBy: (c: any, { desc }: any) => [desc(c.createdAt)],
        });
        return storeCustomers;
    } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({ error: 'Erro ao carregar clientes' });
    }
});

// List Orders
fastify.get('/v1/admin/orders', { preHandler: [fastify.authenticate] }, async (request: any, reply) => {
    try {
        const storeOrders = await db.query.orders.findMany({
            where: (o: any, { eq }: any) => eq(o.storeId, request.storeId),
            orderBy: (o: any, { desc }: any) => [desc(o.createdAt)],
        });
        return storeOrders;
    } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({ error: 'Erro ao carregar pedidos' });
    }
});

// Stripe Onboarding
fastify.post('/v1/admin/stripe/onboarding', { preHandler: [fastify.authenticate] }, async (request: any, reply) => {
    try {
        if (!process.env.STRIPE_SECRET_KEY) {
            return reply.status(500).send({ error: 'Stripe não configurado no servidor' });
        }

        const [store] = await db.select().from(stores).where(eq(stores.id, request.storeId)).limit(1);
        
        let stripeAccountId = store.stripeConnectId;

        if (!stripeAccountId) {
            // Strike TS error by using ! 
        const account = await stripe!.accounts.create({
            type: 'standard', // Usando Standard para simplicidade inicial
            email: request.user.email,
            metadata: {
                storeId: request.storeId
            }
        });
        stripeAccountId = account.id;
        
        await db.update(stores)
            .set({ stripeConnectId: stripeAccountId })
            .where(eq(stores.id, request.storeId));
    }

    const accountLink = await stripe!.accountLinks.create({
        account: stripeAccountId,
        refresh_url: 'http://localhost:3000/admin/settings/payments?refresh=true',
        return_url: 'http://localhost:3000/admin/settings/payments?success=true',
        type: 'account_onboarding',
    });

        return { url: accountLink.url };
    } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({ error: 'Erro ao gerar link do Stripe' });
    }
});

// Update page content (Save button in Editor, or Update details in Admin)
fastify.patch('/v1/admin/pages/:id', { preHandler: [fastify.authenticate] }, async (request: any, reply) => {
    const paramsSchema = z.object({
        id: z.string()
    });
    
    const bodySchema = z.object({
        content: z.any().optional(),
        title: z.string().optional(),
        slug: z.string().optional()
    });

    try {
        let { id } = paramsSchema.parse(request.params);
        const { content, title, slug } = bodySchema.parse(request.body);

        // Resolve 'default'/'home' to the actual home page ID
        if (id === 'default' || id === 'home') {
          const homePage = await db.query.pages.findFirst({
            where: (p: any, { eq, and }: any) => and(eq(p.isHome, true), eq(p.storeId, request.storeId)),
          });
          if (!homePage) {
            return reply.status(404).send({ error: 'Página inicial não encontrada' });
          }
          id = homePage.id;
        }

        // Security: Ensure the page belongs to the user's store
        const updated = await db.update(pages)
            .set({ 
                ...(content && { content }),
                ...(title && { title }),
                ...(slug && { slug }),
                updatedAt: new Date()
            })
            .where(and(
                eq(pages.id, id),
                eq(pages.storeId, request.storeId)
            ))
            .returning();

        if (updated.length === 0) {
            return reply.status(403).send({ error: 'Unauthorized: page does not belong to your store' });
        }

        return updated[0];
    } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({ error: 'Erro ao salvar página' });
    }
});

/**
 * STOREFRONT ENDPOINTS (Public)
 */
fastify.get('/v1/storefront/:slug', async (request, reply) => {
  const paramsSchema = z.object({
    slug: z.string()
  });
  
  try {
    const { slug } = paramsSchema.parse(request.params);
    
    // For storefront, we identify by domain usually, 
    // for this demo we just find the page by slug
    const page = await db.query.pages.findFirst({
      where: (pages, { eq }) => eq(pages.slug, slug),
    });

    if (!page) {
        return reply.status(404).send({ error: 'Page not found' });
    }

    return { page };
  } catch (error) {
    return reply.status(500).send({ error: 'Internal server error' });
  }
});

fastify.get('/v1/storefront/menus/:id', async (request, reply) => {
  const paramsSchema = z.object({
    id: z.string()
  });
  
  try {
    const { id } = paramsSchema.parse(request.params);
    
    const menu = await db.query.menus.findFirst({
      where: (m, { eq }) => eq(m.id, id),
    });

    if (!menu) return reply.status(404).send({ error: 'Menu not found' });

    const items = await db.query.menuItems.findMany({
      where: (mi, { eq }) => eq(mi.menuId, id),
    });

    items.sort((a, b) => parseFloat(a.order) - parseFloat(b.order));

    return { ...menu, items };
  } catch (error) {
    return reply.status(500).send({ error: 'Internal server error' });
  }
});

const start = async () => {
  try {
    const port = Number(process.env.PORT) || 3001;
    await fastify.listen({ port, host: '0.0.0.0' });
    console.log(`🚀 API Gateway running on http://localhost:${port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
