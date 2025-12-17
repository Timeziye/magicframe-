import React, { useState, useRef, useEffect } from 'react';
import { Template, TemplateConfig } from '../types';
import { Upload, Check, Move, Maximize, Square } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { SliderControl } from '../components/ui/SliderControl';

interface EditorProps {
  initialTemplate: Template | null;
  onSave: (template: Template) => void;
}

type Tab = 'position' | 'size' | 'radius';

const Editor: React.FC<EditorProps> = ({ initialTemplate, onSave }) => {
  const [name, setName] = useState(initialTemplate?.name || '新设备模版');
  const [imageSrc, setImageSrc] = useState<string | null>(initialTemplate?.frameImageSrc || null);
  const [originalSize, setOriginalSize] = useState({ 
    width: initialTemplate?.originalWidth || 0, 
    height: initialTemplate?.originalHeight || 0 
  });
  
  const [config, setConfig] = useState<TemplateConfig>(initialTemplate?.config || {
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    borderRadius: 0
  });

  const [activeTab, setActiveTab] = useState<Tab>('position');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (imageSrc && !initialTemplate) {
      const img = new Image();
      img.onload = () => {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        setOriginalSize({ width: w, height: h });
        setConfig({
          x: Math.round(w * 0.1),
          y: Math.round(h * 0.1),
          width: Math.round(w * 0.8),
          height: Math.round(h * 0.8),
          borderRadius: Math.round(Math.min(w, h) * 0.05)
        });
      };
      img.src = imageSrc;
    }
  }, [imageSrc]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        if (evt.target?.result) {
          setImageSrc(evt.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if (!imageSrc || originalSize.width === 0) return;
    
    const newTemplate: Template = {
      id: initialTemplate?.id || Date.now().toString(),
      name,
      frameImageSrc: imageSrc,
      config,
      originalWidth: originalSize.width,
      originalHeight: originalSize.height
    };
    onSave(newTemplate);
  };

  const updateConfig = (key: keyof TemplateConfig, value: number) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="h-full flex flex-col bg-slate-100">
      {/* Top Bar */}
      <div className="p-4 bg-white border-b flex gap-3 shadow-sm z-10 shrink-0">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="设备型号 (如 iPhone 15)"
          className="flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
        />
        <Button onClick={handleSave} disabled={!imageSrc}>
          <Check size={16} className="mr-1" /> 保存
        </Button>
      </div>

      {/* Main Preview Area */}
      <div className="flex-1 relative flex items-center justify-center p-4 overflow-hidden">
        {!imageSrc ? (
          <div className="text-center w-full max-w-xs">
             <label className="cursor-pointer flex flex-col items-center gap-3 p-12 border-2 border-dashed border-indigo-200 rounded-3xl bg-white hover:bg-indigo-50 transition-all shadow-sm">
              <Upload className="w-10 h-10 text-indigo-400" />
              <span className="text-indigo-600 font-bold text-sm">上传透明机壳 PNG</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
            </label>
          </div>
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div 
              ref={containerRef} 
              className="relative shadow-2xl transition-all duration-300 ring-1 ring-black/5" 
              style={{ 
                aspectRatio: `${originalSize.width} / ${originalSize.height}`,
                maxWidth: '100%',
                maxHeight: '100%',
                backgroundImage: 'linear-gradient(45deg, #f8fafc 25%, transparent 25%), linear-gradient(-45deg, #f8fafc 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #f8fafc 75%), linear-gradient(-45deg, transparent 75%, #f8fafc 75%)',
                backgroundSize: '20px 20px',
                backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
                backgroundColor: 'white'
              }}
            >
              {/* 机壳底图 */}
              <img 
                src={imageSrc} 
                alt="Frame" 
                className="w-full h-full block pointer-events-none select-none relative z-10" 
              />
              
              {/* 绿色色块 (覆盖层) */}
              <div 
                className="absolute bg-green-500/50 border-2 border-green-400 z-20 flex items-center justify-center"
                style={{
                  left: `${(config.x / originalSize.width) * 100}%`,
                  top: `${(config.y / originalSize.height) * 100}%`,
                  width: `${(config.width / originalSize.width) * 100}%`,
                  height: `${(config.height / originalSize.height) * 100}%`,
                  borderRadius: `${(config.borderRadius / config.width) * 100}% / ${(config.borderRadius / config.height) * 100}%`,
                }}
              >
                <div className="w-full h-full relative overflow-hidden pointer-events-none">
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-px h-full bg-green-600/30" />
                        <div className="h-px w-full bg-green-600/30 absolute" />
                    </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Control Panel */}
      {imageSrc && (
        <div className="bg-white border-t rounded-t-[32px] shadow-[0_-10px_40px_rgba(0,0,0,0.05)] z-20 flex flex-col shrink-0">
          <div className="flex border-b px-2">
            {[
              { id: 'position', icon: Move, label: '位置' },
              { id: 'size', icon: Maximize, label: '尺寸' },
              { id: 'radius', icon: Square, label: '圆角' }
            ].map(tab => (
              <button 
                key={tab.id}
                onClick={() => setActiveTab(tab.id as Tab)}
                className={`flex-1 py-4 text-[10px] font-bold uppercase tracking-wider flex flex-col items-center gap-1 transition-all relative ${activeTab === tab.id ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-500'}`}
              >
                <tab.icon size={16} strokeWidth={2.5} />
                {tab.label}
                {activeTab === tab.id && <div className="absolute bottom-0 w-8 h-1 bg-indigo-600 rounded-t-full" />}
              </button>
            ))}
          </div>

          <div className="p-6 bg-slate-50/50 min-h-[180px] flex flex-col justify-center gap-1">
            {activeTab === 'position' && (
              <>
                <SliderControl 
                  label="水平偏移 (X)" 
                  value={config.x} 
                  min={-originalSize.width} 
                  max={originalSize.width} 
                  onChange={(v) => updateConfig('x', v)} 
                />
                <SliderControl 
                  label="垂直偏移 (Y)" 
                  value={config.y} 
                  min={-originalSize.height} 
                  max={originalSize.height} 
                  onChange={(v) => updateConfig('y', v)} 
                />
              </>
            )}
            {activeTab === 'size' && (
              <>
                <SliderControl 
                  label="宽度" 
                  value={config.width} 
                  min={1} 
                  max={originalSize.width * 2} 
                  onChange={(v) => updateConfig('width', v)} 
                />
                <SliderControl 
                  label="高度" 
                  value={config.height} 
                  min={1} 
                  max={originalSize.height * 2} 
                  onChange={(v) => updateConfig('height', v)} 
                />
              </>
            )}
            {activeTab === 'radius' && (
              <SliderControl 
                label="圆角半径" 
                value={config.borderRadius} 
                min={0} 
                max={Math.max(config.width, config.height)} 
                onChange={(v) => updateConfig('borderRadius', v)} 
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Editor;