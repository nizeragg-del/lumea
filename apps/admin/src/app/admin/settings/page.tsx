'use client';

import React from 'react';
import { Settings, User, CreditCard, Bell } from 'lucide-react';
import { Button } from '@shopify/ui';

export default function SettingsPage() {
  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <header>
        <h1 className="text-xl font-bold text-gray-900">Configurações</h1>
        <p className="text-sm text-gray-500">Gerencie as configurações da sua conta e da loja.</p>
      </header>

      <div className="grid grid-cols-2 gap-6">
         <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col gap-4 hover:shadow-md transition-shadow cursor-pointer">
            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-600">
               <User size={20} />
            </div>
            <div>
               <h2 className="text-base font-bold text-gray-900">Perfil</h2>
               <p className="text-sm text-gray-500">Atualize suas informações pessoais e senha de acesso.</p>
            </div>
         </div>

         <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col gap-4 hover:shadow-md transition-shadow cursor-pointer">
            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-600">
               <CreditCard size={20} />
            </div>
            <div>
               <h2 className="text-base font-bold text-gray-900">Faturamento</h2>
               <p className="text-sm text-gray-500">Gerencie seu plano atual, métodos de pagamento e faturas.</p>
            </div>
         </div>

         <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col gap-4 hover:shadow-md transition-shadow cursor-pointer">
            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-600">
               <Bell size={20} />
            </div>
            <div>
               <h2 className="text-base font-bold text-gray-900">Notificações</h2>
               <p className="text-sm text-gray-500">Configure os alertas por e-mail para novos pedidos e clientes.</p>
            </div>
         </div>
      </div>
    </div>
  );
}
