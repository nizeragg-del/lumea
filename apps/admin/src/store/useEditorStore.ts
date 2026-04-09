import { create } from 'zustand';
import { type PageContent, type Section } from '@shopify/editor-core';
import { createClient } from '../utils/supabase/client';

interface EditorState {
  pageId: string | null;
  pageContent: PageContent;
  selectedSectionId: string | null;
  isSaving: boolean;
  isLoading: boolean;
  
  // Actions
  loadPage: () => Promise<void>;
  savePage: () => Promise<void>;
  setPageContent: (content: PageContent) => void;
  selectSection: (id: string | null) => void;
  updateSectionSettings: (sectionId: string, settings: Record<string, any>) => void;
  addSection: (section: Section) => void;
  removeSection: (sectionId: string) => void;
}

const API_BASE = `${process.env.NEXT_PUBLIC_API_URL}/v1/admin`;
const supabase = createClient();

export const useEditorStore = create<EditorState>((set, get) => ({
  pageId: null,
  pageContent: {
    sections: [],
  },
  selectedSectionId: null,
  isSaving: false,
  isLoading: false,

  loadPage: async () => {
    set({ isLoading: true });
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      const response = await fetch(`${API_BASE}/pages`, {
        headers: {
          'Authorization': `Bearer ${session?.access_token}`
        }
      });
      
      if (!response.ok) throw new Error('Falha ao carregar página');
      const data = await response.json();
      set({ 
        pageId: data.id, 
        pageContent: data.content,
        isLoading: false 
      });
    } catch (error) {
      console.error('Load error:', error);
      set({ isLoading: false });
    }
  },

  savePage: async () => {
    const { pageId, pageContent, isSaving } = get();
    if (!pageId || isSaving) return;

    set({ isSaving: true });
    try {
      const { data: { session } } = await supabase.auth.getSession();

      const response = await fetch(`${API_BASE}/pages/${pageId}`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token}`
        },
        body: JSON.stringify({ content: pageContent }),
      });
      
      if (!response.ok) throw new Error('Falha ao salvar');
      
      await new Promise(resolve => setTimeout(resolve, 800));
      set({ isSaving: false });
    } catch (error) {
      console.error('Save error:', error);
      set({ isSaving: false });
    }
  },

  setPageContent: (pageContent) => set({ pageContent }),
  
  selectSection: (selectedSectionId) => set({ selectedSectionId }),

  updateSectionSettings: (sectionId, settings) => 
    set((state) => ({
      pageContent: {
        ...state.pageContent,
        sections: state.pageContent.sections.map((s) => 
          s.id === sectionId ? { ...s, settings: { ...s.settings, ...settings } } : s
        ),
      },
    })),

  addSection: (section) => 
    set((state) => ({
      pageContent: {
        ...state.pageContent,
        sections: [...state.pageContent.sections, section],
      },
    })),

  removeSection: (sectionId) =>
    set((state) => ({
      pageContent: {
        ...state.pageContent,
        sections: state.pageContent.sections.filter((s) => s.id !== sectionId),
      },
      selectedSectionId: state.selectedSectionId === sectionId ? null : state.selectedSectionId,
    })),
}));
