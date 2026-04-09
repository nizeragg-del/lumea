import { db, pages, stores } from './packages/database/src/index';
import { randomUUID } from 'crypto';

async function seed() {
    console.log('🌱 Iniciando seed de páginas...');

    const allStores = await db.select().from(stores).limit(1);
    if (allStores.length === 0) {
        console.error('❌ Nenhuma loja encontrada. Crie uma loja primeiro.');
        return;
    }

    const storeId = allStores[0].id;

    const testPages = [
        {
            id: randomUUID(),
            storeId,
            title: 'Sobre Nós',
            slug: 'sobre-nos',
            content: JSON.stringify({ sections: [] }),
            isHome: false 
        },
        {
            id: randomUUID(),
            storeId,
            title: 'Fale Conosco',
            slug: 'contato',
            content: JSON.stringify({ sections: [] }),
            isHome: false 
        },
        {
            id: randomUUID(),
            storeId,
            title: 'Perguntas Frequentes (FAQ)',
            slug: 'faq',
            content: JSON.stringify({ sections: [] }),
            isHome: false 
        }
    ];

    for (const p of testPages) {
        await db.insert(pages).values(p).onConflictDoNothing();
        console.log(`✅ Página criada: ${p.title}`);
    }

    console.log('🚀 Seed finalizado com sucesso!');
    process.exit(0);
}

seed().catch(err => {
    console.error('❌ Erro no seed:', err);
    process.exit(1);
});
