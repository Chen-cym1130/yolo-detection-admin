// ===================== 任务管理列表页 =====================
import { useState, useMemo } from 'react';
import { MOCK_TASKS } from '@/hooks/useMockData';
import type { DetectionTask, TaskStatus, DetectType } from '@/types';
import {
  Search, Plus, Eye, Trash2, ChevronLeft, ChevronRight,
  Image, Film, CheckCircle2, XCircle, Clock, Loader2, RefreshCw
} from 'lucide-react';
import TaskFormModal from './TaskFormModal';
import TaskDetailDrawer from './TaskDetailDrawer';

const PAGE_SIZE = 10;

const statusMap: Record<TaskStatus, string> = {
  completed: '已完成', running: '运行中', pending: '待执行', failed: '已失败'
};
const statusColor: Record<TaskStatus, string> = {
  completed: 'text-green-400 bg-green-400/10 border-green-400/30',
  running: 'text-blue-400 bg-blue-400/10 border-blue-400/30',
  pending: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30',
  failed: 'text-red-400 bg-red-400/10 border-red-400/30',
};
const StatusIcon = ({ s }: { s: TaskStatus }) => {
  if (s === 'completed') return <CheckCircle2 className="w-3.5 h-3.5" />;
  if (s === 'failed') return <XCircle className="w-3.5 h-3.5" />;
  if (s === 'running') return <Loader2 className="w-3.5 h-3.5 animate-spin" />;
  return <Clock className="w-3.5 h-3.5" />;
};

