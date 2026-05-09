import React from 'react';
import dayjs from 'dayjs';
import weekday from 'dayjs/plugin/weekday';
import localeData from 'dayjs/plugin/localeData';
import 'dayjs/locale/zh-cn';

// Fix for react-router-dom exports
import * as RouterDOM from 'react-router-dom';
const { HashRouter, Routes, Route, Link, useLocation, Navigate, useNavigate } = RouterDOM as any;
const Router = HashRouter;

import { ConfigProvider, Layout, Avatar, Dropdown, MenuProps, Badge, Button } from 'antd';
import zhCN from 'https://esm.sh/antd/es/locale/zh_CN';
import { 
  SearchOutlined, 
  PlusCircleOutlined, 
  UserOutlined, 
  HeartOutlined,
  LogoutOutlined,
  AppstoreOutlined,
  LoginOutlined
} from '@ant-design/icons';
import { AppProvider, useAppContext } from './context/AppContext.tsx';
import ToastContainer from './components/ToastContainer.tsx';

import BrowsePage from './pages/BrowsePage.tsx';
import CreatePage from './pages/CreatePage.tsx';
import DetailPage from './pages/DetailPage.tsx';
import MyNeedsPage from './pages/MyNeedsPage.tsx';
import ProfilePage from './pages/ProfilePage.tsx';
import LoginPage from './pages/LoginPage.tsx';
import RegisterPage from './pages/RegisterPage.tsx';

// 初始化 dayjs 插件，确保在组件渲染前执行
dayjs.extend(weekday);
dayjs.extend(localeData);
dayjs.locale('zh-cn');

const { Header, Content, Footer } = Layout;

const Navigation: React.FC = () => {
  const { currentUser, logout, isAuthenticated } = useAppContext();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
  };

  const userMenuItems: MenuProps['items'] = [
    { key: 'profile', label: <Link to="/profile">个人中心</Link>, icon: <UserOutlined /> },
    { key: 'my-needs', label: <Link to="/needs/my">我的需求</Link>, icon: <HeartOutlined /> },
    { type: 'divider' },
    { key: 'logout', label: '退出登录', icon: <LogoutOutlined />, danger: true, onClick: handleLogout },
  ];

  const navLinks = [
    { path: '/needs', label: '浏览需求', icon: <SearchOutlined /> },
    { path: '/needs/create', label: '需求发布', icon: <PlusCircleOutlined /> },
    { path: '/needs/my', label: '需求管理', icon: <AppstoreOutlined /> },
  ];

  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  return (
    <Header className="bg-white/80 backdrop-blur-md sticky top-0 z-[100] px-4 md:px-8 flex items-center justify-between border-b border-slate-100 h-16">
      <div className="flex items-center gap-4 lg:gap-10 min-w-0">
        <Link to="/needs" className="flex items-center gap-2 flex-shrink-0">
          <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30 transform rotate-3 hover:rotate-0 transition-transform">
            <span className="text-white font-black text-lg italic">U</span>
          </div>
          <span className="text-lg font-black bg-clip-text text-transparent bg-gradient-to-r from-slate-800 to-slate-500 hidden sm:inline">UniStudyMate</span>
        </Link>
        
        {isAuthenticated && !isAuthPage && (
          <nav className="hidden md:flex items-center gap-1 lg:gap-4 overflow-hidden">
            {navLinks.map(link => (
              <Link 
                key={link.path}
                to={link.path} 
                className={`
                  flex items-center gap-2 px-3 py-1.5 rounded-xl transition-all font-semibold whitespace-nowrap
                  ${location.pathname === link.path ? 'bg-blue-50 text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'}
                `}
              >
                {link.icon}
                <span className="text-sm">{link.label}</span>
              </Link>
            ))}
          </nav>
        )}
      </div>

      <div className="flex items-center gap-2 md:gap-5 flex-shrink-0">
        {isAuthenticated ? (
          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" trigger={['click']}>
            <div className="flex items-center gap-3 cursor-pointer p-1.5 pr-2 rounded-2xl hover:bg-slate-50 transition-colors group">
              <div className="hidden sm:block text-right">
                <div className="text-sm font-bold text-slate-800 leading-tight mb-0.5 max-w-[120px] truncate">
                  {currentUser?.name}
                </div>
                <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-none">认证用户</div>
              </div>
              <Avatar size="large" src={currentUser?.avatar} className="border-2 border-white shadow-sm flex-shrink-0 group-hover:border-blue-100 transition-colors" />
            </div>
          </Dropdown>
        ) : (
          !isAuthPage && (
            <Button 
              type="primary" 
              icon={<LoginOutlined />} 
              onClick={() => navigate('/login')}
              className="rounded-xl bg-blue-600 font-bold"
            >
              登录
            </Button>
          )
        )}
      </div>
    </Header>
  );
};

