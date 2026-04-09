'use client';

import React from 'react';
import { Palette, Eye, Edit3, MoreHorizontal, Image as ImageIcon, Sparkles, Layout } from 'lucide-react';
import { Button } from '@shopify/ui';
import Link from 'next/link';

const popularThemes = [
  {
    id: 'horizon', 
    name: 'Horizon', 
    image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=800', 
    description: 'Design minimalista focado em fotografia de alto impacto.'
  },
  {
    id: 'tinker', 
    name: 'Tinker', 
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=800', 
    description: 'Perfeito para lojas com grandes inventários e menus complexos.'
  },
  {
    id: 'savor', 
    name: 'Savor', 
    image: 'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?auto=format&fit=crop&q=80&w=800', 
    description: 'Estilo elegante para marcas de luxo e bem-estar.'
  }
];

export default function ThemesPage() {
  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      <header className="flex items-center gap-3">
        <div className="w-10 h-10 bg-black text-white rounded-lg flex items-center justify-center">
           <Layout size={20} />
        </div>
        <div>
            <h1 className="text-xl font-bold text-gray-900">Temas</h1>
            <p className="text-sm text-gray-500">Gerencie o visual e a experiência da sua loja virtual.</p>
        </div>
      </header>

      {/* Current Theme Card */}
      <section className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
            <div className="flex items-center gap-4">
                <div className="text-sm font-bold text-black">Horizon</div>
                <span className="px-2 py-0.5 bg-gray-200 text-gray-600 rounded text-[10px] font-bold uppercase tracking-wider">Tema atual</span>
            </div>
            <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" className="bg-white">
                    <Eye size={14} className="mr-2" /> Visualizar
                </Button>
                <Link href="/admin/editor/default">
                    <Button variant="primary" size="sm" className="bg-black text-white hover:bg-gray-800">
                        Personalizar
                    </Button>
                </Link>
                <button className="p-2 hover:bg-gray-200 rounded-lg transition-colors">
                    <MoreHorizontal size={18} />
                </button>
            </div>
        </div>
        <div className="p-8 flex gap-8 flex-col lg:flex-row">
            <div className="flex-1 bg-gray-100 rounded-lg aspect-video relative overflow-hidden group">
                <img 
                   src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=1200" 
                   className="w-full h-full object-cover grayscale-[20%] group-hover:grayscale-0 transition-all duration-700"
                   alt="Horizon Theme Preview"
                />
                <div className="absolute inset-0 bg-black/5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="bg-white px-4 py-2 rounded-lg shadow-xl font-bold text-sm">Ver demo</div>
                </div>
            </div>
            <div className="w-full lg:w-64 space-y-4">
                <div className="space-y-1">
                    <h3 className="text-sm font-bold text-black">Status do Tema</h3>
                    <p className="text-xs text-gray-500">Adicionado: Hoje, 14:43</p>
                    <p className="text-xs text-gray-500 text-black font-bold uppercase tracking-wider mt-2">Versão 1.0.0</p>
                </div>
                <div className="pt-4 space-y-2">
                    <p className="text-xs text-gray-600 leading-relaxed">
                        Seu tema está otimizado para dispositivos móveis e conversão.
                    </p>
                </div>
            </div>
        </div>
      </section>

      {/* popular free themes */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-blue-600 font-bold">
            <Sparkles size={16} />
            <h2 className="text-sm uppercase tracking-widest">Temas gratuitos populares</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {popularThemes.map((theme) => (
                <div key={theme.id} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-all group">
                    <div className="aspect-[4/3] bg-gray-100 relative overflow-hidden">
                        <img src={theme.image} alt={theme.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    </div>
                    <div className="p-4 space-y-2">
                        <div className="flex items-center justify-between">
                            <h4 className="font-bold text-black">{theme.name}</h4>
                            <Button variant="outline" size="sm" className="text-[10px] h-7">Adicionar</Button>
                        </div>
                        <p className="text-xs text-gray-500 line-clamp-2">{theme.description}</p>
                    </div>
                </div>
            ))}
        </div>
      </section>
    </div>
  );
}
