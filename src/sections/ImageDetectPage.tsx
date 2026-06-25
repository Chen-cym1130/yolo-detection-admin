// ===================== 图像目标检测页 =====================
import { useState, useRef, useCallback } from 'react';
import { Upload, RefreshCw, Download, ZoomIn, Info } from 'lucide-react';
import { generateMockBoxes } from '@/hooks/useMockData';
import type { DetectionBox } from '@/types';

function drawBoxes(canvas: HTMLCanvasElement, img: HTMLImageElement, boxes: DetectionBox[]) {
  const ctx = canvas.getContext('2d')!;
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  ctx.drawImage(img, 0, 0);
  const W = img.naturalWidth;
  const H = img.naturalHeight;
  boxes.forEach(box => {
    const x = box.x * W;
    const y = box.y * H;
    const w = box.width * W;
    const h = box.height * H;
    // 边界框
    ctx.strokeStyle = box.color;
    ctx.lineWidth = Math.max(2, W / 300);
    ctx.strokeRect(x, y, w, h);
    // 标签背景
    const label = `${box.class} ${(box.confidence * 100).toFixed(0)}%`;
    const fontSize = Math.max(12, W / 50);
    ctx.font = `${fontSize}px sans-serif`;
    const tw = ctx.measureText(label).width;
    ctx.fillStyle = box.color;
    ctx.fillRect(x, y - fontSize - 6, tw + 10, fontSize + 8);
    // 标签文字
    ctx.fillStyle = '#fff';
    ctx.fillText(label, x + 5, y - 5);
  });
}

