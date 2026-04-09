'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Upload, 
  Trash2, 
  Loader2,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { Button } from '@shopify/ui';
import { createClient } from '../../../../utils/supabase/client';

export default function NewProductPage() {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    images: [] as string[]
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setError(null);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('products')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('products')
        .getPublicUrl(filePath);

      setFormData(prev => ({
        ...prev,
        images: [...prev.images, publicUrl]
      }));
    } catch (err: any) {
      console.error('Upload error:', err);
      setError('Erro ao fazer upload da imagem. Certifique-se que o bucket "products" existe no Supabase.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/admin/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token}`
        },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description,
          price: parseFloat(formData.price) || 0,
          stock: parseInt(formData.stock) || 0,
          images: formData.images
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Falha ao criar produto');
      }

      router.push('/admin/products');
    } catch (err: any) {
      setError(err.message || 'Erro inesperado');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-8 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="flex items-center gap-4">
        <button 
          onClick={() => router.back()}
          className="p-1.5 hover:bg-white rounded-md border border-transparent hover:border-gray-200 transition-all text-gray-500 hover:text-black"
        >
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-xl font-bold text-gray-900">Adicionar produto</h1>
      </header>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center gap-3 animate-in shake duration-300">
           <AlertCircle size={18} />
           <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="md:col-span-2 space-y-6">
          {/* Title & Description */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-bold text-gray-700">Título</label>
              <input 
                type="text" 
                required
                placeholder="Ex: Camiseta Básica Algodão"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-black font-medium focus:ring-1 focus:ring-black outline-none transition-all placeholder:text-gray-400"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-bold text-gray-700">Descrição</label>
              <textarea 
                rows={6}
                placeholder="Descreva seu produto..."
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-black font-medium focus:ring-1 focus:ring-black outline-none transition-all resize-none placeholder:text-gray-400"
              />
            </div>
          </div>

          {/* Media */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4">
            <h2 className="text-sm font-bold text-gray-900">Mídia</h2>
            
            {formData.images.length > 0 && (
              <div className="grid grid-cols-4 gap-4 pb-4">
                {formData.images.map((url, i) => (
                  <div key={i} className="relative aspect-square rounded-lg border border-gray-200 overflow-hidden group">
                    <img src={url} alt="" className="w-full h-full object-cover" />
                    <button 
                      type="button"
                      onClick={() => setFormData(p => ({ ...p, images: p.images.filter((_, idx) => idx !== i) }))}
                      className="absolute top-1 right-1 p-1 bg-white/80 hover:bg-red-500 hover:text-white rounded-md opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <label className="border-2 border-dashed border-gray-300 rounded-xl p-8 flex flex-col items-center justify-center text-center space-y-3 hover:border-blue-400 hover:bg-blue-50/30 transition-all cursor-pointer group relative">
               <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} disabled={isUploading} />
               <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 group-hover:bg-blue-100 group-hover:text-blue-600 transition-colors">
                  {isUploading ? <Loader2 size={20} className="animate-spin" /> : <Upload size={20} />}
               </div>
               <div className="space-y-1">
                  <p className="text-xs font-bold text-blue-600">
                    {isUploading ? 'Enviando...' : 'Fazer upload de novo'}
                  </p>
                  <p className="text-[10px] text-gray-500 uppercase tracking-wider">ou arraste para cá</p>
               </div>
            </label>
          </div>

          {/* Pricing */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4">
            <h2 className="text-sm font-bold text-black border-b border-gray-100 pb-2">Preços</h2>
            <div className="grid grid-cols-2 gap-4">
               <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Preço</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">R$</span>
                    <input 
                      type="number" 
                      step="0.01"
                      required
                      placeholder="0,00"
                      value={formData.price}
                      onChange={(e) => setFormData({...formData, price: e.target.value})}
                      className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm text-black font-medium focus:ring-1 focus:ring-black outline-none"
                    />
                  </div>
               </div>
               <div className="space-y-1.5 opacity-50">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Preço Comparativo</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">R$</span>
                    <input 
                      type="number" 
                      disabled
                      placeholder="0,00"
                      className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm focus:ring-1 focus:ring-black outline-none"
                    />
                  </div>
               </div>
            </div>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
           <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4">
              <h2 className="text-sm font-bold text-gray-900">Status</h2>
              <div className="flex items-center gap-2 p-2 bg-green-50 text-green-700 rounded-lg border border-green-100">
                 <CheckCircle2 size={16} />
                 <span className="text-xs font-bold uppercase tracking-wide">Ativo</span>
              </div>
           </div>

           <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4">
              <h2 className="text-sm font-bold text-gray-900">Organização</h2>
              <div className="space-y-4">
                 <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Categoria</label>
                    <select className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-black font-medium bg-gray-50 outline-none cursor-pointer">
                       <option>Vestuário</option>
                       <option>Eletrônicos</option>
                       <option>Casa & Decoração</option>
                    </select>
                 </div>
                 <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Estoque Disponível</label>
                    <input 
                      type="number"
                      placeholder="0"
                      value={formData.stock}
                      onChange={(e) => setFormData({...formData, stock: e.target.value})}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-black font-medium focus:ring-1 focus:ring-black outline-none"
                    />
                 </div>
              </div>
           </div>
        </div>
      </form>

      {/* Footer / Actions */}
      <footer className="flex justify-end gap-3 pt-6 border-t border-gray-200 mt-6">
        <Button variant="outline" size="sm" onClick={() => router.back()} disabled={isSaving || isUploading}>
          Descartar
        </Button>
        <Button 
          variant="primary" 
          size="sm" 
          onClick={handleSubmit}
          disabled={isSaving || isUploading}
          className="min-w-[150px] flex items-center justify-center gap-2 px-8"
        >
          {isSaving ? <Loader2 size={14} className="animate-spin" /> : 'Salvar produto'}
        </Button>
      </footer>
    </div>
  );
}
