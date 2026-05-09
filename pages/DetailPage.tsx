import React, { useState, useEffect } from 'react';
// Fix for react-router-dom useParams and useNavigate export errors
import * as RouterDOM from 'react-router-dom';
const { useParams, useNavigate } = RouterDOM as any;
import { Button, Tag, Avatar, Card, Space, Divider, Spin, Empty, Result, List, Input, Modal } from 'antd';
import { 
  LeftOutlined, 
  CalendarOutlined, 
  EnvironmentOutlined, 
  UsergroupAddOutlined,
  EditOutlined,
  DeleteOutlined,
  CheckCircleOutlined,
  MessageOutlined,
  UserOutlined,
  AppstoreOutlined,
  ArrowRightOutlined,
  CheckOutlined,
  CloseOutlined
} from '@ant-design/icons';
import { getNeedById, deleteNeed, applyForNeed, updateApplicantStatus } from '../services/mockData';
import { StudyNeed, NeedStatus, Applicant } from '../types';
import { STUDY_TYPE_COLORS, STUDY_TYPE_ICONS } from '../constants';
import { useAppContext } from '../context/AppContext';
import CustomModal from '../components/CustomModal';

const { TextArea } = Input;

// Fix for Result and Card signature errors
const AntdResult = Result as any;
const AntdCard = Card as any;

const DetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser, showToast } = useAppContext();
  const [need, setNeed] = useState<StudyNeed | null>(null);
  const [loading, setLoading] = useState(true);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [applyMessage, setApplyMessage] = useState('');
  const [processingApplicant, setProcessingApplicant] = useState<string | null>(null);

  useEffect(() => {
    if (id) loadDetail(id);
  }, [id]);

  const loadDetail = async (needId: string) => {
    setLoading(true);
    const data = await getNeedById(needId);
    setNeed(data || null);
    setLoading(false);
  };

  const isCreator = currentUser?.id === need?.creatorId;

  const handleDelete = async () => {
    if (!need) return;
    await deleteNeed(need.id);
    showToast('需求已成功删除', 'success');
    navigate('/needs/my');
  };

  const handleApply = async () => {
    if (!need) return;
    await applyForNeed(need.id, {
      id: Math.random().toString(),
      userId: currentUser.id,
      userName: currentUser.name,
      userAvatar: currentUser.avatar,
      applyTime: new Date().toLocaleString(),
      message: applyMessage || "我很感兴趣，一起学习吧！",
      status: 'pending'
    });
    showToast('申请成功！', 'success');
    setIsApplyModalOpen(false);
    loadDetail(need.id);
  };

  const handleUpdateApplicant = async (applicantId: string, status: Applicant['status']) => {
    if (!need) return;
    setProcessingApplicant(applicantId);
    try {
      await updateApplicantStatus(need.id, applicantId, status);
      showToast(status === 'accepted' ? '已通过该申请' : '已拒绝该申请', status === 'accepted' ? 'success' : 'info');
      loadDetail(need.id);
    } catch (err) {
      showToast('操作失败，请重试', 'error');
    } finally {
      setProcessingApplicant(null);
    }
  };

  const navigateToProfile = (userId: string) => {
    navigate(`/profile/${userId}`);
  };

  if (loading) return <div className="h-screen flex items-center justify-center"><Spin size="large" tip="加载中..." /></div>;
  if (!need) return <div className="py-20"><AntdResult status="404" title="需求不存在" subTitle="该需求可能已被发布者删除。" extra={<Button type="primary" onClick={() => navigate('/needs')}>回到浏览页</Button>} /></div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <Button 
          type="text" 
          icon={<LeftOutlined />} 
          onClick={() => navigate('/needs')}
          className="text-slate-500 hover:text-blue-600 font-medium"
        >
          返回列表
        </Button>
        <Button 
          icon={<AppstoreOutlined />}
          onClick={() => navigate('/needs/my')}
          className="rounded-xl border-slate-200 font-bold hover:text-blue-600 hover:border-blue-600 transition-all"
        >
          我的需求
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-50">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <Tag color={STUDY_TYPE_COLORS[need.type]} icon={STUDY_TYPE_ICONS[need.type]} className="rounded-md border-none px-3 py-1 font-semibold text-sm">
                {need.type}
              </Tag>
              <Tag color={need.status === NeedStatus.OPEN ? 'blue' : 'default'} className="rounded-md border-none px-2 py-0.5 font-bold uppercase text-[11px]">
                {need.status}
              </Tag>
            </div>

            <h1 className="text-3xl font-black text-slate-800 mb-6 leading-tight">{need.title}</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 bg-slate-50 rounded-2xl mb-8">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600">
                  <CalendarOutlined style={{ fontSize: '20px' }} />
                </div>
                <div>
                  <div className="text-xs text-slate-400 font-medium">学习时间</div>
                  <div className="text-slate-700 font-bold">{need.date}</div>
                  <div className="text-slate-500 text-sm">{need.startTime} - {need.endTime}</div>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center text-green-600">
                  <EnvironmentOutlined style={{ fontSize: '20px' }} />
                </div>
                <div>
                  <div className="text-xs text-slate-400 font-medium">学习地点</div>
                  <div className="text-slate-700 font-bold">{need.location === '其他' ? need.customLocation : need.location}</div>
                  <div className="text-slate-500 text-sm">{need.location === '其他' ? '自定义地点' : '校园场所'}</div>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center text-orange-600">
                  <CheckCircleOutlined style={{ fontSize: '20px' }} />
                </div>
                <div>
                  <div className="text-xs text-slate-400 font-medium">关联课程</div>
                  <div className="text-slate-700 font-bold">{need.course}</div>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center text-purple-600">
                  <UsergroupAddOutlined style={{ fontSize: '20px' }} />
                </div>
                <div>
                  <div className="text-xs text-slate-400 font-medium">申请人数</div>
                  <div className="text-slate-700 font-bold">{need.applicantCount} / {need.maxPartners}</div>
                </div>
              </div>
            </div>

            <div className="prose prose-slate max-w-none mb-10">
              <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                <div className="w-1.5 h-6 bg-blue-600 rounded-full"></div>
                详细描述
              </h3>
              <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">
                {need.description}
              </p>
            </div>

            <div className="mt-12 p-6 bg-slate-50 rounded-2xl border border-dashed border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-slate-500 text-sm">想要查看你发布或申请的所有需求吗？</div>
              <Button 
                type="link" 
                icon={<ArrowRightOutlined />} 
                onClick={() => navigate('/needs/my')}
                className="font-bold flex items-center gap-1"
              >
                前往我的需求
              </Button>
            </div>
          </div>

          {/* Applicants List (Only for creator) */}
          {isCreator && (
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-50">
              <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center justify-between">
                <span>申请者列表 ({need.applicantCount})</span>
              </h3>
              {need.applicants && need.applicants.length > 0 ? (
                <List
                  itemLayout="horizontal"
                  dataSource={need.applicants}
                  renderItem={(applicant: Applicant) => (
                    <List.Item 
                      actions={[
                        applicant.status === 'pending' ? (
                          <Space key="actions">
                            <Button 
                              type="primary" 
                              size="small" 
                              icon={<CheckOutlined />}
                              className="bg-green-600 rounded-lg hover:bg-green-700"
                              loading={processingApplicant === applicant.id}
                              onClick={() => handleUpdateApplicant(applicant.id, 'accepted')}
                            >
                              通过
                            </Button>
                            <Button 
                              danger 
                              size="small" 
                              icon={<CloseOutlined />}
                              className="rounded-lg"
                              loading={processingApplicant === applicant.id}
                              onClick={() => handleUpdateApplicant(applicant.id, 'rejected')}
                            >
                              拒绝
                            </Button>
                          </Space>
                        ) : (
                          <Tag key="status" color={applicant.status === 'accepted' ? 'success' : 'error'}>
                            {applicant.status === 'accepted' ? '已通过' : '已拒绝'}
                          </Tag>
                        )
                      ]}
                      className="border-b border-slate-50 last:border-none hover:bg-slate-50/50 p-4 rounded-xl transition-colors"
                    >
                      <List.Item.Meta
                        avatar={
                          <Avatar 
                            src={applicant.userAvatar} 
                            className="cursor-pointer border-2 border-white shadow-sm"
                            onClick={() => navigateToProfile(applicant.userId)} 
                          />
                        }
                        title={
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-700 cursor-pointer hover:text-blue-600" onClick={() => navigateToProfile(applicant.userId)}>
                              {applicant.userName}
                            </span>
                          </div>
                        }
                        description={
                          <div>
                            <div className="text-xs text-slate-400 mb-1">{applicant.applyTime}</div>
                            <div className="text-slate-600 bg-slate-50 p-3 rounded-xl text-sm italic relative">
                              <span className="absolute -top-1 -left-1 text-slate-200">"</span>
                              {applicant.message}
                              <span className="absolute -bottom-1 -right-1 text-slate-200">"</span>
                            </div>
                          </div>
                        }
                      />
                    </List.Item>
                  )}
                />
              ) : (
                <Empty description="暂无申请者，耐心等等吧~" className="py-10" />
              )}
            </div>
          )}
        </div>

        {/* Sidebar / Action Area */}
        <div className="space-y-6">
          <AntdCard className="rounded-3xl shadow-sm border-slate-50 overflow-hidden">
            <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6">发布者信息</h4>
            <div className="flex items-center gap-4 mb-6">
              <Avatar 
                size={64} 
                src={need.creatorAvatar} 
                className="border-4 border-blue-50 cursor-pointer" 
                onClick={() => navigateToProfile(need.creatorId)}
              />
              <div>
                <div 
                  className="text-lg font-bold text-slate-800 cursor-pointer hover:text-blue-600"
                  onClick={() => navigateToProfile(need.creatorId)}
                >
                  {need.creatorName}
                </div>
                <div className="text-sm text-slate-500">计算机学院 · 大三</div>
              </div>
            </div>
            <div className="space-y-3">
              <Button 
                block 
                icon={<UserOutlined />} 
                className="h-11 rounded-xl font-medium"
                onClick={() => navigateToProfile(need.creatorId)}
              >
                查看主页
              </Button>
            </div>
          </AntdCard>

          <AntdCard className="rounded-3xl shadow-lg border-none bg-slate-900 text-white p-2 overflow-hidden">
            <div className="p-4">
              <div className="text-slate-400 text-[10px] uppercase tracking-widest mb-1 font-bold">需求当前状态</div>
              <div className="text-xl font-black mb-6">{need.status}</div>
              
              <div className="space-y-3">
                {isCreator ? (
                  <>
                    <Button 
                      block 
                      type="primary" 
                      size="large" 
                      icon={<EditOutlined />} 
                      onClick={() => navigate(`/needs/edit/${need.id}`)}
                      className="h-12 rounded-xl bg-blue-600 border-none font-bold"
                    >
                      编辑需求
                    </Button>
                    <Button 
                      block 
                      danger 
                      size="large" 
                      icon={<DeleteOutlined />} 
                      onClick={() => setIsDeleteModalOpen(true)}
                      className="h-12 rounded-xl font-bold bg-white/5 border-none hover:bg-red-500 transition-colors"
                    >
                      删除需求
                    </Button>
                  </>
                ) : (
                  <Button 
                    block 
                    type="primary" 
                    size="large" 
                    icon={<CheckCircleOutlined />} 
                    disabled={need.status !== NeedStatus.OPEN}
                    onClick={() => setIsApplyModalOpen(true)}
                    className="h-14 rounded-2xl bg-blue-500 hover:bg-blue-600 border-none text-lg font-black shadow-xl shadow-blue-500/30 mb-4"
                  >
                    {need.status === NeedStatus.OPEN ? '立即申请加入' : '已停止招募'}
                  </Button>
                )}
                
                <Button 
                  block 
                  ghost
                  size="large" 
                  icon={<AppstoreOutlined />} 
                  onClick={() => navigate('/needs/my')}
                  className="h-12 rounded-xl font-bold border-white/20 text-white hover:border-blue-500 hover:text-blue-500 transition-all"
                >
                  我的需求
                </Button>
              </div>
            </div>
          </AntdCard>
        </div>
      </div>

      {/* Modals */}
      <CustomModal
        isOpen={isApplyModalOpen}
        onClose={() => setIsApplyModalOpen(false)}
        title="确认申请"
        footer={[
          <Button key="cancel" onClick={() => setIsApplyModalOpen(false)}>再想想</Button>,
          <Button key="confirm" type="primary" onClick={handleApply} className="bg-blue-600">确认申请</Button>
        ]}
      >
        <p className="text-slate-600 mb-4">确定要申请加入 "{need.title}" 的学习计划吗？</p>
        <TextArea 
          rows={4} 
          placeholder="写一句话介绍下自己，增加通过概率..." 
          className="rounded-xl"
          value={applyMessage}
          onChange={(e) => setApplyMessage(e.target.value)}
        />
      </CustomModal>

      <CustomModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="删除确认"
        footer={[
          <Button key="cancel" onClick={() => setIsDeleteModalOpen(false)}>取消</Button>,
          <Button key="confirm" danger type="primary" onClick={handleDelete}>确认删除</Button>
        ]}
      >
        <p className="text-slate-600 font-medium">删除后数据无法恢复，确定要删除这个需求吗？</p>
      </CustomModal>
    </div>
  );
};

export default DetailPage;