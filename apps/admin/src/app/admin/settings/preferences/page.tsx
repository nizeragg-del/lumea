'use client';

import React from 'react';
import { Button } from '@shopify/ui';
import { Globe, Lock } from 'lucide-react';

export default function PreferencesPage() {
  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <header className="flex justify-between items-center bg-white">
        <div>
           <h1 className="text-xl font-bold text-gray-900">Preferências</h1>
           <p className="text-sm text-gray-500">Configurações globais da sua loja virtual.</p>
        </div>
        <Button variant="primary">Salvar</Button>
      </header>

      <div className="space-y-6">
         <section className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4">
            <div className="flex items-center gap-2 mb-2">
               <Globe size={18} className="text-gray-500" />
               <h2 className="text-lg font-bold text-gray-900">Título e Meta description</h2>
            </div>
            
            <div className="space-y-4">
               <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Título da página inicial</label>
                  <input type="text" className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="Minha Loja Incrível" />
                  <p className="text-xs text-gray-500 mt-1">Isso será exibido nos motores de busca.</p>
               </div>
               <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Meta description da página inicial</label>
                  <textarea rows={3} className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="Compre os melhores produtos em nossa loja."></textarea>
               </div>
            </div>
         </section>

         <section className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4">
            <div className="flex items-center gap-2 mb-2">
               <Lock size={18} className="text-gray-500" />
               <h2 className="text-lg font-bold text-gray-900">Proteção por senha</h2>
            </div>
            
            <div className="space-y-4">
               <div className="flex items-center gap-2">
                  <input type="checkbox" id="password_protection" className="rounded border-gray-300" />
                  <label htmlFor="password_protection" className="text-sm text-gray-900">Restringir acesso aos visitantes (Loja Oculta)</label>
               </div>
               <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Senha de acesso</label>
                  <input type="password" disabled className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                  <p className="text-xs text-gray-500 mt-1">Os visitantes precisam dessa senha para entrar.</p>
               </div>
            </div>
         </section>
      </div>
    </div>
  );
}
