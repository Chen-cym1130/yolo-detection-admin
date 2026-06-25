// ===================== 侧边栏布局 =====================
import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import {
  LayoutDashboard, Image, Video, ClipboardList, Settings,
  LogOut, ScanSearch, ChevronLeft, ChevronRight, User, Menu
} from 'lucide-react';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: '数据看板' },
  { to: '/detect/image', icon: Image, label: '图像检测' },
  { to: '/detect/video', icon: Video, label: '视频检测' },
  { to: '/tasks', icon: ClipboardList, label: '任务管理' },
  { to: '/settings', icon: Settings, label: '系统设置' },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const sidebarContent = (
    <>
      {/* Logo */}
      <div className={`flex items-center gap-3 px-4 py-5 border-b border-slate-700/50 ${collapsed ? 'justify-center' : ''}`}>
        <div className="flex-shrink-0 w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
          <ScanSearch className="w-5 h-5 text-white" />
        </div>
        {!collapsed && (
          <div>
            <span className="font-bold text-white text-sm leading-tight block">目标检测系统</span>
            <span className="text-slate-400 text-xs">YOLOv3 Platform</span>
          </div>
        )}
      </div>

      {/* 导航菜单 */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150
               ${isActive
                ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                : 'text-slate-400 hover:bg-slate-700/50 hover:text-white'}`
            }
          >
            <Icon className="w-4.5 h-4.5 flex-shrink-0 w-5 h-5" />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* 用户信息 */}
      <div className={`px-3 py-4 border-t border-slate-700/50`}>
        <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${collapsed ? 'justify-center' : 'justify-between'}`}>
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0">
              <User className="w-4 h-4 text-white" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="text-white text-xs font-medium truncate">{user?.name}</p>
                <p className="text-slate-400 text-xs">{user?.role === 'admin' ? '管理员' : '普通用户'}</p>
              </div>
            )}
          </div>
          {!collapsed && (
            <button onClick={handleLogout} className="text-slate-400 hover:text-red-400 transition flex-shrink-0">
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </>
  );

  return (
    <div className="flex h-screen bg-slate-950 overflow-hidden">
      {/* 桌面侧边栏 */}
      <aside
        className={`hidden md:flex flex-col bg-slate-900 border-r border-slate-700/50 transition-all duration-300 ${collapsed ? 'w-16' : 'w-56'}`}
      >
        {sidebarContent}
        {/* 收起按钮 */}
        <button
          onClick={() => setCollapsed(v => !v)}
          className="absolute bottom-20 -right-3 w-6 h-6 bg-slate-700 hover:bg-slate-600 border border-slate-600 rounded-full flex items-center justify-center text-slate-400 hover:text-white transition z-10"
          style={{ position: 'sticky', left: collapsed ? 40 : 208, marginLeft: 'auto' }}
        >
          {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
        </button>
      </aside>

      {/* 移动端遮罩侧边栏 */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-56 h-full bg-slate-900 flex flex-col z-50">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* 主内容区 */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* 顶部导航 */}
        <header className="h-14 bg-slate-900/80 backdrop-blur border-b border-slate-700/50 flex items-center gap-4 px-4 flex-shrink-0">
          <button className="md:hidden text-slate-400 hover:text-white" onClick={() => setMobileOpen(true)}>
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <span className="w-2 h-2 rounded-full bg-green-400 inline-block" />
            <span>系统正常运行</span>
          </div>
        </header>

        {/* 页面内容 */}
        <main className="flex-1 overflow-y-auto bg-slate-950 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
