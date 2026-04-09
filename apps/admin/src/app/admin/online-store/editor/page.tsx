'use client';

import React, { useEffect } from 'react';
import { EditorSidebar } from '../../../../components/Editor/EditorSidebar';
import { EditorCanvas } from '../../../../components/Editor/EditorCanvas';
import { SettingsPanel } from '../../../../components/Editor/SettingsPanel';
import { Save, ChevronLeft, ExternalLink, Share2, Loader2, Check } from 'lucide-react';
import { Button } from '@shopify/ui';
import { useEditorStore } from '../../../../store/useEditorStore';

export default function EditorPage() {
  const { loadPage, savePage, isSaving, isLoading } = useEditorStore();

  useEffect(() => {
    loadPage();
  }, [loadPage]);

  if (isLoading) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-white">
        <Loader2 className="animate-spin text-blue-500 mb-4" size={40} />
        <p className="text-sm font-medium text-gray-500">Carregando seu editor...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-white text-gray-900">
      {/* Editor Header */}
      <header className="h-14 border-b border-gray-200 flex items-center justify-between px-4 z-20 bg-white">
        <div className="flex items-center gap-4">
          <button className="p-2 hover:bg-gray-100 rounded-md transition-colors text-gray-500">
            <ChevronLeft size={20} />
          </button>
          <div className="h-6 w-px bg-gray-200" />
          <div>
            <h1 className="text-sm font-semibold">Página Inicial</h1>
            <p className="text-[10px] text-gray-400 uppercase tracking-tighter">Editando Tema Principal</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center -space-x-1 mr-4">
            <div className="w-7 h-7 rounded-full border-2 border-white bg-blue-500 flex items-center justify-center text-[10px] text-white font-bold">JD</div>
            <div className="w-7 h-7 rounded-full border-2 border-white bg-green-500 flex items-center justify-center text-[10px] text-white font-bold">AL</div>
          </div>
          
          <button className="flex items-center gap-2 text-xs font-medium text-gray-500 hover:text-gray-800 px-3 py-1.5 transition-colors">
            <Share2 size={14} />
            Compartilhar
          </button>
          
          <a href={`${process.env.NEXT_PUBLIC_STOREFRONT_URL}`} target="_blank" rel="noopener noreferrer">
            <Button variant="outline" size="sm" className="flex items-center gap-2">
              <ExternalLink size={14} />
              Ver Loja
            </Button>
          </a>
          
          <Button 
            variant="primary" 
            size="sm" 
            onClick={savePage}
            disabled={isSaving}
            className="flex items-center gap-2 px-6 min-w-[120px]"
          >
            {isSaving ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                Salvando...
              </>
            ) : (
              <>
                <Save size={14} />
                Salvar
              </>
            )}
          </Button>
        </div>
      </header>

      {/* Editor Workspace */}
      <main className="flex flex-1 overflow-hidden">
        {/* Left Sidebar: Layers/Sections */}
        <EditorSidebar />

        {/* Central Canvas: Iframe Preview */}
        <EditorCanvas />

        {/* Right Sidebar: Settings */}
        <SettingsPanel />
      </main>
      
      {/* Footer / Status Bar */}
      <footer className="h-8 border-t border-gray-200 bg-gray-50 flex items-center justify-between px-4 text-[10px] text-gray-400">
        <div className="flex items-center gap-4">
           {isSaving ? (
             <span className="flex items-center gap-1 text-blue-500">
               <Loader2 size={10} className="animate-spin" />
               Salvando no Supabase...
             </span>
           ) : (
             <span className="flex items-center gap-1 text-green-600">
               <Check size={10} />
               Sincronizado
             </span>
           )}
           <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-green-500" />
              API Gateway Conetado
           </span>
        </div>
        <div className="flex items-center gap-4">
           <span>Versão 1.0.0-alpha (Supabase Edition)</span>
        </div>
      </footer>
    </div>
  );
}
