'use client';

import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, Loader2, Plus, GripVertical, Trash2 } from 'lucide-react';
import { Button } from '@shopify/ui';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '../../../../utils/supabase/client';

export default function NewMenuPage() {
  const router = useRouter();
  const supabase = createClient();
  const [isSaving, setIsSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    items: [] as any[]
  });

  useEffect(() => {
    const generateSlug = (text: string) => {
      return text.toString().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, '-');
    };
    if (!formData.slug || formData.slug === generateSlug(formData.title.slice(0, -1))) {
       setFormData(prev => ({ ...prev, slug: generateSlug(prev.title) }));
    }
  }, [formData.title]);

  const handleAddItem = () => {
      setFormData(prev => ({
          ...prev,
          items: [...prev.items, { label: '', href: '', order: prev.items.length }]
      }));
  };

  const handleUpdateItem = (index: number, field: string, value: string) => {
      const newItems = [...formData.items];
      newItems[index] = { ...newItems[index], [field]: value };
      setFormData({ ...formData, items: newItems });
  };

  const handleRemoveItem = (index: number) => {
      const newItems = formData.items.filter((_, i) => i !== index);
      // Re-order
      newItems.forEach((item, i) => item.order = i);
      setFormData({ ...formData, items: newItems });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      // We first create the menu
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/admin/menus`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session?.access_token}` },
        body: JSON.stringify({ title: formData.title, slug: formData.slug }),
      });

      if (response.ok) {
        const newMenu = await response.json();
        // Then we patch it immediately to add the items
        if(formData.items.length > 0) {
            await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/admin/menus/${newMenu.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session?.access_token}` },
                body: JSON.stringify({ items: formData.items }),
            });
        }
        router.push('/admin/navigation');
        router.refresh();
      } else {
        const data = await response.json();
        alert(data.error || 'Erro ao criar menu');
      }
    } catch (error) {
      console.error(error);
      alert('Erro inesperado');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-8 max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/navigation" className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-xl font-bold text-gray-900 flex-1">Criar menu</h1>
        <div className="flex gap-3">
          <Link href="/admin/navigation">
            <Button type="button" variant="outline" className="bg-white">Descartar</Button>
          </Link>
          <Button type="submit" variant="primary" disabled={isSaving} className="flex items-center gap-2">
            {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            Salvar menu
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
        <h2 className="text-sm font-bold text-gray-900">Detalhes do menu</h2>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Título</label>
          <input
            type="text"
            required
            value={formData.title}
            onChange={e => setFormData({ ...formData, title: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
            placeholder="Ex: Menu Principal"
          />
        </div>
        <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Slug único (ex: main-menu)</label>
            <input
            type="text"
            required
            value={formData.slug}
            onChange={e => setFormData({ ...formData, slug: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-black font-mono bg-gray-50"
            />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
        <h2 className="text-sm font-bold text-gray-900">Itens de menu</h2>
        
        {formData.items.length === 0 ? (
            <div className="border border-dashed border-gray-300 rounded-lg p-8 text-center text-gray-500 text-sm">
                Este menu não possui links.
            </div>
        ) : (
            <div className="border border-gray-200 rounded-lg overflow-hidden divide-y divide-gray-100">
                {formData.items.map((item, index) => (
                    <div key={index} className="flex gap-4 p-4 bg-gray-50 items-start hover:bg-gray-100 transition-colors">
                        <div className="pt-2 text-gray-400 cursor-grab">
                            <GripVertical size={16} />
                        </div>
                        <div className="flex-1 grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1">Nome</label>
                                <input
                                    type="text"
                                    required
                                    value={item.label}
                                    placeholder="Ex: Camisetas"
                                    onChange={e => handleUpdateItem(index, 'label', e.target.value)}
                                    className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-black"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1">Link</label>
                                <input
                                    type="text"
                                    required
                                    value={item.href}
                                    placeholder="Ex: /collections/camisetas"
                                    onChange={e => handleUpdateItem(index, 'href', e.target.value)}
                                    className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-black"
                                />
                            </div>
                        </div>
                        <div className="pt-6">
                            <button 
                                type="button" 
                                onClick={() => handleRemoveItem(index)}
                                className="text-gray-400 hover:text-red-600 transition-colors"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        )}
        
        <Button type="button" onClick={handleAddItem} variant="outline" className="w-full border-dashed border-gray-300 text-gray-600 hover:text-black">
            Adicionar item de menu
        </Button>
      </div>

    </form>
  );
}
