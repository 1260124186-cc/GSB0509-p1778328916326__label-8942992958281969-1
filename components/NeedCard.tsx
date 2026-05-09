import React from 'react';
import { Tag, Avatar, Button } from 'antd';
import { 
  EnvironmentOutlined, 
  ClockCircleOutlined, 
  UsergroupAddOutlined 
} from '@ant-design/icons';
import { StudyNeed, NeedStatus } from '../types';
import { STUDY_TYPE_COLORS, STUDY_TYPE_ICONS } from '../constants';
// Fix for react-router-dom useNavigate export error
import * as RouterDOM from 'react-router-dom';
const { useNavigate } = RouterDOM as any;
import { useAppContext } from '../context/AppContext';

interface NeedCardProps {
  need: StudyNeed;
  onQuickApply?: (e: React.MouseEvent, id: string) => void;
}

const NeedCard: React.FC<NeedCardProps> = ({ need, onQuickApply }) => {
  const navigate = useNavigate();
  const { currentUser } = useAppContext();

  const handleCardClick = () => {
    navigate(`/needs/${need.id}`);
  };

  const isCreator = currentUser.id === need.creatorId;

  const getStatusColor = (status: NeedStatus) => {
    switch(status) {
      case NeedStatus.OPEN: return 'processing';
      case NeedStatus.MATCHED: return 'warning';
      case NeedStatus.COMPLETED: return 'default';
      default: return 'default';
    }
  };

  return (
    <div 
      onClick={handleCardClick}
      className="group bg-white rounded-2xl p-5 shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-100 cursor-pointer flex flex-col h-full"
    >
      <div className="flex justify-between items-start mb-3">
        <Tag color={STUDY_TYPE_COLORS[need.type]} icon={STUDY_TYPE_ICONS[need.type]} className="rounded-md px-2 py-0.5 font-medium border-none">
          {need.type}
        </Tag>
        <Tag color={getStatusColor(need.status)} className="rounded-md border-none m-0 uppercase text-[10px] font-bold">
          {need.status}
        </Tag>
      </div>

      <h3 className="text-lg font-bold text-slate-800 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
        {need.title}
      </h3>
      
      <div className="flex items-center gap-2 mb-4 text-slate-500 text-sm">
        <span className="font-semibold text-blue-500">{need.course}</span>
      </div>

      <div className="space-y-2 mb-6 flex-1">
        <div className="flex items-center gap-2 text-slate-500 text-sm">
          <ClockCircleOutlined />
          <span>{need.date} {need.startTime}-{need.endTime}</span>
        </div>
        <div className="flex items-center gap-2 text-slate-500 text-sm">
          <EnvironmentOutlined />
          <span className="truncate">{need.location === '其他' ? need.customLocation : need.location}</span>
        </div>
        <div className="flex items-center gap-2 text-slate-500 text-sm">
          <UsergroupAddOutlined />
          <span>当前 {need.applicantCount} 人申请 / 期望 {need.maxPartners} 人</span>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Avatar size="small" src={need.creatorAvatar} />
          <span className="text-xs font-medium text-slate-600">{need.creatorName} {isCreator && <Tag color="blue" className="scale-75 origin-left ml-1">我的</Tag>}</span>
        </div>
        
        {!isCreator && (
          <Button 
            type="primary" 
            size="small"
            shape="round"
            className="bg-blue-600 hover:bg-blue-700 shadow-sm"
            onClick={(e) => {
              e.stopPropagation();
              onQuickApply?.(e, need.id);
            }}
            disabled={need.status !== NeedStatus.OPEN}
          >
            快速申请
          </Button>
        )}
        
        {isCreator && (
           <Button 
            size="small"
            shape="round"
            className="text-blue-600 border-blue-100 hover:bg-blue-50"
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/needs/${need.id}`);
            }}
          >
            管理申请
          </Button>
        )}
      </div>
    </div>
  );
};

export default NeedCard;