'use client';

import React, { useState, useEffect } from 'react';
import { 
  ShoppingCart, 
  Search, 
  Filter, 
  MoreHorizontal, 
  Loader2,
  Clock,
  CheckCircle2,
  XCircle,
  Truck
} from 'lucide-react';
import { Button } from '@shopify/ui';
import { createClient } from '../../../utils/supabase/client';
import { cn } from '../../../utils/cn';
import Link from 'next/link';

const statusConfig: any = {
  pending: { label: 'Pendente', icon: Clock, color: 'bg-yellow-100 text-yellow-700' },
  paid: { label: 'Pago', icon: CheckCircle2, color: 'bg-green-100 text-green-700' },
  shipped: { label: 'Enviado', icon: Truck, color: 'bg-blue-100 text-blue-700' },
  cancelled: { label: 'Cancelado', icon: XCircle, color: 'bg-gray-100 text-gray-700' },
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetchOrders() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/admin/orders`, {
          headers: {
            'Authorization': `Bearer ${session?.access_token}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          setOrders(data);
        }
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchOrders();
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
        <h1 className="text-xl font-bold text-gray-900">Pedidos</h1>
        <div className="flex gap-3">
          <Link href="/admin/orders/new" className="hidden">
            <Button variant="primary" size="sm">Criar pedido</Button>
          </Link>
        </div>
      </header>

      {orders.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-16 flex flex-col items-center text-center space-y-4">
          <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400">
            <ShoppingCart size={32} />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-black">Seus pedidos aparecerão aqui</h2>
            <p className="text-sm text-gray-500 max-w-sm mx-auto">
              Quando um cliente fizer uma compra, o pedido será listado nesta tela automaticamente.
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-3 border-b border-gray-100 flex gap-2">
             <div className="relative flex-1">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  type="text" 
                  placeholder="Filtrar pedidos"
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
                <th className="px-6 py-2 font-bold text-gray-500 text-[10px] uppercase tracking-wider">Pedido</th>
                <th className="px-6 py-2 font-bold text-gray-500 text-[10px] uppercase tracking-wider">Data</th>
                <th className="px-6 py-2 font-bold text-gray-500 text-[10px] uppercase tracking-wider">Cliente</th>
                <th className="px-6 py-2 font-bold text-gray-500 text-[10px] uppercase tracking-wider">Status</th>
                <th className="px-6 py-2 font-bold text-gray-500 text-[10px] uppercase tracking-wider">Total</th>
                <th className="px-6 py-2 font-bold text-gray-500 text-[10px] uppercase tracking-wider"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {orders.map((order) => {
                const config = statusConfig[order.status] || statusConfig.pending;
                return (
                  <tr key={order.id} className="hover:bg-gray-50 transition-colors group cursor-pointer">
                    <td className="px-6 py-3 font-bold text-gray-900 border-l-2 border-transparent group-hover:border-black">
                      #{order.id.slice(0, 8).toUpperCase()}
                    </td>
                    <td className="px-6 py-3 text-gray-600 font-medium">
                      {new Date(order.created_at).toLocaleDateString('pt-BR')}
                    </td>
                    <td className="px-6 py-3 text-gray-900 font-medium italic">
                      {order.customer?.full_name || 'Cliente convidado'}
                    </td>
                    <td className="px-6 py-3">
                      <span className={cn(
                        "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 w-fit",
                        config.color
                      )}>
                        <config.icon size={10} />
                        {config.label}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-gray-900 font-bold">
                      R$ {parseFloat(order.total_amount).toFixed(2)}
                    </td>
                    <td className="px-6 py-3 text-right">
                      <button className="p-1 hover:bg-gray-200 rounded text-gray-400 hover:text-gray-900 transition-colors">
                        <MoreHorizontal size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}