import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Plus, Settings, GripVertical, Trash2 } from 'lucide-react';
import { type Section } from '@shopify/editor-core';
import { createClient } from '../../utils/supabase/client';

function MenuSelector({ value, onChange }: { value: string, onChange: (val: string) => void }) {
  const [menus, setMenus] = useState<any[]>([]);
  const supabase = createClient();

  useEffect(() => {
    async function fetchMenus() {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/admin/menus`, {
        headers: { 'Authorization': `Bearer ${session?.access_token}` }
      });
      if (res.ok) {
        setMenus(await res.json());
      }
    }
    fetchMenus();
  }, []);

  return (
    <label className="block">
      <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Menu de Navegação</span>
      <select 
        value={value} 
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full p-2.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-black outline-none transition-all"
      >
        <option value="">Selecione um menu</option>
        {menus.map(m => (
          <option key={m.id} value={m.id}>{m.title}</option>
        ))}
      </select>
    </label>
  );
}

import { useEditorStore } from '../../store/useEditorStore';

export function EditorSidebar({ onOpenAddModal }: { onOpenAddModal?: () => void } = {}) {
  const { 
    pageContent, 
    selectedSectionId: activeSectionId, 
    selectSection, 
    updateSectionSettings, 
    removeSection, 
  } = useEditorStore();

  const sections = pageContent.sections;

  const updateSection = (id: string, settings: any) => {
    updateSectionSettings(id, settings);
  };

  const activeSection = sections.find(s => s.id === activeSectionId);

  if (activeSection) {
    return (
      <aside className="w-72 bg-white border-r border-gray-200 flex flex-col z-30 shadow-sm">
        <header className="p-4 border-b border-gray-100 flex items-center gap-3 bg-gray-50/50">
           <button 
             onClick={() => selectSection(null)}
             className="p-1.5 hover:bg-white border border-transparent hover:border-gray-200 rounded-md text-gray-400 hover:text-black transition-all"
           >
             <ChevronLeft size={16} />
           </button>
           <h2 className="text-xs font-black uppercase tracking-widest text-gray-800">{activeSection.type}</h2>
        </header>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
           <div className="space-y-4">
              <label className="block">
                 <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Título Interno</span>
                 <input 
                   type="text"
                   className="mt-1 w-full p-2.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-black focus:border-black outline-none transition-all"
                   placeholder="Ex: Banner de Ofertas"
                   value={activeSection.settings.title || ''}
                   onChange={(e) => updateSection(activeSection.id, { ...activeSection.settings, title: e.target.value })}
                 />
              </label>

              {activeSection.type === 'header' && (
                <div className="space-y-5 pt-4 border-t border-gray-50">
                  {/* Logo */}
                  <label className="block">
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Logotipo (Texto)</span>
                    <input 
                      type="text"
                      className="mt-1 w-full p-2.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-black outline-none transition-all"
                      placeholder="Nome da Loja"
                      value={activeSection.settings.logoText || ''}
                      onChange={(e) => updateSection(activeSection.id, { ...activeSection.settings, logoText: e.target.value })}
                    />
                  </label>

                  {/* Announcement */}
                  <label className="block">
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Barra de Anúncio</span>
                    <input 
                      type="text"
                      className="mt-1 w-full p-2.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-black outline-none transition-all"
                      placeholder="Ex: Frete grátis para todo o Brasil!"
                      value={activeSection.settings.announcement || ''}
                      onChange={(e) => updateSection(activeSection.id, { ...activeSection.settings, announcement: e.target.value })}
                    />
                  </label>

                  {/* Settings dynamic Menu loading */}
                  <MenuSelector 
                    value={activeSection.settings.menuId || ''} 
                    onChange={(menuId) => updateSection(activeSection.id, { ...activeSection.settings, menuId })}
                  />

                  {/* Icon Toggles */}
                  <div className="space-y-3 pt-2 border-t border-gray-100">
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block">Ícones do Header</span>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input 
                        type="checkbox"
                        className="w-4 h-4 rounded border-gray-300 accent-black"
                        checked={activeSection.settings.showSearch !== false}
                        onChange={(e) => updateSection(activeSection.id, { ...activeSection.settings, showSearch: e.target.checked })}
                      />
                      <span className="text-xs text-gray-600">🔍 Busca</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input 
                        type="checkbox"
                        className="w-4 h-4 rounded border-gray-300 accent-black"
                        checked={activeSection.settings.showAccount !== false}
                        onChange={(e) => updateSection(activeSection.id, { ...activeSection.settings, showAccount: e.target.checked })}
                      />
                      <span className="text-xs text-gray-600">👤 Conta do Cliente</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input 
                        type="checkbox"
                        className="w-4 h-4 rounded border-gray-300 accent-black"
                        checked={activeSection.settings.showCart !== false}
                        onChange={(e) => updateSection(activeSection.id, { ...activeSection.settings, showCart: e.target.checked })}
                      />
                      <span className="text-xs text-gray-600">🛒 Carrinho</span>
                    </label>
                  </div>
                </div>
              )}

              {activeSection.type === 'hero' && (
                <div className="space-y-4 pt-4 border-t border-gray-50">
                   <label className="block">
                      <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Subtítulo</span>
                      <textarea 
                        className="mt-1 w-full p-2.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-black outline-none"
                        rows={3}
                        value={activeSection.settings.subtitle || ''}
                        onChange={(e) => updateSection(activeSection.id, { ...activeSection.settings, subtitle: e.target.value })}
                      />
                   </label>
                   <label className="block">
                      <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Texto do Botão</span>
                      <input 
                        type="text"
                        className="mt-1 w-full p-2.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-black outline-none"
                        value={activeSection.settings.buttonText || ''}
                        onChange={(e) => updateSection(activeSection.id, { ...activeSection.settings, buttonText: e.target.value })}
                      />
                   </label>
                   <div className="grid grid-cols-2 gap-4">
                      <label className="block">
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Fundo</span>
                        <input 
                          type="color"
                          className="mt-1 w-full h-10 p-1 border border-gray-200 rounded-lg outline-none"
                          value={activeSection.settings.backgroundColor || '#000000'}
                          onChange={(e) => updateSection(activeSection.id, { ...activeSection.settings, backgroundColor: e.target.value })}
                        />
                      </label>
                      <label className="block">
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Texto</span>
                        <input 
                          type="color"
                          className="mt-1 w-full h-10 p-1 border border-gray-200 rounded-lg outline-none"
                          value={activeSection.settings.textColor || '#ffffff'}
                          onChange={(e) => updateSection(activeSection.id, { ...activeSection.settings, textColor: e.target.value })}
                        />
                      </label>
                   </div>
                </div>
              )}

              {activeSection.type === 'featured-collection' && (
                <div className="space-y-4 pt-4 border-t border-gray-50">
                   <label className="block">
                      <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Título da Seção</span>
                      <input 
                        type="text"
                        className="mt-1 w-full p-2.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-black outline-none"
                        value={activeSection.settings.title || ''}
                        onChange={(e) => updateSection(activeSection.id, { ...activeSection.settings, title: e.target.value })}
                      />
                   </label>
                   <div className="grid grid-cols-2 gap-4">
                      <label className="block">
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Limite</span>
                        <input 
                          type="number"
                          min="1"
                          max="12"
                          className="mt-1 w-full p-2.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-black outline-none"
                          value={activeSection.settings.limit || 4}
                          onChange={(e) => updateSection(activeSection.id, { ...activeSection.settings, limit: parseInt(e.target.value) })}
                        />
                      </label>
                      <label className="block">
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Colunas</span>
                        <select 
                          className="mt-1 w-full p-2.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-black outline-none"
                          value={activeSection.settings.columns || 4}
                          onChange={(e) => updateSection(activeSection.id, { ...activeSection.settings, columns: parseInt(e.target.value) })}
                        >
                          <option value={2}>2</option>
                          <option value={3}>3</option>
                          <option value={4}>4</option>
                        </select>
                      </label>
                   </div>
                </div>
              )}
           </div>
        </div>

        <footer className="p-4 border-t border-gray-100 bg-gray-50/30">
           <button 
             onClick={() => removeSection(activeSection.id)}
             className="w-full flex items-center justify-center gap-2 py-2.5 text-[10px] font-black uppercase tracking-widest text-red-500 hover:bg-red-50 rounded-lg transition-all border border-transparent hover:border-red-100"
           >
             <Trash2 size={14} /> Excluir Seção
           </button>
        </footer>
      </aside>
    );
  }

  return (
    <aside className="w-72 bg-white border-r border-gray-200 flex flex-col z-30 shadow-sm">
      <div className="p-4 border-b border-gray-100 bg-gray-50/50">
        <h2 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Template Padrão</h2>
      </div>
      
      <div className="flex-1 overflow-y-auto p-2 py-4 space-y-1">
         {sections.map((section) => (
           <div 
             key={section.id} 
             onClick={() => selectSection(section.id)}
             className="flex items-center justify-between p-2.5 rounded-xl hover:bg-gray-50 cursor-pointer group transition-all border border-transparent hover:border-gray-100"
           >
             <div className="flex items-center gap-3">
                <GripVertical size={14} className="text-gray-300 transition-colors group-hover:text-black cursor-grab" />
                <div className="w-9 h-9 bg-white border border-gray-100 shadow-sm rounded-lg flex items-center justify-center font-black text-[10px] text-gray-400 group-hover:text-black transition-all">
                   {section.type.charAt(0).toUpperCase()}
                </div>
                <span className="text-xs font-bold text-gray-700 capitalize">{section.type}</span>
             </div>
             <ChevronRight size={14} className="text-gray-300 group-hover:translate-x-0.5 transition-transform" />
           </div>
         ))}
      </div>

      <div className="p-4 border-t border-gray-100">
        <button 
            onClick={onOpenAddModal}
            className="w-full py-3 border-2 border-dashed border-gray-200 rounded-xl flex items-center justify-center gap-2 text-xs font-black uppercase tracking-widest text-gray-400 hover:border-black hover:text-black hover:bg-gray-50 transition-all"
        >
           <Plus size={16} /> Adicionar Seção
        </button>
      </div>
    </aside>
  );
}
