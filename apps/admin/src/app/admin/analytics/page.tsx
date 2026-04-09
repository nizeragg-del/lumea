'use client';

import React from 'react';
import { BarChart2, Calendar } from 'lucide-react';
import { Button } from '@shopify/ui';

export default function AnalyticsPage() {
  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <header className="flex justify-between items-center">
        <h1 className="text-xl font-bold text-gray-900">Análises</h1>
        <div className="flex gap-3">
          <Button variant="outline" size="sm" className="bg-white flex items-center gap-2">
            <Calendar size={14} />
            Últimos 30 dias
          </Button>
        </div>
      </header>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-16 flex flex-col items-center text-center space-y-4">
        <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400">
          <BarChart2 size={32} />
        </div>
        <div className="space-y-1">
          <h2 className="text-lg font-bold">Relatórios e métricas em breve</h2>
          <p className="text-sm text-gray-500 max-w-sm mx-auto">
            Acompanhe o desempenho da sua loja, veja o número de vendas, sessões e páginas mais visitadas.
          </p>
        </div>
      </div>
    </div>
  );
}
