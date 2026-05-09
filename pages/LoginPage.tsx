import React, { useState } from 'react';
import { Form, Input, Button, Card, Typography, Space } from 'antd';
import { UserOutlined, LockOutlined, LoginOutlined } from '@ant-design/icons';
// Fix for react-router-dom useNavigate and Link export errors
import * as RouterDOM from 'react-router-dom';
const { useNavigate, Link } = RouterDOM as any;
import { useAppContext } from '../context/AppContext';
import { loginUser } from '../services/mockData';

const { Title, Text } = Typography;

// Fix for Card signature error
const AntdCard = Card as any;

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, showToast } = useAppContext();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      const user = await loginUser(values.username, values.password);
      if (user) {
        login(user);
        showToast(`欢迎回来，${user.name}！`, 'success');
        navigate('/needs');
      } else {
        showToast('账号或密码错误', 'error');
      }
    } catch (error) {
      showToast('登录时发生错误', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4 bg-slate-50">
      <AntdCard className="w-full max-w-md rounded-[2.5rem] shadow-2xl border-none p-4 sm:p-8 animate-in fade-in zoom-in duration-500">
        <div className="text-center mb-10">
          <div className="inline-flex w-16 h-16 bg-blue-600 rounded-3xl items-center justify-center shadow-xl shadow-blue-500/30 mb-6 transform rotate-6">
            <span className="text-white font-black text-3xl italic">U</span>
          </div>
          <Title level={2} className="!mb-2 font-black text-slate-800">登 录</Title>
          <Text className="text-slate-400 font-medium">UniStudyMate 大学学习需求系统</Text>
        </div>

        <Form
          layout="vertical"
          onFinish={onFinish}
          className="space-y-4"
        >
          <Form.Item
            name="username"
            label={<span className="font-bold text-slate-700">用户名</span>}
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input 
              prefix={<UserOutlined className="text-slate-300" />} 
              placeholder="请输入用户名" 
              className="h-12 rounded-2xl border-slate-200"
            />
          </Form.Item>

          <Form.Item
            name="password"
            label={<span className="font-bold text-slate-700">密码</span>}
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password 
              prefix={<LockOutlined className="text-slate-300" />} 
              placeholder="请输入密码" 
              className="h-12 rounded-2xl border-slate-200"
            />
          </Form.Item>

          <div className="pt-6">
            <Button 
              type="primary" 
              htmlType="submit" 
              block 
              size="large" 
              loading={loading}
              icon={<LoginOutlined />}
              className="h-14 rounded-2xl bg-blue-600 font-black text-lg shadow-xl shadow-blue-500/30 hover:scale-[1.02] transition-transform"
            >
              立即登录
            </Button>
          </div>
        </Form>

        <div className="mt-10 text-center">
          <Text className="text-slate-400">还没有账号？</Text>
          <Link to="/register" className="ml-2 font-bold text-blue-600 hover:text-blue-700">立即注册</Link>
        </div>
      </AntdCard>
    </div>
  );
};

export default LoginPage;