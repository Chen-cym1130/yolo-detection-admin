// ===================== 登录页 =====================
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Eye, EyeOff, Loader2, ScanSearch } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!form.username || !form.password) {
      setError('请填写用户名和密码');
      return;
    }
    setLoading(true);
    const ok = await login(form.username, form.password);
    setLoading(false);
    if (ok) {
      navigate('/dashboard');
    } else {
      setError('用户名或密码错误，请重试');
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo区 */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-500 rounded-2xl mb-4 shadow-lg">
            <ScanSearch className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">目标检测系统</h1>
          <p className="text-slate-400 text-sm mt-1">YOLOv3 Object Detection Platform</p>
        </div>

        {/* 登录卡片 */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 shadow-xl border border-white/10">
          <h2 className="text-lg font-semibold text-white mb-6">登录账号</h2>

          {error && (
            <div className="bg-red-500/20 border border-red-500/40 text-red-200 text-sm rounded-lg px-4 py-3 mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-slate-300 text-sm font-medium mb-1.5">用户名</label>
              <input
                type="text"
                autoComplete="username"
                value={form.username}
                onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                placeholder="请输入用户名"
                className="w-full bg-white/10 border border-white/20 text-white placeholder-slate-400 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
              />
            </div>
            <div>
              <label className="block text-slate-300 text-sm font-medium mb-1.5">密码</label>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  placeholder="请输入密码"
                  className="w-full bg-white/10 border border-white/20 text-white placeholder-slate-400 rounded-lg px-4 py-2.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-500 hover:bg-blue-600 disabled:opacity-60 text-white font-medium rounded-lg py-2.5 text-sm transition flex items-center justify-center gap-2 mt-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {loading ? '登录中...' : '登录'}
            </button>
          </form>

          {/* 测试账号提示 */}
          <div className="mt-6 pt-4 border-t border-white/10">
            <p className="text-slate-400 text-xs text-center mb-2">测试账号</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setForm({ username: 'admin', password: 'admin123' })}
                className="text-xs text-slate-300 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg py-2 px-3 transition"
              >
                管理员：admin / admin123
              </button>
              <button
                onClick={() => setForm({ username: 'user01', password: 'user123' })}
                className="text-xs text-slate-300 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg py-2 px-3 transition"
              >
                普通用户：user01 / user123
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
