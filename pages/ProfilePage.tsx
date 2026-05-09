import React, { useState, useEffect } from 'react';
// Fix for react-router-dom useParams and useNavigate export errors
import * as RouterDOM from 'react-router-dom';
const { useParams, useNavigate } = RouterDOM as any;
import { Card, Avatar, Button, Input, Form, Space, Tag, Spin, Row, Col, Typography, Divider, Tabs, Empty, List, Progress } from 'antd';
import { 
  UserOutlined, 
  EditOutlined, 
  SaveOutlined, 
  GlobalOutlined, 
  MailOutlined,
  BookOutlined,
  EnvironmentOutlined,
  CalendarOutlined,
  IdcardOutlined,
  HeartOutlined,
  HeartFilled,
  ArrowRightOutlined,
  ClockCircleOutlined,
  CheckOutlined,
  FireOutlined
} from '@ant-design/icons';
import { getUserById, updateUserProfile, getNeedsByUserId, getStudyMatesByUserId } from '../services/mockData';
import { User, StudyNeed } from '../types';
import { useAppContext } from '../context/AppContext';
import { STUDY_TYPE_COLORS } from '../constants';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

// Fix for Card signature error
const AntdCard = Card as any;

const ProfilePage: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const { currentUser, showToast } = useAppContext();
  
  const isOwnProfile = !userId || userId === currentUser.id;
  const targetId = userId || currentUser.id;

  const [user, setUser] = useState<User | null>(null);
  const [needs, setNeeds] = useState<StudyNeed[]>([]);
  const [mates, setMates] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    loadAllData();
  }, [targetId]);

  const loadAllData = async () => {
    setLoading(true);
    const [userData, userNeeds, userMates] = await Promise.all([
      getUserById(targetId),
      getNeedsByUserId(targetId),
      getStudyMatesByUserId(targetId)
    ]);
    
    if (userData) {
      setUser(userData);
      form.setFieldsValue(userData);
    }
    setNeeds(userNeeds);
    setMates(userMates);
    setLoading(false);
  };

  const handleSave = async (values: Partial<User>) => {
    try {
      const updatedUser = await updateUserProfile(currentUser.id, values);
      setUser(updatedUser);
      setEditing(false);
      showToast('资料更新成功！', 'success');
    } catch (err) {
      showToast('保存失败，请稍后重试', 'error');
    }
  };

  const toggleFollow = () => {
    setIsFollowing(!isFollowing);
    showToast(isFollowing ? '已取消关注' : '关注成功', 'info');
  };

  if (loading) return <div className="h-screen flex items-center justify-center"><Spin size="large" tip="加载主页中..." /></div>;
  if (!user) return <div className="py-20 text-center"><Title level={3}>未找到该用户</Title><Button type="primary" onClick={() => navigate('/needs')}>回到首页</Button></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 md:py-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <AntdCard className="rounded-[2.5rem] shadow-2xl border-none overflow-hidden bg-white mb-8">
        {/* 背景图：略微调高，增加视觉呼吸感 */}
        <div className="h-32 md:h-44 bg-gradient-to-r from-blue-600 to-indigo-600 relative">
           {isOwnProfile && (
             <Button 
               className="absolute top-4 right-4 md:top-6 md:right-6 rounded-xl bg-white/20 border-white/30 text-white hover:bg-white/40 font-bold backdrop-blur-sm"
               icon={editing ? <SaveOutlined /> : <EditOutlined />}
               onClick={() => editing ? form.submit() : setEditing(true)}
             >
               {editing ? '完成编辑' : '编辑个人资料'}
             </Button>
           )}
        </div>
        
        <div className="px-6 md:px-10 pb-8">
          {/* 头像与昵称：居中布局，不再与背景线生硬重叠 */}
          <div className="relative -mt-16 md:-mt-20 mb-8 flex flex-col items-center text-center">
            <Avatar 
              size={110} 
              src={user.avatar} 
              className="border-8 border-white shadow-2xl bg-slate-100 mb-4"
              icon={<UserOutlined />}
            />
            <div className="w-full">
              <div className="flex flex-col items-center gap-2">
                <Title level={2} className="!mb-0 text-slate-800 font-black tracking-tight">{user.name}</Title>
                <div className="flex items-center gap-2">
                  <Tag color="blue" className="rounded-full border-none px-3 font-bold uppercase text-[10px] tracking-widest m-0">{user.year || '未知年级'}</Tag>
                  <span className="text-slate-300">|</span>
                  <span className="text-slate-500 text-sm font-medium">{user.school || '清华大学'}</span>
                </div>
              </div>
              
              {!isOwnProfile && (
                <div className="mt-4 flex justify-center">
                  <Button 
                    type={isFollowing ? "default" : "primary"}
                    onClick={toggleFollow}
                    className={`h-10 px-8 rounded-full font-bold transition-all duration-300 ${isFollowing ? 'border-slate-200 text-slate-500 bg-slate-50' : 'bg-blue-600 shadow-lg shadow-blue-500/20'}`}
                    icon={isFollowing ? <CheckOutlined /> : <HeartOutlined />}
                  >
                    {isFollowing ? '已关注' : '关注'}
                  </Button>
                </div>
              )}
            </div>
          </div>

          <Divider className="my-6 border-slate-100" />

          {editing ? (
            <Form form={form} layout="vertical" onFinish={handleSave} className="animate-in fade-in duration-300">
              <Row gutter={16}>
                <Col span={24} md={12}>
                  <Form.Item name="name" label={<span className="font-bold text-slate-700">昵称</span>} rules={[{ required: true }]}>
                    <Input className="h-11 rounded-xl" />
                  </Form.Item>
                </Col>
                <Col span={24} md={12}>
                  <Form.Item name="major" label={<span className="font-bold text-slate-700">专业</span>}>
                    <Input className="h-11 rounded-xl" />
                  </Form.Item>
                </Col>
                <Col span={24} md={12}>
                  <Form.Item name="year" label={<span className="font-bold text-slate-700">年级</span>}>
                    <Input className="h-11 rounded-xl" placeholder="例如：大三" />
                  </Form.Item>
                </Col>
                <Col span={24} md={12}>
                  <Form.Item name="contact" label={<span className="font-bold text-slate-700">联系方式 (微信/QQ)</span>}>
                    <Input className="h-11 rounded-xl" placeholder="仅对通过申请的搭子可见" />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item name="bio" label={<span className="font-bold text-slate-700">个人简介</span>}>
                    <TextArea rows={4} className="rounded-xl p-4" placeholder="向大家介绍一下你自己吧..." />
                  </Form.Item>
                </Col>
              </Row>
              <div className="flex justify-end gap-3 mt-4">
                <Button size="large" className="rounded-xl px-8" onClick={() => setEditing(false)}>取消</Button>
                <Button type="primary" size="large" className="rounded-xl px-10 bg-blue-600 font-bold shadow-lg shadow-blue-500/30" htmlType="submit">保存更新</Button>
              </div>
            </Form>
          ) : (
            <Row gutter={[32, 32]}>
              <Col span={24} lg={16}>
                <div className="space-y-8">
                  <section>
                    <Title level={5} className="flex items-center gap-2 !mb-3 text-slate-800">
                      <div className="w-1 h-4 bg-blue-600 rounded-full"></div>
                      关于我
                    </Title>
                    <Paragraph className="text-slate-500 text-sm leading-relaxed">
                      {user.bio || '这个同学很神秘，还没有写简介。'}
                    </Paragraph>
                  </section>

                  <section>
                    <Title level={5} className="flex items-center gap-2 !mb-3 text-slate-800">
                      <div className="w-1 h-4 bg-pink-500 rounded-full"></div>
                      兴趣领域
                    </Title>
                    <div className="flex flex-wrap gap-2">
                      {(user.interests || ['自习', '竞赛', '阅读']).map(interest => (
                        <Tag key={interest} className="rounded-lg px-3 py-1 bg-slate-50 border-none text-slate-500 font-medium text-xs">
                          # {interest}
                        </Tag>
                      ))}
                      {isOwnProfile && (
                        <Tag className="rounded-lg px-3 py-1 border-dashed border-slate-200 text-slate-400 bg-transparent cursor-pointer hover:border-blue-500 hover:text-blue-500 transition-colors text-xs">
                          + 添加
                        </Tag>
                      )}
                    </div>
                  </section>
                </div>
              </Col>
              
              <Col span={24} lg={8}>
                <div className="space-y-4">
                  <AntdCard className="rounded-2xl bg-slate-50 border-none p-0 overflow-hidden" bodyStyle={{ padding: '16px' }}>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-400 font-bold uppercase tracking-widest flex items-center gap-1">
                           <FireOutlined className="text-orange-500" /> 匹配活跃度
                        </span>
                        <span className="text-sm font-black text-blue-600">85%</span>
                      </div>
                      <Progress percent={85} showInfo={false} strokeColor="#2563eb" size="small" className="m-0" />
                      
                      <Divider className="my-2 border-slate-100" />
                      
                      <div className="flex justify-around text-center">
                        <div>
                          <div className="text-base font-black text-slate-700">{needs.length}</div>
                          <div className="text-[10px] text-slate-400 font-bold">已发布</div>
                        </div>
                        <div className="w-px h-8 bg-slate-200"></div>
                        <div>
                          <div className="text-base font-black text-slate-700">{mates.length}</div>
                          <div className="text-[10px] text-slate-400 font-bold">搭子</div>
                        </div>
                      </div>
                    </div>
                  </AntdCard>

                  <div className="grid grid-cols-1 gap-2">
                    <div className="flex items-center gap-3 p-3 bg-white border border-slate-100 rounded-2xl hover:bg-slate-50 transition-colors">
                      <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 text-xs">
                        <BookOutlined />
                      </div>
                      <span className="text-xs text-slate-600 font-medium truncate">{user.major || '计算机学院'}</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-white border border-slate-100 rounded-2xl hover:bg-slate-50 transition-colors">
                      <div className="w-8 h-8 rounded-full bg-green-50 flex items-center justify-center text-green-600 text-xs">
                        <MailOutlined />
                      </div>
                      <span className="text-xs text-slate-600 font-medium truncate">
                        {isOwnProfile || user.contact ? (user.contact || '未绑定联系方式') : '申请成功后可见'}
                      </span>
                    </div>
                  </div>
                </div>
              </Col>
            </Row>
          )}
        </div>
      </AntdCard>
      
      <Tabs 
        defaultActiveKey="needs" 
        className="profile-tabs"
        items={[
          {
            key: 'needs',
            label: <span className="px-2 font-bold">学习需求</span>,
            children: (
              <div className="py-4">
                {needs.length > 0 ? (
                  <List
                    dataSource={needs}
                    renderItem={(need: StudyNeed) => (
                      <AntdCard 
                        className="mb-3 rounded-2xl border-slate-100 hover:shadow-lg transition-all cursor-pointer group" 
                        onClick={() => navigate(`/needs/${need.id}`)}
                        bodyStyle={{ padding: '16px' }}
                      >
                        <div className="flex justify-between items-center">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <Tag color={STUDY_TYPE_COLORS[need.type]} className="border-none rounded-md font-bold text-[9px] uppercase px-1.5">{need.type}</Tag>
                              <span className="text-[10px] text-slate-400 font-medium"><ClockCircleOutlined /> {need.date}</span>
                            </div>
                            <h4 className="text-sm font-bold text-slate-800 line-clamp-1 group-hover:text-blue-600 transition-colors">{need.title}</h4>
                            <div className="text-xs text-slate-400 mt-0.5">{need.course} · {need.applicantCount} 人申请</div>
                          </div>
                          <ArrowRightOutlined className="text-slate-300 ml-4 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                        </div>
                      </AntdCard>
                    )}
                  />
                ) : (
                  <Empty description="暂无公开发布的需求" className="py-10" />
                )}
              </div>
            )
          },
          {
            key: 'friends',
            label: <span className="px-2 font-bold">学习搭子</span>,
            children: (
              <div className="py-4">
                {mates.length > 0 ? (
                  <Row gutter={[12, 12]}>
                    {mates.map(mate => (
                      <Col xs={24} sm={12} key={mate.id}>
                        <AntdCard 
                          className="rounded-2xl border-slate-100 hover:shadow-lg transition-all cursor-pointer group"
                          onClick={() => navigate(`/profile/${mate.id}`)}
                          bodyStyle={{ padding: '12px' }}
                        >
                          <div className="flex items-center gap-3">
                            <Avatar size={44} src={mate.avatar} className="shadow-sm border border-slate-50" />
                            <div className="flex-1 min-w-0">
                              <div className="font-bold text-slate-800 text-sm truncate group-hover:text-blue-600 transition-colors">{mate.name}</div>
                              <div className="text-[10px] text-slate-400 truncate">{mate.major}</div>
                            </div>
                            <ArrowRightOutlined className="text-slate-200 text-xs" />
                          </div>
                        </AntdCard>
                      </Col>
                    ))}
                  </Row>
                ) : (
                  <Empty description="暂无关联的学习搭子" className="py-10" />
                )}
              </div>
            )
          }
        ]}
      />
      
      <style>{`
        .profile-tabs .ant-tabs-nav::before {
          border-bottom: 1px solid #f1f5f9;
        }
        .profile-tabs .ant-tabs-tab {
          padding: 8px 0;
          margin: 0 16px 0 0 !important;
        }
        .profile-tabs .ant-tabs-tab-btn {
          font-size: 14px;
        }
        @media (max-width: 640px) {
           .profile-tabs .ant-tabs-nav {
             padding-left: 0;
           }
        }
      `}</style>
    </div>
  );
};

export default ProfilePage;