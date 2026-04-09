import React from 'react';
import { type Section } from '@shopify/editor-core';
import { Hero } from './sections/Hero';
import { Header } from './sections/Header';
import { Footer } from './sections/Footer';
import { FeaturedCollection } from './sections/FeaturedCollection';

// Component Map - Registering visual sections here
const SECTION_COMPONENTS: Record<string, React.FC<any>> = {
  header: Header,
  hero: Hero,
  'featured-collection': FeaturedCollection,
  footer: Footer,
};

interface RendererProps {
  sections: Section[];
  onSelectSection?: (id: string) => void;
  selectedId?: string | null;
}

export const Renderer: React.FC<RendererProps> = ({ 
  sections, 
  onSelectSection, 
  selectedId 
}) => {
  return (
    <div className="flex flex-col min-h-screen bg-white">
      {sections.map((section) => {
        const SectionComponent = SECTION_COMPONENTS[section.type];
        
        if (!SectionComponent) {
          return (
            <div key={section.id} className="p-10 border-2 border-dashed border-gray-200 text-center text-gray-400 m-4 rounded-lg">
              Tipo de seção desconhecida: {section.type}
            </div>
          );
        }

        const isSelected = selectedId === section.id;

        return (
          <div 
            key={section.id} 
            data-section-id={section.id}
            onClick={(e) => {
                e.stopPropagation();
                onSelectSection?.(section.id);
            }}
            className={`relative group transition-all ${
              isSelected ? 'ring-2 ring-blue-500 ring-inset z-10' : 'hover:ring-1 hover:ring-blue-300 hover:ring-inset'
            }`}
          >
            {/* Selection Badge for Editor mode */}
            {isSelected && (
              <div className="absolute top-0 right-0 bg-blue-500 text-white text-[10px] font-bold px-3 py-1 rounded-bl-md z-20 pointer-events-none uppercase tracking-wider">
                {section.type}
              </div>
            )}
            
            <SectionComponent settings={section.settings || {}} />
          </div>
        );
      })}
    </div>
  );
};
