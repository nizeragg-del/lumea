'use client';

import React from 'react';
import { 
  ChevronRight, 
  Package, 
  ExternalLink, 
  Plus, 
  ArrowUpRight,
  TrendingUp,
  CreditCard,
  Users
} from 'lucide-react';
import { Button } from '@shopify/ui';
import Link from 'next/link';

export default function DashboardPage() {
  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      {/* Welcome Header */}
      <header className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Bom dia, vamos começar.</h1>
          <p className="text-gray-500 mt-1">Aqui está o que está acontecendo na sua loja hoje.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="sm" className="bg-white">
            Personalizar Guia
          </Button>
        </div>
      </header>

      {/* Analytics Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Vendas Totais', value: 'R$ 0,00', change: '0%', icon: TrendingUp },
          { label: 'Sessões', value: '0', change: '0%', icon: Users },
          { label: 'Pedidos', value: '0', change: '0%', icon: CreditCard },
          { label: 'Taxa de Conversão', value: '0,00%', change: '0%', icon: ArrowUpRight },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex justify-between mb-3">
               <span className="text-xs font-medium text-gray-500">{stat.label}</span>
               <stat.icon size={14} className="text-gray-400" />
            </div>
            <div className="flex items-baseline gap-2">
               <span className="text-xl font-bold">{stat.value}</span>
               <span className="text-[10px] font-bold text-gray-400">{stat.change}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Setup Guide Card */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
            <h2 className="font-bold">Guia de Configuração</h2>
            <span className="text-xs text-gray-500">0 de 4 concluídos</span>
        </div>
        <div className="divide-y divide-gray-50">
           <div className="p-6 flex items-center justify-between hover:bg-gray-50 transition-colors cursor-pointer group">
              <div className="flex gap-4">
                 <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400">
                    <Package size={20} />
                 </div>
                 <div>
                    <h3 className="text-sm font-bold group-hover:text-black transition-colors">Adicione seu primeiro produto</h3>
                    <p className="text-xs text-gray-500 mt-0.5">Comece com alguns detalhes básicos do produto.</p>
                 </div>
              </div>
              <ChevronRight size={16} className="text-gray-300 group-hover:text-black" />
           </div>

           <div className="p-6 flex items-center justify-between hover:bg-gray-50 transition-colors cursor-pointer group">
              <div className="flex gap-4">
                 <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-500">
                    <ExternalLink size={20} />
                 </div>
                 <div>
                    <h3 className="text-sm font-bold group-hover:text-black transition-colors">Personalize sua loja virtual</h3>
                    <p className="text-xs text-gray-500 mt-0.5">Escolha um tema e adicione slides às suas páginas.</p>
                 </div>
              </div>
              <ChevronRight size={16} className="text-gray-300 group-hover:text-black" />
           </div>
        </div>
        <div className="p-4 bg-gray-50 border-t border-gray-100 text-center">
           <Link href="/admin/online-store/editor">
             <Button variant="primary" size="sm" className="px-8">
                Abrir Editor de Tema
             </Button>
           </Link>
        </div>
      </div>

      {/* Suggested Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-gray-900 to-black p-8 rounded-2xl text-white shadow-xl relative overflow-hidden group">
           <div className="relative z-10">
              <h3 className="text-xl font-bold mb-2">Pronto para vender?</h3>
              <p className="text-gray-400 text-sm mb-6 max-w-xs">Remova a senha da sua loja de teste para começar a aceitar pedidos de clientes reais.</p>
              <Button variant="primary" size="sm" className="bg-white text-black hover:bg-gray-200">
                 Remover Senha
              </Button>
           </div>
           <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform duration-700">
              <TrendingUp size={200} />
           </div>
        </div>

        <div className="bg-indigo-600 p-8 rounded-2xl text-white shadow-xl relative overflow-hidden group">
           <div className="relative z-10">
              <h3 className="text-xl font-bold mb-2">Configure os pagamentos</h3>
              <p className="text-indigo-100 text-sm mb-6 max-w-xs">Conecte sua conta Stripe para receber os lucros das suas vendas.</p>
              <Button variant="outline" size="sm" className="border-white text-white hover:bg-white hover:text-indigo-600">
                 Configurar Stripe
              </Button>
           </div>
           <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:rotate-12 transition-transform duration-700">
              <CreditCard size={200} />
           </div>
        </div>
      </div>
    </div>
  );
}
