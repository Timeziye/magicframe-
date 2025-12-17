import React, { useState, useEffect } from 'react';
import { Template, AppView } from './types';
import Home from './views/Home';
import Editor from './views/Editor';
import Generator from './views/Generator';
import { Layers } from 'lucide-react';

const STORAGE_KEY = 'frameflow_templates_v1';

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [templates, setTemplates] = useState<Template[]>([]);
  const [activeTemplate, setActiveTemplate] = useState<Template | null>(null);

  // Load templates on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setTemplates(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Failed to load templates", e);
    }
  }, []);

  // Save templates whenever they change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(templates));
    } catch (e) {
      console.error("Failed to save templates (likely quota exceeded)", e);
      // In a real app, we would handle quota errors (e.g. compress images or use IndexedDB)
      alert("存储空间不足：无法在本地保存模版。请尝试删除旧模版。");
    }
  }, [templates]);

  const handleCreateNew = () => {
    setActiveTemplate(null);
    setView('editor');
  };

  const handleSaveTemplate = (template: Template) => {
    setTemplates(prev => {
      const existing = prev.findIndex(t => t.id === template.id);
      if (existing >= 0) {
        const newTemplates = [...prev];
        newTemplates[existing] = template;
        return newTemplates;
      }
      return [...prev, template];
    });
    setView('home');
  };

  const handleSelectTemplate = (template: Template) => {
    setActiveTemplate(template);
    setView('generator');
  };

  const handleDeleteTemplate = (id: string) => {
    if(confirm("确定要删除此模版吗？")) {
      setTemplates(prev => prev.filter(t => t.id !== id));
    }
  }

  const handleEditTemplate = (template: Template) => {
      setActiveTemplate(template);
      setView('editor');
  }

  return (
    <div className="h-full w-full max-w-md mx-auto bg-white shadow-xl overflow-hidden flex flex-col relative">
      {/* Header - Simple Nav */}
      <header className="h-14 border-b flex items-center justify-between px-4 bg-white z-10 shrink-0">
        <div className="flex items-center gap-2 font-bold text-indigo-600 cursor-pointer" onClick={() => setView('home')}>
          <Layers className="w-6 h-6" />
          <span>FrameFlow</span>
        </div>
        {view !== 'home' && (
          <button 
            onClick={() => setView('home')}
            className="text-sm font-medium text-slate-500 hover:text-slate-800"
          >
            取消
          </button>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden relative">
        {view === 'home' && (
          <Home 
            templates={templates} 
            onCreateNew={handleCreateNew} 
            onSelectTemplate={handleSelectTemplate}
            onDeleteTemplate={handleDeleteTemplate}
            onEditTemplate={handleEditTemplate}
          />
        )}
        {view === 'editor' && (
          <Editor 
            initialTemplate={activeTemplate} 
            onSave={handleSaveTemplate} 
          />
        )}
        {view === 'generator' && activeTemplate && (
          <Generator 
            template={activeTemplate} 
            onBack={() => setView('home')} 
          />
        )}
      </main>
    </div>
  );
}