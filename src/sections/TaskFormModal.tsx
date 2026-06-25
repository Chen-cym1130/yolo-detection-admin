// ===================== 任务新建/编辑表单弹窗 =====================
import { useState } from 'react';
import type { DetectionTask, DetectType } from '@/types';
import { X, Save } from 'lucide-react';

interface Props {
  task: DetectionTask | null;
  onClose: () => void;
  onSave: (task: DetectionTask) => void;
}

export default function TaskFormModal({ task, onClose, onSave }: Props) {
  const isEdit = !!task;
  const [form, setForm] = useState({
    name: task?.name ?? '',
    type: (task?.type ?? 'image') as DetectType,
    description: task?.description ?? '',
    tags: task?.tags?.join(', ') ?? '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validate() {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = '请输入任务名称';
    if (form.name.length > 50) e.name = '名称不超过50个字符';
    return e;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    const now = new Date().toISOString();
    const saved: DetectionTask = {
      id: task?.id ?? String(Date.now()),
      name: form.name.trim(),
      type: form.type,
      status: task?.status ?? 'pending',
      fileName: task?.fileName ?? `新任务_${Date.now()}.${form.type === 'image' ? 'jpg' : 'mp4'}`,
      fileSize: task?.fileSize ?? 1024 * 512,
      createdAt: task?.createdAt ?? now,
      updatedAt: now,
      description: form.description.trim(),
      tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
      objectCount: task?.objectCount,
      topClass: task?.topClass,
      confidence: task?.confidence,
      result: task?.result,
    };
    onSave(saved);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-md shadow-2xl">
        {/* 头部 */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/50">
          <h2 className="text-white font-semibold">{isEdit ? '编辑任务' : '新建检测任务'}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 表单 */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-slate-300 text-sm font-medium mb-1.5">
              任务名称 <span className="text-red-400">*</span>
            </label>
            <input
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="请输入任务名称"
              className="w-full bg-slate-900 border border-slate-600 text-white placeholder-slate-500 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-slate-300 text-sm font-medium mb-1.5">检测类型</label>
            <div className="grid grid-cols-2 gap-2">
              {(['image', 'video'] as const).map(type => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setForm(f => ({ ...f, type }))}
                  className={`py-2.5 rounded-lg text-sm font-medium border transition
                    ${form.type === type
                      ? 'bg-blue-500/20 border-blue-500/60 text-blue-400'
                      : 'bg-slate-900 border-slate-600 text-slate-400 hover:border-slate-500'}`}
                >
                  {type === 'image' ? '图像检测' : '视频检测'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-slate-300 text-sm font-medium mb-1.5">任务描述</label>
            <textarea
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="可选，描述该任务的用途或备注"
              rows={3}
              className="w-full bg-slate-900 border border-slate-600 text-white placeholder-slate-500 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-slate-300 text-sm font-medium mb-1.5">标签（逗号分隔）</label>
            <input
              value={form.tags}
              onChange={e => setForm(f => ({ ...f, tags: e.target.value }))}
              placeholder="例如：YOLOv3, 图像, 测试"
              className="w-full bg-slate-900 border border-slate-600 text-white placeholder-slate-500 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 bg-slate-700 hover:bg-slate-600 text-white rounded-lg py-2.5 text-sm transition">
              取消
            </button>
            <button type="submit"
              className="flex-1 bg-blue-500 hover:bg-blue-600 text-white rounded-lg py-2.5 text-sm font-medium transition flex items-center justify-center gap-2">
              <Save className="w-4 h-4" />
              {isEdit ? '保存更改' : '创建任务'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
