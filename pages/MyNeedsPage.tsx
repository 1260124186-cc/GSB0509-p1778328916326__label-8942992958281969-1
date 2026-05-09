import React, { useState, useEffect } from 'react';
import { Tabs, List, Tag, Button, Empty, Avatar, Spin, Dropdown, MenuProps } from 'antd';
import { 
  EllipsisOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  EyeOutlined,
  CheckOutlined,
  ClockCircleOutlined
} from '@ant-design/icons';
// Fix for react-router-dom useNavigate export error
import * as RouterDOM from 'react-router-dom';
const { useNavigate } = RouterDOM as any;
import { getNeeds, updateNeedStatus, deleteNeed } from '../services/mockData';
import { StudyNeed, NeedStatus } from '../types';
import { useAppContext } from '../context/AppContext';

const MyNeedsPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, showToast } = useAppContext();
  const [needs, setNeeds] = useState<StudyNeed[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMyNeeds();
  }, []);

  const loadMyNeeds = async () => {
    setLoading(true);
    const all = await getNeeds();
    setNeeds(all.filter(n => n.creatorId === currentUser.id));
    setLoading(false);
  };

  const handleStatusChange = async (id: string, status: NeedStatus) => {
    await updateNeedStatus(id, status);
    showToast(`状态已更新为: ${status}`, 'success');
    loadMyNeeds();
  };

  const handleDelete = async (id: string) => {
    await deleteNeed(id);
    showToast('删除成功', 'info');
    loadMyNeeds();
  };

  const renderNeedItem = (need: StudyNeed) => {
    const items: MenuProps['items'] = [
      { key: 'view', label: '查看详情', icon: <EyeOutlined />, onClick: () => navigate(`/needs/${need.id}`) },
      { key: 'edit', label: '编辑', icon: <EditOutlined />, onClick: () => navigate(`/needs/edit/${need.id}`) },
      { type: 'divider' },
      { 
        key: 'status_open', 
        label: '标记为进行中', 
        icon: <ClockCircleOutlined />, 
        disabled: need.status === NeedStatus.OPEN,
        onClick: () => handleStatusChange(need.id, NeedStatus.OPEN)
      },
      { 
        key: 'status_matched', 
        label: '标记为已匹配', 
        icon: <CheckOutlined />, 
        disabled: need.status === NeedStatus.MATCHED,
        onClick: () => handleStatusChange(need.id, NeedStatus.MATCHED)
      },
      { 
        key: 'status_done', 
        label: '标记为已完成', 
        icon: <CheckOutlined />, 
        disabled: need.status === NeedStatus.COMPLETED,
        onClick: () => handleStatusChange(need.id, NeedStatus.COMPLETED)
      },
      { type: 'divider' },
      { key: 'delete', label: '删除', icon: <DeleteOutlined />, danger: true, onClick: () => handleDelete(need.id) },
    ];

    return (
      <div className="bg-white p-6 rounded-2xl mb-4 border border-slate-100 hover:shadow-md transition-shadow flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <Tag color={need.status === NeedStatus.OPEN ? 'blue' : 'default'} className="rounded-md border-none font-bold text-[10px] uppercase">
              {need.status}
            </Tag>
            <span className="text-slate-400 text-xs">{need.createdAt} 发布</span>
          </div>
          <h3 className="text-lg font-bold text-slate-800 mb-1">{need.title}</h3>
          <div className="flex flex-wrap gap-4 text-sm text-slate-500">
            <span>课程: <span className="font-semibold text-blue-600">{need.course}</span></span>
            <span>地点: {need.location}</span>
            <span>申请: <span className="text-blue-500 font-bold">{need.applicantCount} 人</span></span>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <Button onClick={() => navigate(`/needs/${need.id}`)} className="rounded-xl border-slate-200">管理申请者</Button>
          <Dropdown menu={{ items }} placement="bottomRight">
            <Button icon={<EllipsisOutlined />} className="rounded-xl border-slate-200" />
          </Dropdown>
        </div>
      </div>
    );
  };

  // 定义统一的空状态 locale 配置
  const emptyLocale = { 
    emptyText: <Empty description="还没有发布过需求" className="py-20" /> 
  };

  const tabItems = [
    { 
      key: 'all', 
      label: '全部需求', 
      children: (
        <List
          dataSource={needs}
          renderItem={renderNeedItem}
          locale={emptyLocale}
        />
      )
    },
    { 
      key: 'opening', 
      label: '进行中', 
      children: (
        <List
          dataSource={needs.filter(n => n.status === NeedStatus.OPEN)}
          renderItem={renderNeedItem}
          locale={emptyLocale}
        />
      )
    },
    { 
      key: 'completed', 
      label: '已完成/已匹配', 
      children: (
        <List
          dataSource={needs.filter(n => n.status !== NeedStatus.OPEN)}
          renderItem={renderNeedItem}
          locale={emptyLocale}
        />
      )
    }
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-black text-slate-800">我的需求管理</h1>
          <p className="text-slate-500">管理你发布的学习搭子招募信息</p>
        </div>
        <Button 
          type="primary" 
          onClick={() => navigate('/needs/create')}
          className="rounded-xl h-11 px-6 font-bold bg-blue-600 shadow-lg shadow-blue-500/20"
        >
          发布新需求
        </Button>
      </div>

      <div className="bg-white p-2 rounded-3xl shadow-sm border border-slate-50 overflow-hidden">
        <Tabs 
          defaultActiveKey="all" 
          items={tabItems} 
          className="px-6 pb-6"
          size="large"
          indicator={{ size: (origin) => origin - 20, align: 'center' }}
        />
      </div>

      {loading && <div className="py-20 text-center"><Spin /></div>}
    </div>
  );
};

export default MyNeedsPage;