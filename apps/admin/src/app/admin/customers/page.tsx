'use client';

import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  Filter, 
  MoreHorizontal, 
  Mail,
  Phone,
  Loader2,
  UserPlus
} from 'lucide-react';
import { Button } from '@shopify/ui';
import { createClient } from '../../../utils/supabase/client';

export default function CustomersPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetchCustomers() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/admin/customers`, {
          headers: {
            'Authorization': `Bearer ${session?.access_token}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          setCustomers(data);
        }
      } catch (error) {
        console.error('Error fetching customers:', error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchCustomers();
  }, [supabase]);

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="animate-spin text-gray-400" size={32} />
      </div>
    );
  }

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6 animate-in fade-in duration-500">
      <header className="flex justify-between items-center">
        <h1 className="text-xl font-bold text-gray-900">Clientes</h1>
        <div className="flex gap-3">
          <Button variant="outline" size="sm" className="bg-white">Exportar</Button>
          <Button variant="outline" size="sm" className="bg-white">Importar</Button>
          <Button variant="primary" size="sm" className="flex items-center gap-2">
            <UserPlus size={16} />
            Adicionar cliente
          </Button>
        </div>
      </header>

      {customers.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-16 flex flex-col items-center text-center space-y-4">
          <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400">
            <Users size={32} />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-black">Tudo o que você precisa saber sobre seus clientes</h2>
            <p className="text-sm text-gray-500 max-w-sm mx-auto">
              Veja o histórico de compras, passe por informações de contato e mais.
            </p>
          </div>
          <Button variant="primary" size="sm">Adicionar cliente</Button>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-3 border-b border-gray-100 flex gap-2">
             <div className="relative flex-1">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  type="text" 
                  placeholder="Filtrar clientes"
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-9 pr-3 py-1.5 text-xs text-black outline-none focus:ring-1 focus:ring-black"
                />
             </div>
             <Button variant="outline" size="sm" className="bg-white px-2">
                <Filter size={14} />
             </Button>
          </div>
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-6 py-2 font-bold text-gray-500 text-[10px] uppercase tracking-wider">Nome</th>
                <th className="px-6 py-2 font-bold text-gray-500 text-[10px] uppercase tracking-wider">Email</th>
                <th className="px-6 py-2 font-bold text-gray-500 text-[10px] uppercase tracking-wider">Pedidos</th>
                <th className="px-6 py-2 font-bold text-gray-500 text-[10px] uppercase tracking-wider">Total Gasto</th>
                <th className="px-6 py-2 font-bold text-gray-500 text-[10px] uppercase tracking-wider"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {customers.map((customer) => (
                <tr key={customer.id} className="hover:bg-gray-50 transition-colors group cursor-pointer">
                  <td className="px-6 py-3 font-bold text-gray-900">{customer.full_name}</td>
                  <td className="px-6 py-3 text-gray-600 font-medium">
                    <div className="flex items-center gap-2">
                      <Mail size={12} className="text-gray-400" />
                      {customer.email}
                    </div>
                  </td>
                  <td className="px-6 py-3 text-gray-600 font-medium">{customer.orders_count} pedidos</td>
                  <td className="px-6 py-3 text-gray-900 font-bold">R$ {parseFloat(customer.total_spent).toFixed(2)}</td>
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
