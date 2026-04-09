'use client';

import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, Loader2, Image as ImageIcon, Trash2 } from 'lucide-react';
import { Button } from '@shopify/ui';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '../../../../utils/supabase/client';

export default function EditCollectionPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const supabase = createClient();
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [products, setProducts] = useState<any[]>([]);
  
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    description: '',
    imageUrl: '',
    productIds: [] as string[]
  });

  useEffect(() => {
    async function loadData() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const headers = { 'Authorization': `Bearer ${session?.access_token}` };
        
        // Load products
        const productsRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/admin/products`, { headers });
        if(productsRes.ok) setProducts(await productsRes.json());
        
        // Load collection
        const collectionRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/admin/collections/${params.id}`, { headers });
        if(collectionRes.ok) {
            const data = await collectionRes.json();
            setFormData({
                title: data.title || '',
                slug: data.slug || '',
                description: data.description || '',
                imageUrl: data.imageUrl || '',
                productIds: data.productIds || []
            });
        }
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [supabase, params.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/admin/collections/${params.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token}`
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        router.push('/admin/collections');
        router.refresh();
      } else {
        const data = await response.json();
        alert(data.error || 'Erro ao atualizar coleção');
      }
    } catch (error) {
      console.error(error);
      alert('Erro inesperado');
    } finally {
      setIsSaving(false);
    }
  };

  const handleProductToggle = (productId: string) => {
      setFormData(prev => {
          const isSelected = prev.productIds.includes(productId);
          if(isSelected) {
              return { ...prev, productIds: prev.productIds.filter(id => id !== productId)};
          } else {
              return { ...prev, productIds: [...prev.productIds, productId]};
          }
      });
  };

  const handleDelete = async () => {
    if(!confirm("Atenção: Tem certeza que deseja excluir esta coleção?")) return;
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/admin/collections/${params.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${session?.access_token}`
        }
      });
      if(response.ok) {
          router.push('/admin/collections');
          router.refresh();
      }
    } catch(error) {
      alert("Erro ao excluir coleção");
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
    <form onSubmit={handleSubmit} className="p-8 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/collections" className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-xl font-bold text-gray-900 flex-1">{formData.title}</h1>
        <div className="flex gap-3">
          <Button type="button" onClick={handleDelete} variant="outline" className="bg-red-50 text-red-600 border-red-200 hover:bg-red-100 px-3">
             <Trash2 size={16} />
          </Button>
          <Button type="submit" variant="primary" disabled={isSaving} className="flex items-center gap-2">
            {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            Salvar coleção
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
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
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
              <textarea
                rows={4}
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent resize-none"
              />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
            <h2 className="text-base font-bold text-gray-900">Produtos na coleção</h2>
            <div className="border border-gray-200 rounded-lg overflow-hidden divide-y divide-gray-100 max-h-[300px] overflow-y-auto">
                {products.length === 0 ? (
                    <div className="p-4 text-sm text-gray-500 text-center">Nenhum produto cadastrado.</div>
                ) : (
                    products.map(product => (
                        <label key={product.id} className="flex items-center gap-3 p-3 hover:bg-gray-50 cursor-pointer">
                            <input 
                                type="checkbox" 
                                checked={formData.productIds.includes(product.id)}
                                onChange={() => handleProductToggle(product.id)}
                                className="rounded text-black focus:ring-black"
                            />
                            <div className="flex-1 text-sm font-medium">{product.name}</div>
                            <div className="text-sm text-gray-500">R$ {parseFloat(product.price).toFixed(2)}</div>
                        </label>
                    ))
                )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
            <h2 className="text-sm font-bold text-gray-900">Mídia</h2>
            
            {formData.imageUrl ? (
               <div className="border border-gray-300 rounded-lg overflow-hidden relative group">
                  <img src={formData.imageUrl} alt={formData.title} className="w-full h-auto" />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                     <button type="button" onClick={() => setFormData({...formData, imageUrl: ''})} className="text-white text-xs font-bold px-3 py-1 bg-black/80 rounded">Remover Mídia</button>
                  </div>
               </div>
            ) : (
                <div className="border border-dashed border-gray-300 rounded-lg p-6 flex flex-col items-center justify-center text-center space-y-2">
                <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-gray-400">
                    <ImageIcon size={20} />
                </div>
                <div className="text-sm">
                    <span className="text-blue-600 font-medium cursor-pointer hover:underline">Adicionar imagem</span>
                </div>
                <p className="text-[10px] text-gray-500">Ou URL externa</p>
                </div>
            )}
            
            {!formData.imageUrl && (
                <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">URL da Imagem</label>
                <input
                    type="text"
                    value={formData.imageUrl}
                    onChange={e => setFormData({ ...formData, imageUrl: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                    placeholder="https://..."
                />
                </div>
            )}
          </div>
          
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
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
