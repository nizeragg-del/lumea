import React from 'react';
import { X, Layout, Type, Image as ImageIcon, ShoppingBag, List } from 'lucide-react';

interface AddSectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (type: string) => void;
}

const AVAILABLE_SECTIONS = [
  { type: 'hero', name: 'Banner Principal', icon: ImageIcon, description: 'Um banner grande com imagem e botões.' },
  { type: 'featured-collection', name: 'Coleção em Destaque', icon: ShoppingBag, description: 'Exiba uma grade de produtos de uma categoria.' },
  { type: 'header', name: 'Cabeçalho', icon: Layout, description: 'Barra de navegação e logotipo.' },
  { type: 'footer', name: 'Rodapé', icon: List, description: 'Links institucionail e copyright.' },
];

export function AddSectionModal({ isOpen, onClose, onAdd }: AddSectionModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        <header className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-sm font-bold text-gray-900 uppercase tracking-widest">Adicionar Seção</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg text-gray-400">
             <X size={20} />
          </button>
        </header>

        <div className="p-4 flex-1 overflow-y-auto max-h-[400px] space-y-2">
          {AVAILABLE_SECTIONS.map((section) => (
            <button
              key={section.type}
              onClick={() => {
                onAdd(section.type);
                onClose();
              }}
              className="w-full flex items-start gap-4 p-4 rounded-xl border border-gray-100 hover:border-black hover:bg-gray-50 transition-all group text-left"
            >
              <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-gray-500 group-hover:bg-black group-hover:text-white transition-all">
                 <section.icon size={20} />
              </div>
              <div>
                 <p className="text-sm font-bold text-gray-900">{section.name}</p>
                 <p className="text-xs text-gray-500">{section.description}</p>
              </div>
            </button>
          ))}
        </div>

        <footer className="p-4 bg-gray-50 text-center">
           <p className="text-[10px] text-gray-400 font-medium tracking-tight">
             Selecione uma seção para adicioná-la ao final da sua página.
           </p>
        </footer>
      </div>
    </div>
  );
}