export default function TasksPage() {
  const [tasks, setTasks] = useState<DetectionTask[]>(MOCK_TASKS);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<TaskStatus | 'all'>('all');
  const [filterType, setFilterType] = useState<DetectType | 'all'>('all');
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editTask, setEditTask] = useState<DetectionTask | null>(null);
  const [detailTask, setDetailTask] = useState<DetectionTask | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const filtered = useMemo(() => {
    return tasks.filter(t => {
      const matchSearch = !search || t.name.toLowerCase().includes(search.toLowerCase()) || t.fileName.toLowerCase().includes(search.toLowerCase());
      const matchStatus = filterStatus === 'all' || t.status === filterStatus;
      const matchType = filterType === 'all' || t.type === filterType;
      return matchSearch && matchStatus && matchType;
    });
  }, [tasks, search, filterStatus, filterType]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const pageData = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function handleDelete(id: string) {
    setTasks(ts => ts.filter(t => t.id !== id));
    setSelected(s => { s.delete(id); return new Set(s); });
  }
  function handleBatchDelete() {
    setTasks(ts => ts.filter(t => !selected.has(t.id)));
    setSelected(new Set());
  }
  function handleSave(task: DetectionTask) {
    if (editTask) {
      setTasks(ts => ts.map(t => t.id === task.id ? task : t));
    } else {
      setTasks(ts => [task, ...ts]);
    }
    setShowForm(false);
    setEditTask(null);
  }
  function toggleSelect(id: string) {
    setSelected(s => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  }
  function toggleAll() {
    if (selected.size === pageData.length) setSelected(new Set());
    else setSelected(new Set(pageData.map(t => t.id)));
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">任务管理</h1>
          <p className="text-slate-400 text-sm mt-1">共 {filtered.length} 条任务</p>
        </div>
        <button onClick={() => { setEditTask(null); setShowForm(true); }}
          className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium rounded-lg px-4 py-2 transition">
          <Plus className="w-4 h-4" />新建任务
        </button>
      </div>

      {/* 搜索&筛选 */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="搜索任务名称或文件名..."
            className="w-full bg-slate-800 border border-slate-700 text-white placeholder-slate-400 rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500" />
        </div>
        <select value={filterStatus} onChange={e => { setFilterStatus(e.target.value as any); setPage(1); }}
          className="bg-slate-800 border border-slate-700 text-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500">
          <option value="all">全部状态</option>
          <option value="completed">已完成</option>
          <option value="running">运行中</option>
          <option value="pending">待执行</option>
          <option value="failed">已失败</option>
        </select>
        <select value={filterType} onChange={e => { setFilterType(e.target.value as any); setPage(1); }}
          className="bg-slate-800 border border-slate-700 text-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500">
          <option value="all">全部类型</option>
          <option value="image">图像</option>
          <option value="video">视频</option>
        </select>
        {selected.size > 0 && (
          <button onClick={handleBatchDelete}
            className="flex items-center gap-1.5 bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 rounded-lg px-3 py-2 text-sm transition">
            <Trash2 className="w-3.5 h-3.5" />删除选中 ({selected.size})
          </button>
        )}
      </div>

      {/* 表格 */}
      <div className="bg-slate-800/60 border border-slate-700/50 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-700/50">
              <tr>
                <th className="p-3 w-10">
                  <input type="checkbox" checked={selected.size === pageData.length && pageData.length > 0}
                    onChange={toggleAll} className="accent-blue-500 w-4 h-4" />
                </th>
                <th className="text-left text-slate-400 font-medium p-3">任务名称</th>
                <th className="text-left text-slate-400 font-medium p-3">类型</th>
                <th className="text-left text-slate-400 font-medium p-3">状态</th>
                <th className="text-left text-slate-400 font-medium p-3">主要目标</th>
                <th className="text-left text-slate-400 font-medium p-3">目标数</th>
                <th className="text-left text-slate-400 font-medium p-3">文件大小</th>
                <th className="text-left text-slate-400 font-medium p-3">创建时间</th>
                <th className="text-left text-slate-400 font-medium p-3">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/30">
              {pageData.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-12 text-slate-500">
                    <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    暂无匹配任务
                  </td>
                </tr>
              ) : pageData.map(t => (
                <tr key={t.id} className="hover:bg-slate-700/20 transition group">
                  <td className="p-3">
                    <input type="checkbox" checked={selected.has(t.id)}
                      onChange={() => toggleSelect(t.id)} className="accent-blue-500 w-4 h-4" />
                  </td>
                  <td className="p-3">
                    <span className="text-white font-medium truncate max-w-[180px] block">{t.name}</span>
                    <span className="text-slate-500 text-xs">{t.fileName}</span>
                  </td>
                  <td className="p-3">
                    <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border
                      ${t.type === 'image' ? 'text-blue-400 bg-blue-400/10 border-blue-400/30' : 'text-purple-400 bg-purple-400/10 border-purple-400/30'}`}>
                      {t.type === 'image' ? <Image className="w-3 h-3" /> : <Film className="w-3 h-3" />}
                      {t.type === 'image' ? '图像' : '视频'}
                    </span>
                  </td>
                  <td className="p-3">
                    <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border ${statusColor[t.status]}`}>
                      <StatusIcon s={t.status} />
                      {statusMap[t.status]}
                    </span>
                  </td>
                  <td className="p-3 text-slate-300">{t.topClass ?? '—'}</td>
                  <td className="p-3 text-slate-300">{t.objectCount ?? '—'}</td>
                  <td className="p-3 text-slate-400 text-xs">
                    {t.fileSize > 1024 * 1024 ? `${(t.fileSize / 1024 / 1024).toFixed(1)} MB` : `${(t.fileSize / 1024).toFixed(0)} KB`}
                  </td>
                  <td className="p-3 text-slate-400 text-xs">{new Date(t.createdAt).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}</td>
                  <td className="p-3">
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => setDetailTask(t)}
                        className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-blue-400/10 rounded-lg transition">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button onClick={() => { setEditTask(t); setShowForm(true); }}
                        className="p-1.5 text-slate-400 hover:text-amber-400 hover:bg-amber-400/10 rounded-lg transition">
                        <RefreshCw className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(t.id)}
                        className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 分页 */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-700/50">
            <span className="text-slate-400 text-xs">
              第 {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} 条，共 {filtered.length} 条
            </span>
            <div className="flex items-center gap-1">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="p-1.5 text-slate-400 hover:text-white disabled:opacity-40 rounded-lg hover:bg-slate-700 transition">
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                const p = Math.max(1, Math.min(totalPages - 4, page - 2)) + i;
                return (
                  <button key={p} onClick={() => setPage(p)}
                    className={`w-8 h-8 rounded-lg text-xs font-medium transition ${p === page ? 'bg-blue-500 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-700'}`}>
                    {p}
                  </button>
                );
              })}
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="p-1.5 text-slate-400 hover:text-white disabled:opacity-40 rounded-lg hover:bg-slate-700 transition">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {showForm && (
        <TaskFormModal
          task={editTask}
          onClose={() => { setShowForm(false); setEditTask(null); }}
          onSave={handleSave}
        />
      )}
      {detailTask && (
        <TaskDetailDrawer task={detailTask} onClose={() => setDetailTask(null)} />
      )}
    </div>
  );
}
