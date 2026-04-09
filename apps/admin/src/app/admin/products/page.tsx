'use client';

import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal, 
  Package,
  ExternalLink,
  ChevronRight,
  Loader2
} from 'lucide-react';
import { Button } from '@shopify/ui';
import { createClient } from '../../../utils/supabase/client';

import Link from 'next/link';

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetchProducts() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/admin/products`, {
          headers: {
            'Authorization': `Bearer ${session?.access_token}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          setProducts(data);
        }
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchProducts();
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
        <h1 className="text-xl font-bold text-gray-900">Produtos</h1>
        <div className="flex gap-3">
          <Button variant="outline" size="sm" className="bg-white">Exportar</Button>
          <Button variant="outline" size="sm" className="bg-white">Importar</Button>
          <Link href="/admin/products/new">
            <Button variant="primary" size="sm" className="flex items-center gap-2">
              <Plus size={16} />
              Adicionar produto
            </Button>
          </Link>
        </div>
      </header>

      {products.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-16 flex flex-col items-center text-center space-y-4">
          <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400">
            <Package size={32} />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-bold">Adicione o seu primeiro produto</h2>
            <p className="text-sm text-gray-500 max-w-sm mx-auto">
              É aqui que você gerencia seu inventário e as informações dos seus produtos.
            </p>
          </div>
          <Link href="/admin/products/new">
            <Button variant="primary" size="sm">Adicionar produto</Button>
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-3 border-b border-gray-100 flex gap-2">
             <div className="relative flex-1">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  type="text" 
                  placeholder="Filtrar produtos"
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
                <th className="px-6 py-2 font-medium text-gray-500 text-[10px] uppercase">Produto</th>
                <th className="px-6 py-2 font-medium text-gray-500 text-[10px] uppercase">Status</th>
                <th className="px-6 py-2 font-medium text-gray-500 text-[10px] uppercase">Estoque</th>
                <th className="px-6 py-2 font-medium text-gray-500 text-[10px] uppercase">Preço</th>
                <th className="px-6 py-2 font-medium text-gray-500 text-[10px] uppercase"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50 transition-colors group cursor-pointer">
                  <td className="px-6 py-3 font-medium flex items-center gap-3">
                     <div className="w-10 h-10 bg-gray-100 rounded border border-gray-200 flex items-center justify-center text-gray-400 overflow-hidden">
                        {product.images?.[0] ? (
                           <img src={product.images[0]} alt="" className="w-full h-full object-cover" />
                        ) : (
                           <Package size={16} />
                        )}
                     </div>
                     <span className="group-hover:text-blue-600 transition-colors">{product.name}</span>
                  </td>
                  <td className="px-6 py-3">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-green-700 uppercase">Ativo</span>
                  </td>
                  <td className="px-6 py-3 text-gray-600">{product.stock} em estoque</td>
                  <td className="px-6 py-3 font-bold">R$ {parseFloat(product.price).toFixed(2)}</td>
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
