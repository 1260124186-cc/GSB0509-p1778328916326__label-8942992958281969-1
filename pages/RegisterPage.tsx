import React, { useState } from 'react';
import { Form, Input, Button, Card, Typography } from 'antd';
import { UserOutlined, LockOutlined, RocketOutlined } from '@ant-design/icons';
// Fix for react-router-dom useNavigate and Link export errors
import * as RouterDOM from 'react-router-dom';
const { useNavigate, Link } = RouterDOM as any;
import { useAppContext } from '../context/AppContext';
import { registerUser } from '../services/mockData';

const { Title, Text } = Typography;

// Fix for Card signature error
const AntdCard = Card as any;

const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, showToast } = useAppContext();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      const user = await registerUser(values.username, values.password, values.name);
      login(user);
      showToast('注册成功！欢迎来到 UniStudyMate', 'success');
      navigate('/needs');
    } catch (error) {
      showToast('注册失败，请稍后重试', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4 bg-slate-50">
      <AntdCard className="w-full max-w-md rounded-[2.5rem] shadow-2xl border-none p-4 sm:p-8 animate-in fade-in slide-in-from-bottom-8 duration-500">
        <div className="text-center mb-10">
          <div className="inline-flex w-16 h-16 bg-blue-600 rounded-3xl items-center justify-center shadow-xl shadow-blue-500/30 mb-6 transform -rotate-3">
            <span className="text-white font-black text-3xl italic">U</span>
          </div>
          <Title level={2} className="!mb-2 font-black text-slate-800">新用户注册</Title>
          <Text className="text-slate-400 font-medium">加入我们，寻找最契合的学习搭子</Text>
        </div>

        <Form
          layout="vertical"
          onFinish={onFinish}
          className="space-y-4"
        >
          <Form.Item
            name="name"
            label={<span className="font-bold text-slate-700">真实姓名/昵称</span>}
            rules={[{ required: true, message: '展示给其他同学的名称' }]}
          >
            <Input 
              prefix={<UserOutlined className="text-slate-300" />} 
              placeholder="例如：王小明" 
              className="h-12 rounded-2xl border-slate-200"
            />
          </Form.Item>

          <Form.Item
            name="username"
            label={<span className="font-bold text-slate-700">登录用户名</span>}
            rules={[{ required: true, message: '用于登录的唯一账号' }]}
          >
            <Input 
              prefix={<UserOutlined className="text-slate-300" />} 
              placeholder="例如：xiaoming123" 
              className="h-12 rounded-2xl border-slate-200"
            />
          </Form.Item>

          <Form.Item
            name="password"
            label={<span className="font-bold text-slate-700">设置密码</span>}
            rules={[{ required: true, message: '请设置您的登录密码' }]}
          >
            <Input.Password 
              prefix={<LockOutlined className="text-slate-300" />} 
              placeholder="请设置密码" 
              className="h-12 rounded-2xl border-slate-200"
            />
          </Form.Item>

          <Form.Item
            name="confirm"
            label={<span className="font-bold text-slate-700">确认密码</span>}
            dependencies={['password']}
            rules={[
              { required: true, message: '请再次输入密码' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('两次输入的密码不匹配'));
                },
              }),
            ]}
          >
            <Input.Password 
              prefix={<LockOutlined className="text-slate-300" />} 
              placeholder="请再次确认密码" 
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
              icon={<RocketOutlined />}
              className="h-14 rounded-2xl bg-blue-600 font-black text-lg shadow-xl shadow-blue-500/30 hover:scale-[1.02] transition-transform"
            >
              开启学习之旅
            </Button>
          </div>
        </Form>

        <div className="mt-10 text-center">
          <Text className="text-slate-400">已经有账号？</Text>
          <Link to="/login" className="ml-2 font-bold text-blue-600 hover:text-blue-700">立即登录</Link>
        </div>
      </AntdCard>
    </div>
  );
};

export default RegisterPage;