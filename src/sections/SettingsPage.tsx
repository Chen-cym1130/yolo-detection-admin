// ===================== 系统设置页 =====================
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { Save, LogOut, Shield, Sliders, Info } from 'lucide-react';

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [saved, setSaved] = useState(false);
  const [cfg, setCfg] = useState({
    nmsThreshold: '0.45',
    confThreshold: '0.5',
    maxBoxes: '20',
    inputSize: '416',
    enableGpu: false,
    saveHistory: true,
    autoProcess: false,
  });

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }
  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-xl font-bold text-white">系统设置</h1>
        <p className="text-slate-400 text-sm mt-1">配置 YOLOv3 检测参数与系统偏好</p>
      </div>

      {/* 当前用户 */}
      <div className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-5">
        <h2 className="text-slate-300 text-sm font-medium mb-4 flex items-center gap-2">
          <Shield className="w-4 h-4 text-blue-400" />当前账号
        </h2>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold">
              {user?.name?.[0]}
            </div>
            <div>
              <p className="text-white font-medium">{user?.name}</p>
              <p className="text-slate-400 text-xs">@{user?.username} · {user?.role === 'admin' ? '管理员' : '普通用户'}</p>
            </div>
          </div>
          <button onClick={handleLogout}
            className="flex items-center gap-2 text-sm text-red-400 hover:text-red-300 bg-red-400/10 hover:bg-red-400/20 border border-red-400/30 rounded-lg px-3 py-2 transition">
            <LogOut className="w-4 h-4" />退出登录
          </button>
        </div>
      </div>

      {/* 模型参数设置 */}
      <form onSubmit={handleSave}>
        <div className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-5 space-y-5">
          <h2 className="text-slate-300 text-sm font-medium flex items-center gap-2">
            <Sliders className="w-4 h-4 text-amber-400" />YOLOv3 检测参数
          </h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 text-xs mb-1.5">NMS 阈值</label>
              <input value={cfg.nmsThreshold} onChange={e => setCfg(c => ({ ...c, nmsThreshold: e.target.value }))}
                type="number" min="0" max="1" step="0.05"
                className="w-full bg-slate-900 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500" />
              <p className="text-slate-500 text-xs mt-1">非极大值抑制阈值，推荐 0.45</p>
            </div>
            <div>
              <label className="block text-slate-400 text-xs mb-1.5">置信度阈值</label>
              <input value={cfg.confThreshold} onChange={e => setCfg(c => ({ ...c, confThreshold: e.target.value }))}
                type="number" min="0" max="1" step="0.05"
                className="w-full bg-slate-900 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500" />
              <p className="text-slate-500 text-xs mt-1">过滤低置信度结果</p>
            </div>
            <div>
              <label className="block text-slate-400 text-xs mb-1.5">最大检测框数</label>
              <input value={cfg.maxBoxes} onChange={e => setCfg(c => ({ ...c, maxBoxes: e.target.value }))}
                type="number" min="1" max="100"
                className="w-full bg-slate-900 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-slate-400 text-xs mb-1.5">输入图像尺寸</label>
              <select value={cfg.inputSize} onChange={e => setCfg(c => ({ ...c, inputSize: e.target.value }))}
                className="w-full bg-slate-900 border border-slate-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500">
                <option value="320">320×320（快速）</option>
                <option value="416">416×416（标准）</option>
                <option value="608">608×608（精确）</option>
              </select>
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-700/50">
            {[
              { key: 'enableGpu', label: 'GPU 加速', desc: '使用 GPU 进行模型推理（需要 CUDA 支持）' },
              { key: 'saveHistory', label: '保存检测历史', desc: '自动保存检测结果到本地数据库' },
              { key: 'autoProcess', label: '自动处理队列', desc: '上传文件后自动开始检测' },
            ].map(({ key, label, desc }) => (
              <label key={key} className="flex items-center justify-between cursor-pointer">
                <div>
                  <span className="text-slate-200 text-sm">{label}</span>
                  <span className="block text-slate-500 text-xs">{desc}</span>
                </div>
                <div
                  onClick={() => setCfg(c => ({ ...c, [key]: !c[key as keyof typeof c] }))}
                  className={`w-10 h-5 rounded-full transition-colors flex items-center px-0.5 cursor-pointer
                    ${(cfg as any)[key] ? 'bg-blue-500' : 'bg-slate-600'}`}
                >
                  <div className={`w-4 h-4 rounded-full bg-white transition-transform ${(cfg as any)[key] ? 'translate-x-5' : 'translate-x-0'}`} />
                </div>
              </label>
            ))}
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button type="submit"
              className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium rounded-lg px-5 py-2.5 transition">
              <Save className="w-4 h-4" />{saved ? '已保存' : '保存设置'}
            </button>
          </div>
        </div>
      </form>

      {/* 模型信息 */}
      <div className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-5">
        <h2 className="text-slate-300 text-sm font-medium mb-4 flex items-center gap-2">
          <Info className="w-4 h-4 text-emerald-400" />关于 YOLOv3
        </h2>
        <div className="grid grid-cols-2 gap-3 text-xs">
          {[
            ['模型', 'YOLOv3 (TensorFlow)'],
            ['数据集', 'COCO 2017 (80类)'],
            ['论文', 'YOLOv3: An Incremental Improvement'],
            ['作者', 'Joseph Redmon & Ali Farhadi'],
            ['参考仓库', 'aruchomu/yolo-v3-object-detection-in-tensorflow'],
            ['前端框架', 'React + TypeScript + Vite'],
          ].map(([label, value]) => (
            <div key={label} className="bg-slate-900/50 rounded-lg p-3">
              <div className="text-slate-500 mb-0.5">{label}</div>
              <div className="text-slate-300 font-medium">{value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
