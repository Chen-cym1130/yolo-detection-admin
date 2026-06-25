// ===================== 任务详情抽屉 =====================
import type { DetectionTask } from '@/types';
import { X, Image, Film, CheckCircle2, XCircle, Clock, Loader2, Tag } from 'lucide-react';

interface Props {
  task: DetectionTask;
  onClose: () => void;
}

const statusMap: Record<string, string> = {
  completed: '已完成', running: '运行中', pending: '待执行', failed: '已失败'
};
const statusStyle: Record<string, string> = {
  completed: 'text-green-400 bg-green-400/10 border-green-400/30',
  running: 'text-blue-400 bg-blue-400/10 border-blue-400/30',
  pending: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30',
  failed: 'text-red-400 bg-red-400/10 border-red-400/30',
};

export default function TaskDetailDrawer({ task, onClose }: Props) {
  const boxes = task.result?.boxes ?? [];
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative w-full max-w-sm bg-slate-800 border-l border-slate-700/50 flex flex-col overflow-hidden shadow-2xl">
        {/* 头部 */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-700/50 flex-shrink-0">
          <h2 className="text-white font-semibold text-sm">任务详情</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 内容 */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* 基本信息 */}
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-white font-medium">{task.name}</h3>
                <p className="text-slate-400 text-xs mt-0.5">{task.fileName}</p>
              </div>
              <div className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full border flex-shrink-0 ${statusStyle[task.status]}`}>
                {task.status === 'completed' && <CheckCircle2 className="w-3 h-3" />}
                {task.status === 'failed' && <XCircle className="w-3 h-3" />}
                {task.status === 'pending' && <Clock className="w-3 h-3" />}
                {task.status === 'running' && <Loader2 className="w-3 h-3 animate-spin" />}
                {statusMap[task.status]}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <InfoItem label="检测类型" value={task.type === 'image' ? '图像' : '视频'}
                icon={task.type === 'image' ? <Image className="w-3.5 h-3.5 text-blue-400" /> : <Film className="w-3.5 h-3.5 text-purple-400" />} />
              <InfoItem label="文件大小"
                value={task.fileSize > 1024 * 1024 ? `${(task.fileSize / 1024 / 1024).toFixed(1)} MB` : `${(task.fileSize / 1024).toFixed(0)} KB`} />
              <InfoItem label="创建时间" value={new Date(task.createdAt).toLocaleString('zh-CN')} />
              <InfoItem label="更新时间" value={new Date(task.updatedAt).toLocaleString('zh-CN')} />
            </div>

            {task.description && (
              <div className="bg-slate-900/50 rounded-lg p-3">
                <p className="text-slate-400 text-xs mb-1">描述</p>
                <p className="text-slate-300 text-sm">{task.description}</p>
              </div>
            )}

            {task.tags && task.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {task.tags.map(tag => (
                  <span key={tag} className="flex items-center gap-1 text-xs text-slate-400 bg-slate-700/50 border border-slate-600/50 rounded-full px-2.5 py-0.5">
                    <Tag className="w-3 h-3" />{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* 检测结果 */}
          {task.result && (
            <div className="space-y-3">
              <h4 className="text-slate-300 text-xs font-medium uppercase tracking-wide">检测结果</h4>
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-slate-900/50 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-white">{boxes.length}</div>
                  <div className="text-slate-400 text-xs">检测目标数</div>
                </div>
                <div className="bg-slate-900/50 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-green-400">{task.result.inferenceTime}ms</div>
                  <div className="text-slate-400 text-xs">推理时间</div>
                </div>
                {task.topClass && (
                  <div className="bg-slate-900/50 rounded-lg p-3 text-center col-span-2">
                    <div className="text-white font-bold text-lg">{task.topClass}</div>
                    <div className="text-slate-400 text-xs">最高置信度类别</div>
                    {task.confidence && (
                      <div className="mt-2 h-2 bg-slate-700 rounded-full overflow-hidden">
                        <div className="h-2 bg-blue-500 rounded-full" style={{ width: `${task.confidence * 100}%` }} />
                      </div>
                    )}
                    {task.confidence && <div className="text-slate-400 text-xs mt-1">{(task.confidence * 100).toFixed(1)}%</div>}
                  </div>
                )}
              </div>

              <div>
                <p className="text-slate-400 text-xs mb-2">所有检测框</p>
                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {boxes.map((b, i) => (
                    <div key={i} className="flex items-center justify-between bg-slate-900/40 rounded-lg px-3 py-2">
                      <span className="flex items-center gap-2 text-sm">
                        <span className="w-3 h-3 rounded-sm flex-shrink-0" style={{ background: b.color }} />
                        <span className="text-slate-200">{b.class}</span>
                      </span>
                      <div className="text-right">
                        <div className="text-xs font-medium" style={{ color: b.color }}>{(b.confidence * 100).toFixed(1)}%</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function InfoItem({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return (
    <div className="bg-slate-900/50 rounded-lg p-2.5">
      <div className="flex items-center gap-1 text-slate-400 text-xs mb-1">
        {icon}{label}
      </div>
      <div className="text-slate-200 text-xs font-medium truncate">{value}</div>
    </div>
  );
}
