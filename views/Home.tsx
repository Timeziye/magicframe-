import React from 'react';
import { Template } from '../types';
import { Plus, Trash2, Edit2, Smartphone } from 'lucide-react';
import { Button } from '../components/ui/Button';

interface HomeProps {
  templates: Template[];
  onCreateNew: () => void;
  onSelectTemplate: (t: Template) => void;
  onDeleteTemplate: (id: string) => void;
  onEditTemplate: (t: Template) => void;
}

const Home: React.FC<HomeProps> = ({ 
  templates, 
  onCreateNew, 
  onSelectTemplate,
  onDeleteTemplate,
  onEditTemplate
}) => {
  return (
    <div className="h-full flex flex-col p-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800">我的模版</h1>
        <Button onClick={onCreateNew} size="sm">
          <Plus className="w-4 h-4 mr-1" /> 新建
        </Button>
      </div>

      {templates.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8 text-center border-2 border-dashed border-slate-200 rounded-xl">
          <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
            <Smartphone className="w-8 h-8 text-slate-300" />
          </div>
          <p className="mb-4 text-sm">暂无模版。创建一个新的设备带壳模版吧！</p>
          <Button onClick={onCreateNew}>创建模版</Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 overflow-y-auto pb-20 no-scrollbar">
          {templates.map((template) => (
            <div 
              key={template.id} 
              className="group relative bg-white border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col"
            >
              {/* Preview Area */}
              <div 
                className="aspect-[4/5] bg-slate-100 relative cursor-pointer overflow-hidden"
                onClick={() => onSelectTemplate(template)}
              >
                <img 
                  src={template.frameImageSrc} 
                  alt={template.name}
                  className="w-full h-full object-contain p-4"
                />
              </div>

              {/* Footer */}
              <div className="p-3 border-t bg-white">
                <h3 className="font-semibold text-slate-800 truncate text-sm mb-2">{template.name}</h3>
                <div className="flex gap-2">
                  <button 
                    onClick={(e) => { e.stopPropagation(); onEditTemplate(template); }}
                    className="flex-1 py-1.5 flex items-center justify-center text-xs font-medium text-slate-600 bg-slate-50 hover:bg-slate-100 rounded"
                  >
                    <Edit2 size={12} className="mr-1" /> 编辑
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); onDeleteTemplate(template.id); }}
                    className="flex-1 py-1.5 flex items-center justify-center text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded"
                  >
                    <Trash2 size={12} className="mr-1" /> 删除
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Home;