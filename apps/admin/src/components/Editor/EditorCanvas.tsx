'use client';

import React, { useEffect, useRef } from 'react';
import { useEditorStore } from '../../store/useEditorStore';

export const EditorCanvas: React.FC = () => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const { pageContent, selectedSectionId, selectSection } = useEditorStore();

  // 1. Sync state to Iframe
  useEffect(() => {
    if (iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.postMessage(
        { type: 'SYNC_CONTENT', payload: pageContent },
        '*'
      );
    }
  }, [pageContent]);

  // 2. Sync selection to Iframe
  useEffect(() => {
    if (iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.postMessage(
        { type: 'SELECT_SECTION', payload: selectedSectionId },
        '*'
      );
    }
  }, [selectedSectionId]);

  // 3. Listen for events from Iframe
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const { type, payload } = event.data;

      if (type === 'SECTION_CLICKED') {
        selectSection(payload);
      }
      
      if (type === 'PREVIEW_READY') {
          // Send initial content
          iframeRef.current?.contentWindow?.postMessage(
            { type: 'SYNC_CONTENT', payload: pageContent },
            '*'
          );
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [selectSection, pageContent]);

  return (
    <div className="flex-1 bg-gray-100 p-8 flex items-center justify-center overflow-hidden">
      <div className="w-full h-full max-w-5xl bg-white shadow-2xl rounded-xl overflow-hidden border border-gray-200">
        {/* Device Toggle Placeholder (Desktop/Mobile) */}
        <div className="h-10 border-b border-gray-100 flex items-center justify-center bg-gray-50 gap-4">
            <div className="w-3 h-3 rounded-full bg-red-400" />
            <div className="w-3 h-3 rounded-full bg-yellow-400" />
            <div className="w-3 h-3 rounded-full bg-green-400" />
        </div>
        
        <iframe
          ref={iframeRef}
          src={`${process.env.NEXT_PUBLIC_STOREFRONT_URL}/preview`} // Point to storefront preview route
          className="w-full h-[calc(100%-40px)] border-none"
          title="Editor Preview"
        />
      </div>
    </div>
  );
};