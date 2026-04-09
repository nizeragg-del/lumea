'use client';

import React, { useState, useEffect } from 'react';
import { Renderer } from '@shopify/ui';
import { type PageContent } from '@shopify/editor-core';

export default function PreviewPage() {
  const [content, setContent] = useState<PageContent>({
    sections: []
  });
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    // Signal that preview is ready to receive messages
    window.parent.postMessage({ type: 'PREVIEW_READY' }, '*');

    const handleMessage = (event: MessageEvent) => {
      // Ignore messages from other sources if necessary, but for dev we can log all
      if (event.data?.type) {
        console.log('[Preview] Message received:', event.data.type, event.data.payload);
      }

      const { type, payload } = event.data;

      if (type === 'SYNC_CONTENT') {
        console.log('[Preview] Syncing content:', payload);
        setContent(payload);
      }

      if (type === 'SELECT_SECTION') {
        console.log('[Preview] Selecting section:', payload);
        setSelectedId(payload);
        
        if (payload) {
            setTimeout(() => {
                const element = document.querySelector(`[data-section-id="${payload}"]`);
                if (element) {
                    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                } else {
                    console.warn('[Preview] Could not find element for section:', payload);
                }
            }, 100);
        }
      }
    };

    window.addEventListener('message', handleMessage);
    // Extra safety: Tell parent we are ready again in case they missed the first one
    const interval = setInterval(() => {
        window.parent.postMessage({ type: 'PREVIEW_READY' }, '*');
    }, 1000);

    return () => {
        window.removeEventListener('message', handleMessage);
        clearInterval(interval);
    };
  }, []);

  const handleSectionClick = (id: string) => {
    window.parent.postMessage({ type: 'SECTION_CLICKED', payload: id }, '*');
  };

  return (
    <div className="min-h-screen bg-white">
      <Renderer 
        sections={content.sections} 
        selectedId={selectedId}
        onSelectSection={handleSectionClick}
      />
    </div>
  );
} 
