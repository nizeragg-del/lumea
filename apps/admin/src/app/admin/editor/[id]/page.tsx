'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ChevronLeft, 
  Monitor, 
  Smartphone, 
  Loader2,
  Check
} from 'lucide-react';
import { type PageContent } from '@shopify/editor-core';
import { Button } from '@shopify/ui';
import { EditorSidebar } from '../../../../components/Editor/EditorSidebar';
import { AddSectionModal } from '../../../../components/Editor/AddSectionModal';
import { createClient } from '../../../../utils/supabase/client';

const supabase = createClient();

async function getAuthToken(): Promise<string | null> {
  const { data: { session } } = await supabase.auth.getSession();
  return session?.access_token || null;
}

export default function EditorPage() {
  const params = useParams();
  const router = useRouter();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [viewMode, setViewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [isReady, setIsReady] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const [pageData, setPageData] = useState<{ title: string }>({ title: '' });
  const [content, setContent] = useState<PageContent>({ sections: [] });

  // Load initial data
  useEffect(() => {
    async function loadPage() {
      try {
        const token = await getAuthToken();
        if (!token) {
          console.error('[Editor] No auth token found, redirecting to login');
          router.push('/login');
          return;
        }

        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/admin/pages/${params.id}`, {
           headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          console.error('[Editor] API Error:', response.status, errorData);
          throw new Error(errorData.error || 'Falha ao carregar página');
        }
        const data = await response.json();
        
        setPageData({ title: data.title });
        setContent(data.content || {
          sections: [
            { id: '1', type: 'header', settings: { logoText: data.title }, blocks: [] },
            { id: '2', type: 'footer', settings: {}, blocks: [] },
          ]
        });
      } catch (error) {
        console.error(error);
        alert('Erro ao carregar a página para edição.');
      } finally {
        setLoading(false);
      }
    }
    loadPage();
  }, [params.id, router]);

  // Sync content with iframe
  useEffect(() => {
    if (isReady && iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.postMessage({
        type: 'SYNC_CONTENT',
        payload: content
      }, '*');
    }
  }, [content, isReady]);

  // Sync selected section
  useEffect(() => {
    if (isReady && iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.postMessage({
        type: 'SELECT_SECTION',
        payload: activeSectionId
      }, '*');
    }
  }, [activeSectionId, isReady]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const { type, payload } = event.data;
      if (type === 'PREVIEW_READY') setIsReady(true);
      if (type === 'SECTION_CLICKED') setActiveSectionId(payload);
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const handleUpdateSection = (id: string, settings: any) => {
    setContent(prev => ({
      ...prev,
      sections: prev.sections.map(s => s.id === id ? { ...s, settings } : s)
    }));
  };

  const handleRemoveSection = (id: string) => {
    setContent(prev => ({
      ...prev,
      sections: prev.sections.filter(s => s.id !== id)
    }));
    setActiveSectionId(null);
  };

  const handleAddSection = (type: string) => {
    let defaultSettings = { title: `Nova Seção ${type}` };

    if (type === 'hero') {
      defaultSettings = {
        title: 'Título de Impacto',
        subtitle: 'Subtítulo atraente para sua loja.',
        buttonText: 'Comprar Agora',
        backgroundColor: '#000000',
        textColor: '#ffffff'
      } as any;
    } else if (type === 'featured-collection') {
      defaultSettings = {
        title: 'Produtos em Destaque',
        limit: 4,
        columns: 4
      } as any;
    }

     const newSection = {
        id: Math.random().toString(36).substr(2, 9),
        type,
        settings: defaultSettings,
        blocks: []
     };

     setContent(prev => {
        const newSections = [...prev.sections];
        const footerIndex = newSections.findIndex(s => s.type === 'footer');
        if (footerIndex !== -1) {
            newSections.splice(footerIndex, 0, newSection);
        } else {
            newSections.push(newSection);
        }
        return { ...prev, sections: newSections };
     });
     setActiveSectionId(newSection.id);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const token = await getAuthToken();
      if (!token) {
        alert('Sessão expirada. Faça login novamente.');
        router.push('/login');
        return;
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/admin/pages/${params.id}`, {
        method: 'PATCH',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title: pageData.title,
          content: content
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Falha ao salvar');
      }
      
      // Brief success feedback
      console.log('✅ Saved successfully');
      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 2500);
    } catch (error: any) {
      console.error('[Editor] Save error:', error);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-gray-50">
        <Loader2 className="animate-spin text-gray-400" size={40} />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-[#f1f1f1] overflow-hidden font-sans">
      <header className="h-12 bg-white border-b border-gray-200 flex items-center justify-between px-4 z-40">
        <div className="flex items-center gap-4">
          <button onClick={() => router.back()} className="p-1.5 hover:bg-gray-100 rounded-md text-gray-400"><ChevronLeft size={20} /></button>
          <h1 className="text-sm font-black tracking-tight uppercase">Editor de Seções</h1>
          <div className="h-4 w-px bg-gray-200"></div>
          <span className="text-xs text-gray-500 font-medium">{pageData.title}</span>
        </div>

        <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg">
           <button onClick={() => setViewMode('desktop')} className={`p-1.5 rounded-md transition-all ${viewMode === 'desktop' ? 'bg-white shadow-sm text-black' : 'text-gray-400'}`}><Monitor size={16} /></button>
           <button onClick={() => setViewMode('mobile')} className={`p-1.5 rounded-md transition-all ${viewMode === 'mobile' ? 'bg-white shadow-sm text-black' : 'text-gray-400'}`}><Smartphone size={16} /></button>
        </div>

        <Button 
          onClick={handleSave} 
          disabled={saving}
          className={`h-8 px-6 text-[10px] font-black uppercase flex items-center gap-2 transition-all ${
            saveStatus === 'success' ? 'bg-green-600 text-white hover:bg-green-700' :
            saveStatus === 'error' ? 'bg-red-600 text-white hover:bg-red-700' :
            'bg-black text-white hover:bg-gray-800'
          }`}
        >
           {saving ? <Loader2 size={12} className="animate-spin" /> : 
            saveStatus === 'success' ? <><Check size={12} /> Salvo!</> :
            saveStatus === 'error' ? 'Erro!' :
            'Publicar'}
        </Button>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <EditorSidebar onOpenAddModal={() => setIsModalOpen(true)} />

        <main className="flex-1 relative flex items-center justify-center p-4 lg:p-8 transition-all">
           <div className={`bg-white shadow-[0_24px_48px_-12px_rgba(0,0,0,0.18)] transition-all duration-700 h-full rounded-xl overflow-hidden ${viewMode === 'mobile' ? 'w-[375px]' : 'w-full'}`}>
              <iframe ref={iframeRef} src={`${process.env.NEXT_PUBLIC_STOREFRONT_URL}/preview`} className="w-full h-full border-none" title="Store Preview" />
           </div>
        </main>
      </div>

      <AddSectionModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onAdd={handleAddSection} 
      />
    </div>
  );
}