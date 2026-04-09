'use client';

import React from 'react';
import { useEditorStore } from '../../store/useEditorStore';
import { Settings, Type, Palette, Monitor } from 'lucide-react';

export const SettingsPanel: React.FC = () => {
  const { pageContent, selectedSectionId, updateSectionSettings } = useEditorStore();

  const selectedSection = pageContent.sections.find((s) => s.id === selectedSectionId);

  if (!selectedSection) {
    return (
      <div className="w-80 bg-white border-l border-gray-200 flex flex-col h-full items-center justify-center p-8 text-center">
        <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center text-gray-300 mb-4">
          <Monitor size={24} />
        </div>
        <p className="text-sm text-gray-400">Selecione uma seção para customizar as configurações.</p>
      </div>
    );
  }

  const handleChange = (key: string, value: string) => {
    updateSectionSettings(selectedSection.id, { [key]: value });
  };

  return (
    <div className="w-80 bg-white border-l border-gray-200 flex flex-col h-full shadow-sm z-10">
      <div className="p-4 border-b border-gray-100 flex items-center gap-2">
        <Settings size={18} className="text-gray-400" />
        <h2 className="font-semibold text-gray-800">Definições</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-8">
        {/* Basic Section Info */}
        <div>
           <div className="flex items-center gap-2 mb-4 text-xs font-bold text-gray-400 uppercase tracking-widest">
              <Type size={14} />
              Conteúdo
           </div>
           
           <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Título</label>
                <input 
                  type="text" 
                  value={selectedSection.settings.title || ''}
                  onChange={(e) => handleChange('title', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                />
              </div>
              
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Subtítulo</label>
                <textarea 
                  rows={3}
                  value={selectedSection.settings.subtitle || ''}
                  onChange={(e) => handleChange('subtitle', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Texto do Botão</label>
                <input 
                  type="text" 
                  value={selectedSection.settings.buttonText || ''}
                  onChange={(e) => handleChange('buttonText', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                />
              </div>
           </div>
        </div>

        {/* Visual Settings */}
        <div>
           <div className="flex items-center gap-2 mb-4 text-xs font-bold text-gray-400 uppercase tracking-widest">
              <Palette size={14} />
              Estilo
           </div>
           
           <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Cor de Fundo</label>
                <div className="flex gap-2">
                   <input 
                     type="color" 
                     value={selectedSection.settings.backgroundColor || '#ffffff'}
                     onChange={(e) => handleChange('backgroundColor', e.target.value)}
                     className="w-8 h-8 rounded-md cursor-pointer border-none"
                   />
                   <input 
                      type="text" 
                      value={selectedSection.settings.backgroundColor || ''}
                      onChange={(e) => handleChange('backgroundColor', e.target.value)}
                      className="flex-1 px-3 py-1.5 border border-gray-200 rounded-md text-xs font-mono"
                   />
                </div>
              </div>
           </div>
        </div>
      </div>

      <div className="p-4 border-t border-gray-100 bg-gray-50/50">
        <button className="w-full bg-blue-600 text-white rounded-lg py-2 text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm">
          Salvar Alterações
        </button>
      </div>
    </div>
  );
};