export default function ImageDetectPage() {
  const [imgSrc, setImgSrc] = useState<string | null>(null);
  const [boxes, setBoxes] = useState<DetectionBox[]>([]);
  const [detecting, setDetecting] = useState(false);
  const [detected, setDetected] = useState(false);
  const [fileName, setFileName] = useState('');
  const [confidence, setConfidence] = useState(0.5);
  const [maxBoxes, setMaxBoxes] = useState(10);
  const [inferTime, setInferTime] = useState(0);
  const imgRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = e => {
      setImgSrc(e.target?.result as string);
      setDetected(false);
      setBoxes([]);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  const handleDetect = async () => {
    if (!imgRef.current || !canvasRef.current || !imgSrc) return;
    setDetecting(true);
    await new Promise(r => setTimeout(r, 1200));
    const generatedBoxes = generateMockBoxes(3 + Math.floor(Math.random() * 5));
    const filtered = generatedBoxes.filter(b => b.confidence >= confidence).slice(0, maxBoxes);
    const t = 100 + Math.floor(Math.random() * 200);
    setInferTime(t);
    setBoxes(filtered);
    drawBoxes(canvasRef.current, imgRef.current, filtered);
    setDetected(true);
    setDetecting(false);
  };

  const handleDownload = () => {
    if (!canvasRef.current) return;
    const a = document.createElement('a');
    a.href = canvasRef.current.toDataURL('image/png');
    a.download = `detected_${fileName || 'result'}.png`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">图像目标检测</h1>
        <p className="text-slate-400 text-sm mt-1">基于 YOLOv3 + COCO 数据集，支持 80 类目标识别</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 参数设置 */}
        <div className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-5 space-y-4">
          <h2 className="text-white font-medium text-sm">检测参数</h2>
          <div>
            <label className="text-slate-300 text-xs block mb-1.5">置信度阈值：{confidence.toFixed(2)}</label>
            <input type="range" min="0.1" max="0.95" step="0.05" value={confidence}
              onChange={e => setConfidence(Number(e.target.value))}
              className="w-full accent-blue-500" />
            <div className="flex justify-between text-xs text-slate-500 mt-1"><span>0.1</span><span>0.95</span></div>
          </div>
          <div>
            <label className="text-slate-300 text-xs block mb-1.5">最大检测框数：{maxBoxes}</label>
            <input type="range" min="1" max="20" step="1" value={maxBoxes}
              onChange={e => setMaxBoxes(Number(e.target.value))}
              className="w-full accent-blue-500" />
            <div className="flex justify-between text-xs text-slate-500 mt-1"><span>1</span><span>20</span></div>
          </div>

          <div className="pt-2 border-t border-slate-700/50">
            <p className="text-slate-400 text-xs mb-2">模型信息</p>
            <div className="space-y-1 text-xs text-slate-300">
              <div className="flex justify-between"><span className="text-slate-500">架构</span><span>YOLOv3</span></div>
              <div className="flex justify-between"><span className="text-slate-500">数据集</span><span>COCO 80类</span></div>
              <div className="flex justify-between"><span className="text-slate-500">输入尺寸</span><span>416×416</span></div>
              <div className="flex justify-between"><span className="text-slate-500">NMS阈值</span><span>0.45</span></div>
              {detected && <div className="flex justify-between"><span className="text-slate-500">推理时间</span><span className="text-green-400">{inferTime}ms</span></div>}
            </div>
          </div>

          {detected && boxes.length > 0 && (
            <div className="pt-2 border-t border-slate-700/50">
              <p className="text-slate-400 text-xs mb-2">检测结果（{boxes.length} 个目标）</p>
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {boxes.map((b, i) => (
                  <div key={i} className="flex items-center justify-between text-xs py-0.5">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-sm inline-block flex-shrink-0" style={{ background: b.color }} />
                      <span className="text-slate-300">{b.class}</span>
                    </span>
                    <span className="text-slate-400">{(b.confidence * 100).toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 主检测区 */}
        <div className="lg:col-span-2 space-y-4">
          {/* 上传区 */}
          {!imgSrc ? (
            <div
              onDrop={handleDrop}
              onDragOver={e => e.preventDefault()}
              onClick={() => inputRef.current?.click()}
              className="border-2 border-dashed border-slate-600 hover:border-blue-500 rounded-xl p-12 flex flex-col items-center justify-center cursor-pointer transition bg-slate-800/30 hover:bg-slate-800/50"
            >
              <Upload className="w-10 h-10 text-slate-500 mb-3" />
              <p className="text-white font-medium">拖拽图片到此处或点击上传</p>
              <p className="text-slate-400 text-sm mt-1">支持 JPG、PNG、WebP、BMP 格式</p>
              <input ref={inputRef} type="file" accept="image/*" className="hidden"
                onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} />
            </div>
          ) : (
            <div className="bg-slate-800/60 border border-slate-700/50 rounded-xl overflow-hidden">
              {/* 工具栏 */}
              <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-700/50">
                <span className="text-slate-300 text-xs truncate flex-1">{fileName}</span>
                <button onClick={() => inputRef.current?.click()}
                  className="text-xs text-slate-400 hover:text-white flex items-center gap-1 transition px-2 py-1 rounded hover:bg-slate-700">
                  <RefreshCw className="w-3 h-3" />更换
                </button>
                {detected && (
                  <button onClick={handleDownload}
                    className="text-xs text-slate-400 hover:text-white flex items-center gap-1 transition px-2 py-1 rounded hover:bg-slate-700">
                    <Download className="w-3 h-3" />下载
                  </button>
                )}
                <input ref={inputRef} type="file" accept="image/*" className="hidden"
                  onChange={e => { if (e.target.files?.[0]) { handleFile(e.target.files[0]); setDetected(false); } }} />
              </div>

              {/* 图像展示 */}
              <div className="relative flex items-center justify-center bg-slate-950/50 min-h-64 p-4">
                {/* 原始图片（用于绘制，隐藏） */}
                <img ref={imgRef} src={imgSrc} alt="原始图片" className="hidden" />
                {detected
                  ? <canvas ref={canvasRef} className="max-w-full max-h-96 rounded-lg object-contain" />
                  : <img src={imgSrc} alt="待检测图片" className="max-w-full max-h-96 rounded-lg object-contain" />
                }
                {detecting && (
                  <div className="absolute inset-0 bg-slate-900/70 flex items-center justify-center rounded-lg">
                    <div className="text-center">
                      <RefreshCw className="w-8 h-8 text-blue-400 animate-spin mx-auto mb-2" />
                      <p className="text-white text-sm">YOLOv3 推理中...</p>
                      <p className="text-slate-400 text-xs mt-1">正在执行目标检测</p>
                    </div>
                  </div>
                )}
              </div>

              {/* 检测按钮 */}
              <div className="p-4 border-t border-slate-700/50 flex items-center gap-3">
                <button
                  onClick={handleDetect}
                  disabled={detecting}
                  className="flex-1 bg-blue-500 hover:bg-blue-600 disabled:opacity-60 text-white font-medium rounded-lg py-2.5 text-sm transition flex items-center justify-center gap-2"
                >
                  {detecting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ZoomIn className="w-4 h-4" />}
                  {detecting ? '检测中...' : detected ? '重新检测' : '开始检测'}
                </button>
                {detected && (
                  <div className="flex items-center gap-2 text-xs text-green-400">
                    <Info className="w-3.5 h-3.5" />
                    发现 {boxes.length} 个目标
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
