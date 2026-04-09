'use client';

import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, Loader2, FileText } from 'lucide-react';
import { Button } from '@shopify/ui';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '../../../../utils/supabase/client';

export default function NewPage() {
  const router = useRouter();
  const supabase = createClient();
  const [isSaving, setIsSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
  });

  useEffect(() => {
    // Generate slug from title
    const generateSlug = (text: string) => {
      return text
        .toString()
        .normalize('NFD') // split an accented letter in the base letter and the accent
        .replace(/[\u0300-\u036f]/g, '') // remove all previously split accents
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9 ]/g, '') // remove all chars not letters, numbers and spaces (to be replaced)
        .replace(/\s+/g, '-');
    };
    
    // Only auto-generate slug if it hasn't been manually edited or is matching the title
    if (!formData.slug || formData.slug === generateSlug(formData.title.slice(0, -1))) {
       setFormData(prev => ({ ...prev, slug: generateSlug(prev.title) }));
    }
  }, [formData.title]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/admin/pages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token}`
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const data = await response.json();
        // Redirect to edit page instead of list, so they can open the visual editor
        router.push(`/admin/pages/${data.id}`);
        router.refresh();
      } else {
        const data = await response.json();
        alert(data.error || 'Erro ao criar página');
      }
    } catch (error) {
      console.error(error);
      alert('Erro inesperado');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-8 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/pages" className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-xl font-bold text-gray-900 flex-1">Criar página institucional</h1>
        <div className="flex gap-3">
          <Link href="/admin/pages">
            <Button type="button" variant="outline" className="bg-white">Descartar</Button>
          </Link>
          <Button type="submit" variant="primary" disabled={isSaving} className="flex items-center gap-2">
            {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            Salvar
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
            <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center">
                    <FileText size={20} />
                </div>
                <div>
                    <h2 className="text-base font-bold text-gray-900">Detalhes da Página</h2>
                    <p className="text-xs text-gray-500">Defina o nome da página e onde ela aparecerá.</p>
                </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Título</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                placeholder="Ex: Sobre Nós, Política de Privacidade"
              />
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
             <h2 className="text-sm font-bold text-gray-900">SEO</h2>
             <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">URL (Slug)</label>
              <input
                type="text"
                required
                value={formData.slug}
                onChange={e => setFormData({ ...formData, slug: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent font-mono"
              />
              <p className="mt-2 text-xs text-gray-500">
                O URL será: <br />
                <span className="text-gray-900">suaja.com/</span><span className="text-blue-600">{formData.slug}</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
