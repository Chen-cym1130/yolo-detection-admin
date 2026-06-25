// ===================== 数据看板 =====================
import { useMemo } from 'react';
import { getDashboardStats, getTrendData, getClassDistribution, MOCK_TASKS } from '@/hooks/useMockData';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import { ScanSearch, TrendingUp, Target, CheckCircle2, Activity } from 'lucide-react';

const PIE_COLORS = ['#3B82F6','#10B981','#F59E0B','#EF4444','#8B5CF6','#06B6D4'];

function StatCard({ icon: Icon, label, value, sub, color }: {
  icon: any; label: string; value: string; sub?: string; color: string;
}) {
  return (
    <div className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-slate-400 text-sm">{label}</span>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}>
          <Icon className="w-4 h-4 text-white" />
        </div>
      </div>
      <div className="text-2xl font-bold text-white">{value}</div>
      {sub && <div className="text-slate-400 text-xs mt-1">{sub}</div>}
    </div>
  );
}

export default function DashboardPage() {
  const stats = useMemo(getDashboardStats, []);
  const trend = useMemo(getTrendData, []);
  const classDist = useMemo(getClassDistribution, []);
  const recentTasks = MOCK_TASKS.slice(0, 8);

  const statusMap: Record<string, string> = {
    completed: '已完成', running: '运行中', pending: '待执行', failed: '已失败'
  };
  const statusColor: Record<string, string> = {
    completed: 'text-green-400 bg-green-400/10',
    running: 'text-blue-400 bg-blue-400/10',
    pending: 'text-yellow-400 bg-yellow-400/10',
    failed: 'text-red-400 bg-red-400/10',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">数据看板</h1>
        <p className="text-slate-400 text-sm mt-1">YOLOv3 目标检测系统总览</p>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={ScanSearch} label="总检测任务" value={String(stats.totalTasks)}
          sub="累计历史任务" color="bg-blue-500" />
        <StatCard icon={Activity} label="今日任务" value={String(stats.todayTasks)}
          sub="今日新增" color="bg-emerald-500" />
        <StatCard icon={Target} label="检测目标总数" value={String(stats.totalObjects)}
          sub="识别对象数量" color="bg-amber-500" />
        <StatCard icon={CheckCircle2} label="平均置信度"
          value={`${(stats.avgConfidence * 100).toFixed(1)}%`}
          sub={`成功率 ${(stats.successRate * 100).toFixed(0)}%`} color="bg-purple-500" />
      </div>

      {/* 图表区 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 趋势折线图 */}
        <div className="lg:col-span-2 bg-slate-800/60 border border-slate-700/50 rounded-xl p-5">
          <h2 className="text-white font-medium text-sm mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-blue-400" />
            近7天检测趋势
          </h2>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="date" stroke="#64748B" fontSize={11} />
              <YAxis stroke="#64748B" fontSize={11} />
              <Tooltip contentStyle={{ background: '#1E293B', border: '1px solid #334155', borderRadius: 8, color: '#F1F5F9', fontSize: 12 }} />
              <Line type="monotone" dataKey="tasks" stroke="#3B82F6" strokeWidth={2} dot={{ r: 3 }} name="任务数" />
              <Line type="monotone" dataKey="objects" stroke="#10B981" strokeWidth={2} dot={{ r: 3 }} name="目标数" />
            </LineChart>
          </ResponsiveContainer>
          <div className="flex gap-4 mt-2 justify-center">
            <span className="flex items-center gap-1.5 text-xs text-slate-400"><span className="w-3 h-0.5 bg-blue-400 inline-block rounded" />任务数</span>
            <span className="flex items-center gap-1.5 text-xs text-slate-400"><span className="w-3 h-0.5 bg-emerald-400 inline-block rounded" />目标数</span>
          </div>
        </div>

        {/* 类别分布饼图 */}
        <div className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-5">
          <h2 className="text-white font-medium text-sm mb-4">检测类别分布</h2>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={classDist} cx="50%" cy="50%" outerRadius={65} dataKey="count" nameKey="name">
                {classDist.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: '#1E293B', border: '1px solid #334155', borderRadius: 8, color: '#F1F5F9', fontSize: 12 }} formatter={(v, n) => [v, n]} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1 mt-2">
            {classDist.slice(0, 4).map((c, i) => (
              <div key={c.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <span className="w-2 h-2 rounded-sm inline-block" style={{ background: PIE_COLORS[i] }} />
                  {c.name}
                </span>
                <span className="text-slate-400">{(c.percentage * 100).toFixed(0)}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 周检测量柱状图 */}
      <div className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-5">
        <h2 className="text-white font-medium text-sm mb-4">每日任务量对比</h2>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={trend}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="date" stroke="#64748B" fontSize={11} />
            <YAxis stroke="#64748B" fontSize={11} />
            <Tooltip contentStyle={{ background: '#1E293B', border: '1px solid #334155', borderRadius: 8, color: '#F1F5F9', fontSize: 12 }} />
            <Bar dataKey="tasks" fill="#3B82F6" radius={[3, 3, 0, 0]} name="任务数" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* 最近任务 */}
      <div className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-5">
        <h2 className="text-white font-medium text-sm mb-4">最近检测任务</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700/50">
                <th className="text-left text-slate-400 font-medium pb-3 pr-4">任务名称</th>
                <th className="text-left text-slate-400 font-medium pb-3 pr-4">类型</th>
                <th className="text-left text-slate-400 font-medium pb-3 pr-4">状态</th>
                <th className="text-left text-slate-400 font-medium pb-3 pr-4">目标数</th>
                <th className="text-left text-slate-400 font-medium pb-3">创建时间</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/30">
              {recentTasks.map(t => (
                <tr key={t.id} className="hover:bg-slate-700/20 transition">
                  <td className="py-2.5 pr-4 text-white truncate max-w-[160px]">{t.name}</td>
                  <td className="py-2.5 pr-4">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${t.type === 'image' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'}`}>
                      {t.type === 'image' ? '图像' : '视频'}
                    </span>
                  </td>
                  <td className="py-2.5 pr-4">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${statusColor[t.status]}`}>
                      {statusMap[t.status]}
                    </span>
                  </td>
                  <td className="py-2.5 pr-4 text-slate-300">{t.objectCount ?? '—'}</td>
                  <td className="py-2.5 text-slate-400 text-xs">{new Date(t.createdAt).toLocaleString('zh-CN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