const MainFooter: React.FC = () => {
  const { showToast } = useAppContext();
  
  const handleUnderConstruction = (e: React.MouseEvent, title: string) => {
    e.preventDefault();
    showToast(`${title}功能正在开发中，敬请期待！`, 'info');
  };

  return (
    <Footer className="bg-white border-t border-slate-100 py-10 px-8">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-6 h-6 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">U</div>
            <span className="font-bold text-slate-800">UniStudyMate</span>
          </div>
          <p className="text-slate-400 text-sm">© 2024 大学生学习需求系统. 全力支持你的学术梦想。</p>
        </div>
        <div className="flex gap-8 text-sm font-medium text-slate-500">
          <a href="#" onClick={(e) => handleUnderConstruction(e, '关于我们')} className="hover:text-blue-600 transition-colors">关于我们</a>
          <a href="#" onClick={(e) => handleUnderConstruction(e, '使用指南')} className="hover:text-blue-600 transition-colors">使用指南</a>
          <a href="#" onClick={(e) => handleUnderConstruction(e, '反馈建议')} className="hover:text-blue-600 transition-colors">反馈建议</a>
          <a href="#" onClick={(e) => handleUnderConstruction(e, '隐私政策')} className="hover:text-blue-600 transition-colors">隐私政策</a>
        </div>
      </div>
    </Footer>
  );
};

// Simple PrivateRoute component
const PrivateRoute = ({ children }: { children?: React.ReactNode }) => {
  const { isAuthenticated } = useAppContext();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
};

const App: React.FC = () => {
  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        token: {
          colorPrimary: '#2563eb',
          borderRadius: 12,
          fontFamily: 'Inter, sans-serif',
        },
        components: {
          Button: {
            controlHeight: 40,
            fontWeight: 600,
          },
          Input: {
            controlHeight: 44,
          }
        }
      }}
    >
      <AppProvider>
        <Router>
          <Layout className="min-h-screen bg-[#f8fafc]">
            <Navigation />
            <Content className="animate-in fade-in duration-500">
              <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                
                <Route path="/" element={<PrivateRoute><BrowsePage /></PrivateRoute>} />
                <Route path="/needs" element={<PrivateRoute><BrowsePage /></PrivateRoute>} />
                <Route path="/needs/create" element={<PrivateRoute><CreatePage /></PrivateRoute>} />
                <Route path="/needs/edit/:id" element={<PrivateRoute><CreatePage /></PrivateRoute>} />
                <Route path="/needs/:id" element={<PrivateRoute><DetailPage /></PrivateRoute>} />
                <Route path="/needs/my" element={<PrivateRoute><MyNeedsPage /></PrivateRoute>} />
                <Route path="/profile" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
                <Route path="/profile/:userId" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
                
                <Route path="*" element={<Navigate to="/needs" />} />
              </Routes>
            </Content>
            <MainFooter />
          </Layout>
          <ToastContainer />
        </Router>
      </AppProvider>
    </ConfigProvider>
  );
};

export default App;