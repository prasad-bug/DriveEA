import { useRef, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderOpen,
  Clock,
  Star,
  Share2,
  Music,
  Video,
  Image as ImageIcon,
  FileText,
  Trash2,
  Settings,
  Search,
  Upload,
  FolderPlus,
  LogOut,
  Menu,
  X,
  HardDrive,
  Bell,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { formatBytes } from '../utils/formatters';

const DashboardLayout = ({
  children,
  storageUsage,
  onUploadFile,
  onOpenUploadModal,
  onOpenNewFolder,
  searchQuery = '',
  onSearchChange,
  uploading = false,
  darkTheme = false,
}) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const navItems = [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, testId: 'nav-dashboard' },
    { to: '/my-drive', label: 'My Drive', icon: FolderOpen, testId: 'nav-my-drive' },
    { to: '/recent', label: 'Recent Files', icon: Clock, testId: 'nav-recent' },
    { to: '/starred', label: 'Starred', icon: Star, testId: 'nav-starred' },
    { to: '/shared', label: 'Shared With Me', icon: Share2, testId: 'nav-shared' },
    { to: '/audio', label: 'Audio', icon: Music, testId: 'nav-audio' },
    { to: '/videos', label: 'Videos', icon: Video, testId: 'nav-videos' },
    { to: '/images', label: 'Images', icon: ImageIcon, testId: 'nav-images' },
    { to: '/documents', label: 'Documents', icon: FileText, testId: 'nav-documents' },
    { to: '/trash', label: 'Trash', icon: Trash2, testId: 'nav-trash' },
    { to: '/settings', label: 'Settings', icon: Settings, testId: 'nav-settings' },
  ];

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file && onUploadFile) {
      onUploadFile(file);
    }
    e.target.value = '';
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const usedPct = storageUsage?.usedPercentage ?? 0;

  return (
    <div className={`min-h-screen flex ${darkTheme ? 'dark-media bg-[#21152D] text-white' : 'light-workspace bg-[#F5F4FA] text-stone-900'}`}>
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Collapsible Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 border-r flex flex-col justify-between transition-all duration-200 ${
          darkTheme ? 'bg-[#191020] border-white/10' : 'bg-white border-stone-200/80'
        } ${
          collapsed ? 'w-20' : 'w-64'
        } ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="flex flex-col min-h-0 flex-1">
          <div className={`h-16 px-4 flex items-center justify-between border-b shrink-0 ${darkTheme ? 'border-white/10' : 'border-stone-100'}`}>
            {!collapsed && <Logo dark={darkTheme} />}
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="hidden lg:flex p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg cursor-pointer mx-auto lg:mx-0"
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-gray-500 hover:text-gray-700"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-3 space-y-2 shrink-0">
            {(onUploadFile || onOpenUploadModal) && (
              <button
                type="button"
                data-testid="upload-file-btn"
                onClick={() => (onOpenUploadModal ? onOpenUploadModal() : fileInputRef.current?.click())}
                disabled={uploading}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white font-medium text-sm shadow-sm shadow-orange-500/20 transition cursor-pointer disabled:opacity-60"
              >
                <Upload className="w-4 h-4 shrink-0" />
                {!collapsed && <span>{uploading ? 'Uploading...' : 'Upload File'}</span>}
              </button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              data-testid="file-upload-input"
              onChange={handleFileChange}
              className="hidden"
            />
            {onOpenNewFolder && (
              <button
                type="button"
                data-testid="new-folder-btn"
                onClick={onOpenNewFolder}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-700 font-medium text-sm transition cursor-pointer"
              >
                <FolderPlus className="w-4 h-4 shrink-0" />
                {!collapsed && <span>New Folder</span>}
              </button>
            )}
          </div>

          <nav className="px-3 space-y-0.5 overflow-y-auto flex-1 pb-4">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  data-testid={item.testId}
                  onClick={() => setSidebarOpen(false)}
                  title={collapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                      isActive
                        ? darkTheme
                          ? 'bg-gradient-to-r from-[#FF5A36]/25 to-[#F59E0B]/15 text-white border border-orange-400/40 shadow-xs'
                          : 'bg-gradient-to-r from-orange-500/12 to-rose-500/10 text-orange-700 shadow-xs border border-orange-200/60'
                        : darkTheme
                          ? 'text-purple-100/85 hover:bg-white/10 hover:text-white'
                          : 'text-stone-600 hover:bg-stone-100/80 hover:text-stone-900'
                    } ${collapsed ? 'justify-center' : ''}`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className={`p-3 border-t space-y-3 shrink-0 ${darkTheme ? 'border-white/10' : 'border-stone-100'}`}>
          {storageUsage && !collapsed && (
            <div className={`rounded-xl p-3 border ${darkTheme ? 'bg-white/5 border-white/10' : 'bg-stone-50 border-stone-100'}`} data-testid="storage-usage-card">
              <div className={`flex items-center gap-2 text-xs font-semibold mb-1.5 ${darkTheme ? 'text-white' : 'text-stone-700'}`}>
                <HardDrive className="w-3.5 h-3.5 text-[#FF5A36]" />
                <span>Storage</span>
              </div>
              <div className={`w-full h-1.5 rounded-full overflow-hidden mb-1.5 ${darkTheme ? 'bg-white/10' : 'bg-stone-200'}`}>
                <div
                  className="h-full bg-gradient-to-r from-[#FF5A36] to-[#F59E0B] rounded-full transition-all"
                  style={{ width: `${Math.max(usedPct, 2)}%` }}
                />
              </div>
              <p className={`text-[11px] ${darkTheme ? 'text-purple-200/80' : 'text-stone-600'}`}>
                {formatBytes(storageUsage.usedBytes)} of {formatBytes(storageUsage.quotaBytes)}
              </p>
            </div>
          )}

          <button
            type="button"
            data-testid="logout-btn"
            onClick={handleLogout}
            title={collapsed ? 'Logout' : undefined}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition cursor-pointer ${
              darkTheme
                ? 'text-purple-100/85 hover:bg-red-500/20 hover:text-red-300'
                : 'text-stone-600 hover:bg-red-50 hover:text-red-600'
            } ${collapsed ? 'justify-center' : ''}`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className={`h-16 backdrop-blur-md border-b px-3 sm:px-5 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-20 ${
          darkTheme ? 'bg-[#21152D]/90 border-white/10' : 'bg-white/85 border-stone-200/70'
        }`}>
          <div className="flex items-center gap-3 flex-1 max-w-xl">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            {onSearchChange && (
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  data-testid="search-input"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search files by name or category..."
                  className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500 transition"
                />
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition cursor-pointer"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
            </button>
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-gray-900">{user?.name}</p>
              <p className="text-xs text-gray-500">{user?.email}</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-red-600 to-orange-500 text-white font-semibold text-sm flex items-center justify-center shadow-xs">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
          </div>
        </header>

        <main className="flex-1 w-full px-3 sm:px-5 lg:px-8 py-6">{children}</main>
      </div>
    </div>
  );
};

export default DashboardLayout;
