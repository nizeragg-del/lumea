'use client';

import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal, 
  Layers,
  Loader2
} from 'lucide-react';
import { Button } from '@shopify/ui';
import { createClient } from '../../../utils/supabase/client';

import Link from 'next/link';

export default function CollectionsPage() {
  const [collections, setCollections] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetchCollections() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/admin/collections`, {
          headers: {
            'Authorization': `Bearer ${session?.access_token}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          setCollections(data);
        }
      } catch (error) {
        console.error('Error fetching collections:', error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchCollections();
  }, [supabase]);

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="animate-spin text-gray-400" size={32} />
      </div>
    );
  }

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <header className="flex justify-between items-center">
        <h1 className="text-xl font-bold text-gray-900">Coleções</h1>
        <div className="flex gap-3">
          <Link href="/admin/collections/new">
            <Button variant="primary" size="sm" className="flex items-center gap-2">
              <Plus size={16} />
              Criar coleção
            </Button>
          </Link>
        </div>
      </header>

      {collections.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-16 flex flex-col items-center text-center space-y-4">
          <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400">
            <Layers size={32} />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-bold">Crie sua primeira coleção</h2>
            <p className="text-sm text-gray-500 max-w-sm mx-auto">
              Agrupe produtos em categorias como "Lançamentos" ou "Promoções" para facilitar a navegação em sua loja.
            </p>
          </div>
          <Link href="/admin/collections/new">
            <Button variant="primary" size="sm">Criar coleção</Button>
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-3 border-b border-gray-100 flex gap-2">
             <div className="relative flex-1">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  type="text" 
                  placeholder="Filtrar coleções"
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-9 pr-3 py-1.5 text-xs outline-none focus:ring-1 focus:ring-black"
                />
             </div>
             <Button variant="outline" size="sm" className="bg-white px-2">
                <Filter size={14} />
             </Button>
          </div>
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 italic">
                <th className="px-6 py-2 font-medium text-gray-500 text-[10px] uppercase">Título</th>
                <th className="px-6 py-2 font-medium text-gray-500 text-[10px] uppercase">Slug</th>
                <th className="px-6 py-2 font-medium text-gray-500 text-[10px] uppercase"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {collections.map((collection) => (
                <tr key={collection.id} className="hover:bg-gray-50 transition-colors group cursor-pointer">
                  <td className="px-6 py-3 font-medium flex items-center gap-3">
                     <div className="w-10 h-10 bg-gray-100 rounded border border-gray-200 flex items-center justify-center text-gray-400 overflow-hidden">
                        {collection.imageUrl ? (
                           <img src={collection.imageUrl} alt="" className="w-full h-full object-cover" />
                        ) : (
                           <Layers size={16} />
                        )}
                     </div>
                     <Link href={`/admin/collections/${collection.id}`} className="group-hover:text-blue-600 transition-colors">
                        {collection.title}
                     </Link>
                  </td>
                  <td className="px-6 py-3 text-gray-500">
                    /{collection.slug}
                  </td>
                  <td className="px-6 py-3 text-right">
                    <button className="p-1 hover:bg-gray-200 rounded text-gray-400 hover:text-gray-900 transition-colors">
                      <MoreHorizontal size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
