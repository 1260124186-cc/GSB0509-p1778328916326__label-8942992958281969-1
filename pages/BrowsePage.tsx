import React, { useState, useEffect, useMemo } from 'react';
import { Input, Select, Button, Empty, Skeleton, Row, Col, FloatButton } from 'antd';
import { 
  SearchOutlined, 
  FilterOutlined, 
  PlusOutlined,
  ArrowUpOutlined,
  CalendarOutlined,
  EnvironmentOutlined
} from '@ant-design/icons';
// Fix for react-router-dom useNavigate export error
import * as RouterDOM from 'react-router-dom';
const { useNavigate } = RouterDOM as any;
import { getNeeds, applyForNeed } from '../services/mockData';
import { StudyNeed, StudyType, NeedStatus, LocationType, Applicant } from '../types';
import NeedCard from '../components/NeedCard';
import { useAppContext } from '../context/AppContext';
import CustomModal from '../components/CustomModal';
import dayjs from 'dayjs';

const { Option } = Select;

const BrowsePage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast, currentUser } = useAppContext();
  const [needs, setNeeds] = useState<StudyNeed[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<StudyType[]>([]);
  const [filterStatus, setFilterStatus] = useState<NeedStatus[]>([]);
  const [filterLocation, setFilterLocation] = useState<LocationType[]>([]);
  const [sortBy, setSortBy] = useState('newest');

  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [applyingId, setApplyingId] = useState<string | null>(null);
  const [applyMessage, setApplyMessage] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);

  useEffect(() => {
    loadNeeds();
  }, []);

  const loadNeeds = async () => {
    setLoading(true);
    const data = await getNeeds();
    setNeeds(data);
    setLoading(false);
  };

  const filteredNeeds = useMemo(() => {
    return needs
      .filter(n => {
        const matchSearch = n.title.toLowerCase().includes(search.toLowerCase()) || 
                            n.course.toLowerCase().includes(search.toLowerCase());
        const matchType = filterType.length === 0 || filterType.includes(n.type);
        const matchStatus = filterStatus.length === 0 || filterStatus.includes(n.status);
        const matchLocation = filterLocation.length === 0 || filterLocation.includes(n.location);
        return matchSearch && matchType && matchStatus && matchLocation;
      })
      .sort((a, b) => {
        if (sortBy === 'newest') {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        if (sortBy === 'most_applied') {
          return b.applicantCount - a.applicantCount;
        }
        if (sortBy === 'soonest_start') {
          const timeA = dayjs(`${a.date} ${a.startTime}`).valueOf();
          const timeB = dayjs(`${b.date} ${b.startTime}`).valueOf();
          // 仅比较未来的或当天的，已过期的排最后
          const now = dayjs().valueOf();
          if (timeA < now && timeB < now) return timeB - timeA; // 两个都过期，按时间倒序
          if (timeA < now) return 1; // a 过期，b 没过期，a 往后排
          if (timeB < now) return -1; // b 过期，a 没过期，b 往后排
          return timeA - timeB; // 两个都没过期，按时间升序
        }
        return 0;
      });
  }, [needs, search, filterType, filterStatus, filterLocation, sortBy]);

  const handleQuickApply = (e: React.MouseEvent, id: string) => {
    setApplyingId(id);
    setIsApplyModalOpen(true);
  };

  const submitApply = async () => {
    if (!applyingId) return;
    
    setSubmitLoading(true);
    try {
      const applicant: Applicant = {
        id: Math.random().toString(36).substr(2, 9),
        userId: currentUser.id,
        userName: currentUser.name,
        userAvatar: currentUser.avatar,
        applyTime: new Date().toLocaleString(),
        message: applyMessage || "我对这个学习需求很感兴趣，希望能一起努力！",
        status: 'pending'
      };

      await applyForNeed(applyingId, applicant);
      
      showToast('申请已成功提交，请等待发布者联系！', 'success');
      setIsApplyModalOpen(false);
      setApplyMessage('');
      
      // 局部重新加载数据以展示最新的申请人数
      const updatedData = await getNeeds();
      setNeeds(updatedData);
    } catch (error) {
      showToast('申请提交失败，请重试', 'error');
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Search and Filters */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 mb-8 space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Input 
              prefix={<SearchOutlined className="text-slate-400" />} 
              placeholder="搜索课程、标题..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="h-12 rounded-xl bg-slate-50 border-none text-base"
            />
          </div>
          <Button 
            type="primary" 
            size="large" 
            icon={<PlusOutlined />}
            onClick={() => navigate('/needs/create')}
            className="h-12 rounded-xl bg-blue-600 hover:bg-blue-700 px-8 font-bold hidden md:flex items-center"
          >
            发布需求
          </Button>
        </div>
        
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <div className="flex items-center gap-2">
            <FilterOutlined className="text-slate-400" />
            <span className="text-sm font-medium text-slate-500">筛选:</span>
          </div>
          
          <Select
            mode="multiple"
            placeholder="学习类型"
            style={{ minWidth: '130px' }}
            className="custom-select"
            onChange={setFilterType}
            allowClear
          >
            {Object.values(StudyType).map(val => (
              <Option key={val} value={val}>{val}</Option>
            ))}
          </Select>

          <Select
            mode="multiple"
            placeholder="地点"
            style={{ minWidth: '120px' }}
            onChange={setFilterLocation}
            allowClear
          >
            {Object.values(LocationType).map(val => (
              <Option key={val} value={val}>{val}</Option>
            ))}
          </Select>

          <Select
            mode="multiple"
            placeholder="状态"
            style={{ minWidth: '110px' }}
            onChange={setFilterStatus}
            allowClear
          >
            {Object.values(NeedStatus).map(val => (
              <Option key={val} value={val}>{val}</Option>
            ))}
          </Select>

          <div className="h-6 w-px bg-slate-200 mx-2 hidden sm:block"></div>

          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-slate-500">排序:</span>
            <Select
              defaultValue="newest"
              style={{ width: '130px' }}
              onChange={setSortBy}
            >
              <Option value="newest">最新发布</Option>
              <Option value="soonest_start">最近开始时间</Option>
              <Option value="most_applied">最多申请</Option>
            </Select>
          </div>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <Row gutter={[24, 24]}>
          {[1, 2, 3, 4, 5, 6].map(i => (
            <Col xs={24} sm={12} lg={8} key={i}>
              <div className="bg-white p-6 rounded-2xl h-[300px]">
                <Skeleton active avatar paragraph={{ rows: 4 }} />
              </div>
            </Col>
          ))}
        </Row>
      ) : filteredNeeds.length > 0 ? (
        <Row gutter={[24, 24]}>
          {filteredNeeds.map(need => (
            <Col xs={24} sm={12} lg={8} key={need.id}>
              <NeedCard need={need} onQuickApply={handleQuickApply} />
            </Col>
          ))}
        </Row>
      ) : (
        <Empty 
          image={Empty.PRESENTED_IMAGE_SIMPLE} 
          description={<span className="text-slate-400">暂无符合条件的需求</span>}
          className="py-20"
        />
      )}

      {/* Floating Action Button for mobile */}
      <div className="md:hidden">
        <FloatButton 
          icon={<PlusOutlined />} 
          type="primary" 
          onClick={() => navigate('/needs/create')} 
          style={{ bottom: 100, right: 24, width: 56, height: 56 }}
        />
      </div>
      <FloatButton.BackTop visibilityHeight={400} icon={<ArrowUpOutlined />} />

      {/* Quick Apply Modal */}
      <CustomModal
        isOpen={isApplyModalOpen}
        onClose={() => setIsApplyModalOpen(false)}
        title="提交申请"
        footer={[
          <Button key="cancel" onClick={() => setIsApplyModalOpen(false)}>取消</Button>,
          <Button 
            key="submit" 
            type="primary" 
            onClick={submitApply} 
            loading={submitLoading}
            className="bg-blue-600"
          >
            确定申请
          </Button>
        ]}
      >
        <div className="space-y-4">
          <p className="text-slate-600">确定要申请这个学习搭子需求吗？申请后发布者将能看到你的个人信息并与你取得联系。</p>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">给对方留言 (可选)</label>
            <Input.TextArea 
              placeholder="比如你的优势或者想聊的重点..." 
              rows={3} 
              className="rounded-xl"
              value={applyMessage}
              onChange={e => setApplyMessage(e.target.value)}
            />
          </div>
        </div>
      </CustomModal>
    </div>
  );
};

export default BrowsePage;