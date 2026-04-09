'use client';

import React from 'react';
import { Tag, Plus, Search, Filter } from 'lucide-react';
import { Button } from '@shopify/ui';

export default function DiscountsPage() {
  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <header className="flex justify-between items-center">
        <h1 className="text-xl font-bold text-gray-900">Descontos</h1>
        <Button variant="primary" size="sm" className="flex items-center gap-2">
          <Plus size={16} />
          Criar desconto
        </Button>
      </header>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-16 flex flex-col items-center text-center space-y-4">
        <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400">
          <Tag size={32} />
        </div>
        <div className="space-y-1">
          <h2 className="text-lg font-bold">Crie códigos de desconto e promoções automáticas</h2>
          <p className="text-sm text-gray-500 max-w-sm mx-auto">
            Ofereça descontos baseados em porcentagem, valor fixo, compre X ganhe Y, ou frete grátis para incentivar compras.
          </p>
        </div>
        <Button variant="primary" size="sm">Criar desconto</Button>
      </div>
    </div>
  );
}
