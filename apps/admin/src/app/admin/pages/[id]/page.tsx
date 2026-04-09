'use client';

import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, Loader2, FileText, ExternalLink, Trash2 } from 'lucide-react';
import { Button } from '@shopify/ui';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '../../../../utils/supabase/client';

export default function EditPage() {
  const router = useRouter();
  const { id } = useParams();
  const supabase = createClient();
  
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    isHome: false,
  });

  useEffect(() => {
    async function fetchPage() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/admin/pages/${id}`, {
          headers: {
            'Authorization': `Bearer ${session?.access_token}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          setFormData({
            title: data.title,
            slug: data.slug,
            isHome: data.isHome,
          });
        }
      } catch (error) {
        console.error('Error fetching page:', error);
      } finally {
        setIsLoading(false);
      }
    }

    if (id) {
      fetchPage();
    }
  }, [id, supabase]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/admin/pages/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token}`
        },
        body: JSON.stringify({
          title: formData.title,
          slug: formData.slug
        }),
      });

      if (response.ok) {
        router.refresh();
        alert('Página atualizada com sucesso!');
      } else {
        const data = await response.json();
        alert(data.error || 'Erro ao atualizar página');
      }
    } catch (error) {
      console.error(error);
      alert('Erro inesperado');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Tem certeza que deseja excluir esta página? Esta ação não pode ser desfeita.')) {
      return;
    }
    
    setIsDeleting(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/admin/pages/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${session?.access_token}`
        }
      });

      if (response.ok) {
        router.push('/admin/pages');
        router.refresh();
      } else {
        const data = await response.json();
        alert(data.error || 'Erro ao excluir página');
        setIsDeleting(false);
      }
    } catch (error) {
      console.error(error);
      alert('Erro inesperado');
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="animate-spin text-gray-400" size={32} />
      </div>
    );
  }

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/admin/pages" className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors">
            <ArrowLeft size={20} />
          </Link>
          <h1 className="text-xl font-bold text-gray-900 flex-1">{formData.title}</h1>
          <div className="flex gap-3">
            <Button type="button" variant="outline" className="bg-white" onClick={() => router.push('/admin/pages')}>Voltar</Button>
            <Button type="submit" variant="primary" disabled={isSaving} className="flex items-center gap-2">
              {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              Salvar alterações
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2 space-y-6">
            
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
               <div className="p-6 border-b border-gray-100 space-y-4">
                  <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center">
                          <FileText size={20} />
                      </div>
                      <div>
                          <h2 className="text-base font-bold text-gray-900">Detalhes da Página</h2>
                          <p className="text-xs text-gray-500">Defina o nome da página e as configurações básicas.</p>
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
                    />
                  </div>
               </div>

               <div className="bg-gray-50 p-6 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-gray-900">Conteúdo</h3>
                    <p className="text-xs text-gray-500">Personalize a página usando o editor visual ou inclua blocos de conteúdo.</p>
                  </div>
                  <Link href={`/admin/editor?pageId=${id}`}>
                    <Button type="button" variant="outline" className="bg-white flex items-center gap-2 text-sm">
                      <ExternalLink size={14} />
                      Abrir Editor Visual
                    </Button>
                  </Link>
               </div>
            </div>

            {!formData.isHome && (
              <div className="bg-white rounded-xl shadow-sm border border-red-200 p-6 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-red-900">Excluir Página</h3>
                  <p className="text-xs text-red-700">Esta ação não pode ser desfeita. A página será apagada permanentemente.</p>
                </div>
                <button 
                  type="button"
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="px-4 py-2 bg-red-50 text-red-600 border border-red-200 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors flex items-center gap-2"
                >
                  {isDeleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                  Excluir
                </button>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
              <h2 className="text-sm font-bold text-gray-900">SEO</h2>
              
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">URL (Slug)</label>
                <input
                  type="text"
                  required
                  disabled={formData.isHome}
                  value={formData.slug}
                  onChange={e => setFormData({ ...formData, slug: e.target.value })}
                  className={`w-full border rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent font-mono ${
                    formData.isHome ? 'bg-gray-100 border-transparent text-gray-500' : 'border-gray-300'
                  }`}
                />
                {formData.isHome && (
                  <p className="mt-1 text-[10px] text-gray-500">A página inicial não pode ter seu slug alterado.</p>
                )}
                <p className="mt-2 text-xs text-gray-500">
                  O URL será: <br />
                  <span className="text-gray-900">suaja.com/</span><span className="text-blue-600">{formData.slug}</span>
                </p>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
               <h2 className="text-sm font-bold text-gray-900">Status</h2>
               <div className="flex items-center gap-2">
                 <div className="w-2 h-2 rounded-full bg-green-500"></div>
                 <span className="text-sm text-gray-700">Página Visível</span>
               </div>
               <p className="text-xs text-gray-500">
                 No momento todas as páginas publicadas ficam visíveis na loja.
               </p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
