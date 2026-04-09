import { db, stores, pages } from './index';
import { eq } from 'drizzle-orm';

async function seed() {
  console.log('🌱 Gerando dados iniciais no Supabase (Schema: saas)...');

  try {
    // 1. Criar Loja de Teste
    const existingStore = await db.select().from(stores).where(eq(stores.domain, 'dev-store.localhost')).limit(1);
    
    let storeId: string;

    if (existingStore.length === 0) {
      const [newStore] = await db.insert(stores).values({
        name: 'Dev Store',
        domain: 'dev-store.localhost',
        settings: {
          currency: 'BRL',
          primaryColor: '#3b82f6'
        }
      }).returning({ id: stores.id });
      storeId = newStore.id;
      console.log(`✅ Loja criada: ${storeId}`);
    } else {
      storeId = existingStore[0].id;
      console.log(`ℹ️ Loja já existe: ${storeId}`);
    }

    // 2. Criar Página Inicial
    const [homePage] = await db.insert(pages).values({
      storeId,
      title: 'Página Inicial',
      slug: 'index',
      isHome: true,
      content: {
        sections: [
          {
            id: 'hero-default',
            type: 'hero',
            settings: {
              title: 'Bem-vindo ao Novo Backend!',
              subtitle: 'Este conteúdo está vindo diretamente do Supabase.',
              buttonText: 'Ver Produtos',
              backgroundColor: '#111827'
            },
            blocks: []
          }
        ]
      }
    }).returning({ id: pages.id });

    console.log(`✅ Página Inicial criada: ${homePage.id}`);
    console.log('🚀 Seed finalizado com sucesso!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Erro no seed:', error);
    process.exit(1);
  }
}

seed();
