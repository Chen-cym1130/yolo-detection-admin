// ===================== 视频目标检测页 =====================
import { useState, useRef, useCallback } from 'react';
import { Play, Pause, RefreshCw, Film, Loader2 } from 'lucide-react';
import { generateMockBoxes } from '@/hooks/useMockData';
import type { DetectionBox, DetectionResult } from '@/types';

function drawBoxesOnCanvas(canvas: HTMLCanvasElement, video: HTMLVideoElement, boxes: DetectionBox[]) {
  const ctx = canvas.getContext('2d')!;
  canvas.width = video.videoWidth || 640;
  canvas.height = video.videoHeight || 360;
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  const W = canvas.width, H = canvas.height;
  boxes.forEach(box => {
    const x = box.x * W, y = box.y * H, w = box.width * W, h = box.height * H;
    ctx.strokeStyle = box.color;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
    const label = `${box.class} ${(box.confidence * 100).toFixed(0)}%`;
    ctx.font = '13px sans-serif';
    const tw = ctx.measureText(label).width;
    ctx.fillStyle = box.color;
    ctx.fillRect(x, y - 20, tw + 10, 20);
    ctx.fillStyle = '#fff';
    ctx.fillText(label, x + 5, y - 5);
  });
}

export default function VideoDetectPage() {
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const [processing, setProcessing] = useState(false);
  const [processed, setProcessed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [frameResults, setFrameResults] = useState<DetectionResult[]>([]);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [progress, setProgress] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const animFrameRef = useRef<number>(0);

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith('video/')) return;
    setFileName(file.name);
    const url = URL.createObjectURL(file);
    setVideoSrc(url);
    setProcessed(false);
    setFrameResults([]);
    setCurrentFrame(0);
    setPlaying(false);
  }, []);

  const handleProcess = async () => {
    if (!videoRef.current) return;
    setProcessing(true);
    setProgress(0);
    // 模拟逐帧处理（生成30帧的检测结果）
    const frames: DetectionResult[] = [];
    const totalFrames = 30;
    for (let i = 0; i < totalFrames; i++) {
      await new Promise(r => setTimeout(r, 40));
      frames.push({
        boxes: generateMockBoxes(1 + Math.floor(Math.random() * 4)),
        inferenceTime: 80 + Math.floor(Math.random() * 60),
        imageWidth: 640,
        imageHeight: 360,
        frameIndex: i,
      });
      setProgress(Math.round(((i + 1) / totalFrames) * 100));
    }
    setFrameResults(frames);
    setProcessed(true);
    setProcessing(false);
    setCurrentFrame(0);
  };

  const renderFrame = useCallback((idx: number) => {
    if (!canvasRef.current || !videoRef.current || !frameResults[idx]) return;
    drawBoxesOnCanvas(canvasRef.current, videoRef.current, frameResults[idx].boxes);
  }, [frameResults]);

  const handlePlay = () => {
    if (!processed || !videoRef.current) return;
    const video = videoRef.current;
    if (playing) {
      video.pause();
      cancelAnimationFrame(animFrameRef.current);
      setPlaying(false);
      return;
    }
    video.play();
    setPlaying(true);
    let lastFrame = -1;
    const tick = () => {
      if (!canvasRef.current || !video) return;
      const fIdx = Math.floor((video.currentTime / (video.duration || 1)) * frameResults.length);
      const clampedIdx = Math.min(fIdx, frameResults.length - 1);
      if (clampedIdx !== lastFrame) {
        lastFrame = clampedIdx;
        setCurrentFrame(clampedIdx);
        renderFrame(clampedIdx);
      }
      if (!video.paused && !video.ended) {
        animFrameRef.current = requestAnimationFrame(tick);
      } else {
        setPlaying(false);
      }
    };
    animFrameRef.current = requestAnimationFrame(tick);
  };

  const totalObjects = frameResults.reduce((s, f) => s + f.boxes.length, 0);
  const avgInfer = frameResults.length > 0
    ? Math.round(frameResults.reduce((s, f) => s + f.inferenceTime, 0) / frameResults.length)
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">视频目标检测</h1>
        <p className="text-slate-400 text-sm mt-1">逐帧分析视频内容，实时叠加检测结果</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 侧边信息 */}
        <div className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-5 space-y-4">
          <h2 className="text-white font-medium text-sm">检测信息</h2>

          {!processed ? (
            <div className="space-y-2 text-xs text-slate-400">
              <p>上传视频后点击"开始处理"，系统将逐帧执行 YOLOv3 推理，完成后可播放带标注的结果视频。</p>
              <div className="pt-2 space-y-1">
                <div className="flex justify-between"><span className="text-slate-500">支持格式</span><span>MP4, AVI, MOV</span></div>
                <div className="flex justify-between"><span className="text-slate-500">帧率</span><span>模拟 30FPS</span></div>
                <div className="flex justify-between"><span className="text-slate-500">模型</span><span>YOLOv3-416</span></div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-slate-900/50 rounded-lg p-3 text-center">
                  <div className="text-lg font-bold text-blue-400">{frameResults.length}</div>
                  <div className="text-slate-400 text-xs">处理帧数</div>
                </div>
                <div className="bg-slate-900/50 rounded-lg p-3 text-center">
                  <div className="text-lg font-bold text-green-400">{totalObjects}</div>
                  <div className="text-slate-400 text-xs">检测目标</div>
                </div>
                <div className="bg-slate-900/50 rounded-lg p-3 text-center">
                  <div className="text-lg font-bold text-amber-400">{avgInfer}ms</div>
                  <div className="text-slate-400 text-xs">平均推理</div>
                </div>
                <div className="bg-slate-900/50 rounded-lg p-3 text-center">
                  <div className="text-lg font-bold text-purple-400">{currentFrame + 1}</div>
                  <div className="text-slate-400 text-xs">当前帧</div>
                </div>
              </div>

              {frameResults[currentFrame] && (
                <div>
                  <p className="text-slate-400 text-xs mb-2">第 {currentFrame + 1} 帧检测结果</p>
                  <div className="space-y-1 max-h-40 overflow-y-auto">
                    {frameResults[currentFrame].boxes.map((b, i) => (
                      <div key={i} className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-sm" style={{ background: b.color }} />
                          <span className="text-slate-300">{b.class}</span>
                        </span>
                        <span className="text-slate-400">{(b.confidence * 100).toFixed(1)}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 主视频区 */}
        <div className="lg:col-span-2 space-y-4">
          {!videoSrc ? (
            <div
              onClick={() => inputRef.current?.click()}
              onDrop={e => { e.preventDefault(); e.dataTransfer.files[0] && handleFile(e.dataTransfer.files[0]); }}
              onDragOver={e => e.preventDefault()}
              className="border-2 border-dashed border-slate-600 hover:border-blue-500 rounded-xl p-12 flex flex-col items-center justify-center cursor-pointer transition bg-slate-800/30"
            >
              <Film className="w-10 h-10 text-slate-500 mb-3" />
              <p className="text-white font-medium">拖拽视频到此处或点击上传</p>
              <p className="text-slate-400 text-sm mt-1">支持 MP4、AVI、MOV、WebM 格式</p>
              <input ref={inputRef} type="file" accept="video/*" className="hidden"
                onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} />
            </div>
          ) : (
            <div className="bg-slate-800/60 border border-slate-700/50 rounded-xl overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-700/50">
                <Film className="w-4 h-4 text-slate-400" />
                <span className="text-slate-300 text-xs truncate flex-1">{fileName}</span>
                <button onClick={() => inputRef.current?.click()}
                  className="text-xs text-slate-400 hover:text-white px-2 py-1 rounded hover:bg-slate-700 transition">
                  更换
                </button>
                <input ref={inputRef} type="file" accept="video/*" className="hidden"
                  onChange={e => { if (e.target.files?.[0]) { handleFile(e.target.files[0]); } }} />
              </div>

              <div className="relative bg-slate-950/70 flex items-center justify-center min-h-64">
                <video ref={videoRef} src={videoSrc} className={processed ? 'hidden' : 'max-w-full max-h-80 rounded'} controls />
                {processed && (
                  <canvas ref={canvasRef} className="max-w-full max-h-80 rounded" />
                )}
                {processing && (
                  <div className="absolute inset-0 bg-slate-900/80 flex flex-col items-center justify-center">
                    <Loader2 className="w-8 h-8 text-blue-400 animate-spin mb-3" />
                    <p className="text-white text-sm font-medium">视频处理中...</p>
                    <div className="w-48 bg-slate-700 rounded-full h-2 mt-3">
                      <div className="bg-blue-500 h-2 rounded-full transition-all" style={{ width: `${progress}%` }} />
                    </div>
                    <p className="text-slate-400 text-xs mt-1">{progress}% / 100%</p>
                  </div>
                )}
              </div>

              <div className="p-4 border-t border-slate-700/50 flex items-center gap-3">
                {!processed ? (
                  <button onClick={handleProcess} disabled={processing}
                    className="flex-1 bg-blue-500 hover:bg-blue-600 disabled:opacity-60 text-white font-medium rounded-lg py-2.5 text-sm transition flex items-center justify-center gap-2">
                    {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Film className="w-4 h-4" />}
                    {processing ? '处理中...' : '开始处理'}
                  </button>
                ) : (
                  <>
                    <button onClick={handlePlay}
                      className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white font-medium rounded-lg py-2.5 text-sm transition flex items-center justify-center gap-2">
                      {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      {playing ? '暂停' : '播放标注结果'}
                    </button>
                    <button onClick={handleProcess} disabled={processing}
                      className="bg-slate-700 hover:bg-slate-600 text-white rounded-lg py-2.5 px-4 text-sm transition flex items-center gap-2">
                      <RefreshCw className="w-4 h-4" />重新处理
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
