'use client';

import React from 'react';
import { type Section } from '@shopify/editor-core';

// section components
const Hero = ({ settings }: { settings: any }) => (
  <section 
    className="py-20 px-10 text-center text-white" 
    style={{ backgroundColor: settings.backgroundColor || '#000' }}
  >
    <div className="max-w-4xl mx-auto">
      <h1 className="text-5xl font-bold mb-6">{settings.title}</h1>
      <p className="text-xl opacity-90 mb-8">{settings.subtitle}</p>
      {settings.buttonText && (
        <button className="bg-white text-black px-8 py-3 rounded-full font-semibold hover:bg-gray-100 transition-colors">
          {settings.buttonText}
        </button>
      )}
    </div>
  </section>
);

const SectionRenderer = ({ section }: { section: Section }) => {
  switch (section.type) {
    case 'hero':
      return <Hero settings={section.settings} />;
    default:
      return (
        <div className="p-10 border-2 border-dashed border-gray-200 text-center text-gray-400">
          Componente desconhecido: {section.type}
        </div>
      );
  }
};

export default function DynamicPage({ sections }: { sections: Section[] }) {
  if (!sections || sections.length === 0) {
    return (
      <div className="h-screen flex items-center justify-center">
        <p className="text-gray-400">Sua página está vazia. Adicione seções no editor.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full">
      {sections.map((section) => (
        <SectionRenderer key={section.id} section={section} />
      ))}
    </div>
  );
}
