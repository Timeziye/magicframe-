import React, { useState, useEffect } from 'react';
import { Template } from '../types';
import { Download, ArrowLeft, Image as ImageIcon, Loader2 } from 'lucide-react';
import { Button } from '../components/ui/Button';

interface GeneratorProps {
  template: Template;
  onBack: () => void;
}

const Generator: React.FC<GeneratorProps> = ({ template, onBack }) => {
  const [screenshotSrc, setScreenshotSrc] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleScreenshotUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        if (evt.target?.result) {
          setScreenshotSrc(evt.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  useEffect(() => {
    if (screenshotSrc && template) {
      generateComposition();
    }
  }, [screenshotSrc, template]);

  const generateComposition = async () => {
    setIsProcessing(true);
    
    try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d', { alpha: true });
        if (!ctx) return;

        const [frameImg, screenImg] = await Promise.all([
            new Promise<HTMLImageElement>((resolve) => {
                const img = new Image();
                img.crossOrigin = "anonymous";
                img.onload = () => resolve(img);
                img.src = template.frameImageSrc;
            }),
            new Promise<HTMLImageElement>((resolve) => {
                const img = new Image();
                img.onload = () => resolve(img);
                img.src = screenshotSrc!;
            })
        ]);

        const canvasW = frameImg.naturalWidth;
        const canvasH = frameImg.naturalHeight;
        canvas.width = canvasW;
        canvas.height = canvasH;

        const scaleX = canvasW / (template.originalWidth || canvasW);
        const scaleY = canvasH / (template.originalHeight || canvasH);

        const mappedX = template.config.x * scaleX;
        const mappedY = template.config.y * scaleY;
        const mappedW = template.config.width * scaleX;
        const mappedH = template.config.height * scaleY;
        const mappedRadius = template.config.borderRadius * ((scaleX + scaleY) / 2);

        ctx.clearRect(0, 0, canvasW, canvasH);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        // 绘制截图
        ctx.save();
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
            ctx.roundRect(mappedX, mappedY, mappedW, mappedH, mappedRadius);
        } else {
            ctx.rect(mappedX, mappedY, mappedW, mappedH);
        }
        ctx.clip();

        const screenW = screenImg.naturalWidth;
        const screenH = screenImg.naturalHeight;
        const targetIsPortrait = mappedH > mappedW;
        const screenIsPortrait = screenH > screenW;
        const shouldRotate = targetIsPortrait !== screenIsPortrait;

        if (shouldRotate) {
            const centerX = mappedX + mappedW / 2;
            const centerY = mappedY + mappedH / 2;
            ctx.translate(centerX, centerY);
            ctx.rotate(Math.PI / 2);
            ctx.drawImage(screenImg, 0, 0, screenW, screenH, -mappedH / 2, -mappedW / 2, mappedH, mappedW);
        } else {
            ctx.drawImage(screenImg, 0, 0, screenW, screenH, mappedX, mappedY, mappedW, mappedH);
        }
        ctx.restore();

        // 覆盖机壳
        ctx.drawImage(frameImg, 0, 0, canvasW, canvasH);
        setGeneratedImage(canvas.toDataURL('image/png', 1.0));
    } catch (err) {
        console.error("生成失败:", err);
    } finally {
        setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (generatedImage) {
      const link = document.createElement('a');
      link.download = `FrameFlow_${template.name}_Final.png`;
      link.href = generatedImage;
      link.click();
    }
  };

  return (
    <div className="h-full flex flex-col bg-slate-50">
      <div className="p-4 bg-white border-b flex justify-between items-center shadow-sm shrink-0">
        <div className="flex items-center gap-2">
            <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-full text-slate-600">
                <ArrowLeft size={20} />
            </button>
            <h2 className="font-bold text-slate-800 truncate max-w-[150px]">{template.name}</h2>
        </div>
        <Button onClick={handleDownload} disabled={!generatedImage || isProcessing} size="sm">
          <Download size={16} className="mr-2" /> 导出
        </Button>
      </div>

      {/* 
         关键修复：使用 overflow-y-auto 允许在内容过多时滚动，
         并移除固定 h-full，改用 min-h-full 让内部可以撑开。
      */}
      <div className="flex-1 overflow-y-auto no-scrollbar">
        <div className="min-h-full w-full flex flex-col items-center justify-center p-6 pb-20">
          {!generatedImage && !isProcessing ? (
            <div className="w-full max-w-sm">
               <label className="w-full aspect-[3/4] flex flex-col items-center justify-center border-2 border-dashed border-indigo-200 rounded-3xl bg-white hover:bg-indigo-50/50 cursor-pointer transition-all shadow-sm">
                  <ImageIcon className="w-10 h-10 text-indigo-400 mb-4" />
                  <h3 className="text-lg font-bold text-slate-800 mb-1">点此上传截图</h3>
                  <input type="file" accept="image/*" className="hidden" onChange={handleScreenshotUpload} />
               </label>
            </div>
          ) : (
            <div className="w-full flex flex-col items-center gap-8">
               <div className="relative shadow-2xl rounded-2xl overflow-hidden bg-white max-w-full ring-1 ring-black/5">
                  {isProcessing && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/95 backdrop-blur-md z-20">
                          <Loader2 className="animate-spin text-indigo-600 w-8 h-8 mb-2" />
                          <span className="text-xs font-bold text-indigo-900">正在生成...</span>
                      </div>
                  )}
                  {generatedImage && (
                      <img 
                          src={generatedImage} 
                          alt="Result" 
                          className="max-w-full max-h-[65vh] block object-contain"
                      />
                  )}
               </div>
               
               {generatedImage && !isProcessing && (
                  <div className="flex flex-col items-center gap-4">
                      <label className="flex items-center gap-2 px-10 py-3.5 bg-indigo-600 text-white hover:bg-indigo-700 rounded-full cursor-pointer font-bold text-sm shadow-xl active:scale-95 transition-all">
                          <ImageIcon size={16} />
                          更换截图
                          <input type="file" accept="image/*" className="hidden" onChange={handleScreenshotUpload} />
                      </label>
                      <div className="flex items-center gap-2 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                          像素级坐标对齐已生效
                      </div>
                  </div>
               )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Generator;