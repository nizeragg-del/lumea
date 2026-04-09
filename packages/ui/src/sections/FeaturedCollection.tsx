import React from 'react';

interface FeaturedCollectionProps {
  settings: {
    title?: string;
    limit?: number;
    columns?: number;
  };
}

export const FeaturedCollection: React.FC<FeaturedCollectionProps> = ({ settings }) => {
  const title = settings.title || 'Coleção em Destaque';
  const limit = Math.min(settings.limit || 4, 12);
  const columns = settings.columns || 4;

  const dummyProducts = [
    { id: 1, name: 'Snooze Essential Mattress', price: 'R$ 2.499,00', image: 'https://images.unsplash.com/photo-1505691938895-1758d7eaa511?auto=format&fit=crop&q=80&w=800' },
    { id: 2, name: 'Bamboo Linen Sheet Set', price: 'R$ 450,00', image: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&q=80&w=800' },
    { id: 3, name: 'Cloud Comfort Pillow', price: 'R$ 180,00', image: 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&q=80&w=800' },
    { id: 4, name: 'Minimalist Oak Bed Frame', price: 'R$ 4.200,00', image: 'https://images.unsplash.com/photo-1505693415957-40b9f59092c5?auto=format&fit=crop&q=80&w=800' },
  ];

  return (
    <section className="py-16 bg-white transition-all duration-300">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between mb-10">
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">{title}</h2>
          <button className="text-sm font-bold text-black border-b-2 border-black pb-0.5 hover:text-gray-600 hover:border-gray-600 transition-all">
            Ver todos
          </button>
        </div>

        <div className={`grid grid-cols-2 gap-x-6 gap-y-10 ${
          columns === 3 ? 'lg:grid-cols-3' : columns === 2 ? 'lg:grid-cols-2' : 'lg:grid-cols-4'
        }`}>
          {dummyProducts.slice(0, limit).map((product) => (
            <div key={product.id} className="group relative">
              <div className="aspect-[1/1] w-full overflow-hidden rounded-xl bg-gray-100 shadow-sm">
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-full w-full object-cover object-center group-hover:scale-110 transition-transform duration-700 ease-in-out"
                />
              </div>
              <div className="mt-4 flex flex-col">
                <h3 className="text-sm font-medium text-gray-700">{product.name}</h3>
                <p className="mt-1 text-sm font-bold text-gray-900">{product.price}</p>
              </div>
              <button className="mt-4 w-full py-2 bg-black text-white text-xs font-bold rounded-lg opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                Adicionar ao carrinho
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
