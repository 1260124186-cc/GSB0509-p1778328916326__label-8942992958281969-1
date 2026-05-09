
import React from 'react';
import { 
  BookOutlined, 
  TeamOutlined, 
  RocketOutlined, 
  CoffeeOutlined, 
  ProjectOutlined,
  EnvironmentOutlined,
  ClockCircleOutlined,
  UserOutlined
} from '@ant-design/icons';
import { StudyType } from './types';

export const STUDY_TYPE_COLORS: Record<StudyType, string> = {
  [StudyType.EXAM]: 'blue',
  [StudyType.HOMEWORK]: 'green',
  [StudyType.PROJECT]: 'orange',
  [StudyType.DAILY]: 'cyan',
  [StudyType.COMPETITION]: 'volcano',
};

export const STUDY_TYPE_ICONS: Record<StudyType, React.ReactNode> = {
  [StudyType.EXAM]: <BookOutlined />,
  [StudyType.HOMEWORK]: <CoffeeOutlined />,
  [StudyType.PROJECT]: <ProjectOutlined />,
  [StudyType.DAILY]: <TeamOutlined />,
  [StudyType.COMPETITION]: <RocketOutlined />,
};

export const MOCK_COURSES = [
  '高等数学', '大学物理', '计算机程序设计', '线性代数', '数据结构与算法', 
  '操作系统', '计算机网络', '数据库原理', '软件工程', '人工智能导论',
  '宏观经济学', '微观经济学', '英语听说', '心理学概论', '艺术欣赏'
];
