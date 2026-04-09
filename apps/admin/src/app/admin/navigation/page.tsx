'use client';

import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  MoreHorizontal, 
  MenuSquare,
  Loader2
} from 'lucide-react';
import { Button } from '@shopify/ui';
import { createClient } from '../../../utils/supabase/client';

import Link from 'next/link';

export default function NavigationPage() {
  const [menus, setMenus] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetchMenus() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/admin/menus`, {
          headers: {
            'Authorization': `Bearer ${session?.access_token}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          setMenus(data);
        }
      } catch (error) {
        console.error('Error fetching menus:', error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchMenus();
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
        <h1 className="text-xl font-bold text-gray-900">Navegação</h1>
        <div className="flex gap-3">
          <Link href="/admin/navigation/new">
            <Button variant="primary" size="sm" className="flex items-center gap-2">
              <Plus size={16} />
              Criar menu
            </Button>
          </Link>
        </div>
      </header>

      {menus.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-16 flex flex-col items-center text-center space-y-4">
          <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400">
            <MenuSquare size={32} />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-bold">Configure a navegação da sua loja</h2>
            <p className="text-sm text-gray-500 max-w-sm mx-auto">
              Crie menus para ajudar os clientes a encontrarem o que procuram na sua loja online.
            </p>
          </div>
          <Link href="/admin/navigation/new">
            <Button variant="primary" size="sm">Criar menu</Button>
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex gap-2">
             <div className="relative flex-1 max-w-md">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  type="text" 
                  placeholder="Pesquisar menus"
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-9 pr-3 py-1.5 text-sm outline-none focus:ring-1 focus:ring-black"
                />
             </div>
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
              {menus.map((menu) => (
                <tr key={menu.id} className="hover:bg-gray-50 transition-colors group cursor-pointer">
                  <td className="px-6 py-3 font-medium">
                     <Link href={`/admin/navigation/${menu.id}`} className="group-hover:text-blue-600 transition-colors text-base text-gray-900">
                        {menu.title}
                     </Link>
                  </td>
                  <td className="px-6 py-3 text-gray-500">
                    {menu.slug}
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
