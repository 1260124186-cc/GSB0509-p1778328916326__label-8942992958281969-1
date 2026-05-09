
export enum StudyType {
  EXAM = '考试复习',
  HOMEWORK = '作业讨论',
  PROJECT = '项目合作',
  DAILY = '日常自习',
  COMPETITION = '竞赛准备'
}

export enum LocationType {
  ONLINE = '线上',
  LIBRARY = '图书馆',
  CLASSROOM = '教学楼教室',
  OTHER = '其他'
}

export enum NeedStatus {
  OPEN = '进行中',
  MATCHED = '已匹配',
  COMPLETED = '已完成'
}

export interface User {
  id: string;
  name: string;
  avatar: string;
  major?: string;
  school?: string;
  year?: string;
  bio?: string;
  interests?: string[];
  contact?: string;
}

export interface Applicant {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  applyTime: string;
  message: string;
  status: 'pending' | 'accepted' | 'rejected';
}

export interface StudyNeed {
  id: string;
  title: string;
  course: string;
  type: StudyType;
  date: string;
  startTime: string;
  endTime: string;
  location: LocationType;
  customLocation?: string;
  description: string;
  maxPartners: number;
  creatorId: string;
  creatorName: string;
  creatorAvatar: string;
  status: NeedStatus;
  createdAt: string;
  applicantCount: number;
  applicants?: Applicant[];
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}
