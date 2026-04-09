'use client';

import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, Loader2, Plus, GripVertical, Trash2 } from 'lucide-react';
import { Button } from '@shopify/ui';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '../../../../utils/supabase/client';

export default function EditMenuPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const supabase = createClient();
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    items: [] as any[]
  });

  useEffect(() => {
    async function fetchMenu() {
        try {
            const { data: { session } } = await supabase.auth.getSession();
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/admin/menus/${params.id}`, {
                headers: { 'Authorization': `Bearer ${session?.access_token}` }
            });
            if(response.ok) {
                const data = await response.json();
                setFormData({
                    title: data.title || '',
                    slug: data.slug || '',
                    items: data.items || []
                });
            }
        } catch(error) {
            console.error('Error fetching menu:', error);
        } finally {
            setIsLoading(false);
        }
    }
    fetchMenu();
  }, [supabase, params.id]);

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

  const handleDelete = async () => {
    if(!confirm("Atenção: Tem certeza que deseja excluir este menu?")) return;
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/admin/menus/${params.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${session?.access_token}`
        }
      });
      if(response.ok) {
          router.push('/admin/navigation');
          router.refresh();
      }
    } catch(error) {
      alert("Erro ao excluir menu");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/admin/menus/${params.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session?.access_token}` },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        router.push('/admin/navigation');
        router.refresh();
      } else {
        const data = await response.json();
        alert(data.error || 'Erro ao atualizar menu');
      }
    } catch (error) {
      console.error(error);
      alert('Erro inesperado');
    } finally {
      setIsSaving(false);
    }
  };

  if(isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="animate-spin text-gray-400" size={32} />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="p-8 max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/navigation" className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-xl font-bold text-gray-900 flex-1">{formData.title}</h1>
        <div className="flex gap-3">
          <Button type="button" onClick={handleDelete} variant="outline" className="bg-red-50 text-red-600 border-red-200 hover:bg-red-100 px-3">
            <Trash2 size={16} />
          </Button>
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
