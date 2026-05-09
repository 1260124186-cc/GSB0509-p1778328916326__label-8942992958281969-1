
import { StudyNeed, StudyType, LocationType, NeedStatus, Applicant, User } from '../types';

const INITIAL_USERS: User[] = [
  {
    id: 'user_admin',
    name: '系统管理员',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
    major: '计算机科学',
    school: '清华大学',
    year: '大三',
    bio: '你好，我是管理员。账号：admin，密码：admin123',
    contact: 'admin_study',
    interests: ['算法', '架构设计']
  },
  {
    id: 'user_1',
    name: '张三 (我)',
    avatar: 'https://picsum.photos/seed/me/100/100',
    major: '计算机科学与技术',
    school: '清华大学',
    year: '大三',
    bio: '热爱编程，正在努力备考中。希望能找到志同道合的小伙伴！',
    contact: 'zhangsan_study',
    interests: ['算法', '前端开发', '高数']
  },
  {
    id: 'user_2',
    name: '李四',
    avatar: 'https://picsum.photos/seed/user2/100/100',
    major: '软件工程',
    school: '清华大学',
    year: '大二',
    bio: '比较擅长后端开发，Python/Java。'
  }
];

// Mock credentials storage
const MOCK_CREDENTIALS: Record<string, string> = {
  'admin': 'admin123'
};

const INITIAL_NEEDS: StudyNeed[] = [
  {
    id: '1',
    title: '高数下册期末复习，坐标图书馆三楼',
    course: '高等数学',
    type: StudyType.EXAM,
    date: '2024-06-15',
    startTime: '14:00',
    endTime: '17:00',
    location: LocationType.LIBRARY,
    description: '主要复习多元函数微积分部分，希望找个同样在备考的同学一起刷真题。',
    maxPartners: 3,
    creatorId: 'user_1',
    creatorName: '张三 (我)',
    creatorAvatar: 'https://picsum.photos/seed/me/100/100',
    status: NeedStatus.OPEN,
    createdAt: '2024-06-01 10:00',
    applicantCount: 2,
    applicants: [
      { id: 'app_1', userId: 'user_2', userName: '李四', userAvatar: 'https://picsum.photos/seed/user2/100/100', applyTime: '2024-06-01 12:00', message: '我也在复习高数，带我一个！', status: 'accepted' }
    ]
  },
  {
    id: '2',
    title: '计算机网络课程大作业，组队做Web服务器',
    course: '计算机网络',
    type: StudyType.PROJECT,
    date: '2024-06-20',
    startTime: '19:00',
    endTime: '21:30',
    location: LocationType.ONLINE,
    description: '需要用到C++，目前已经有大致思路，缺1-2名队友。',
    maxPartners: 2,
    creatorId: 'user_admin',
    creatorName: '管理员',
    creatorAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
    status: NeedStatus.OPEN,
    createdAt: '2024-06-02 09:00',
    applicantCount: 0
  }
];

let mockNeeds: StudyNeed[] = [...INITIAL_NEEDS];
let mockUsers: User[] = [...INITIAL_USERS];

export const getNeeds = async () => {
  return new Promise<StudyNeed[]>((resolve) => {
    setTimeout(() => resolve([...mockNeeds]), 500);
  });
};

export const getNeedsByUserId = async (userId: string) => {
  return new Promise<StudyNeed[]>((resolve) => {
    const userNeeds = mockNeeds.filter(n => n.creatorId === userId);
    setTimeout(() => resolve(userNeeds), 300);
  });
};

export const getStudyMatesByUserId = async (userId: string) => {
  return new Promise<User[]>((resolve) => {
    const mateIds = new Set<string>();
    mockNeeds.forEach(need => {
      if (need.creatorId === userId) {
        need.applicants?.forEach(app => {
          if (app.status === 'accepted') mateIds.add(app.userId);
        });
      } else {
        const myApp = need.applicants?.find(app => app.userId === userId && app.status === 'accepted');
        if (myApp) mateIds.add(need.creatorId);
      }
    });
    const mates = mockUsers.filter(u => mateIds.has(u.id));
    setTimeout(() => resolve(mates), 400);
  });
};

export const getNeedById = async (id: string) => {
  return new Promise<StudyNeed | undefined>((resolve) => {
    const need = mockNeeds.find(n => n.id === id);
    setTimeout(() => resolve(need), 300);
  });
};

export const createNeed = async (need: Partial<StudyNeed>) => {
  const newNeed: StudyNeed = {
    ...need as StudyNeed,
    id: Math.random().toString(36).substr(2, 9),
    createdAt: new Date().toLocaleString(),
    applicantCount: 0,
    status: NeedStatus.OPEN
  };
  mockNeeds = [newNeed, ...mockNeeds];
  return new Promise<StudyNeed>((resolve) => {
    setTimeout(() => resolve(newNeed), 800);
  });
};

export const updateNeed = async (id: string, updates: Partial<StudyNeed>) => {
  mockNeeds = mockNeeds.map(n => n.id === id ? { ...n, ...updates } : n);
  const updated = mockNeeds.find(n => n.id === id);
  return new Promise<StudyNeed>((resolve) => {
    setTimeout(() => resolve(updated!), 500);
  });
};

export const deleteNeed = async (id: string) => {
  mockNeeds = mockNeeds.filter(n => n.id !== id);
  return new Promise<void>((resolve) => {
    setTimeout(resolve, 300);
  });
};

export const updateNeedStatus = async (id: string, status: NeedStatus) => {
  mockNeeds = mockNeeds.map(n => n.id === id ? { ...n, status } : n);
  return new Promise<void>((resolve) => {
    setTimeout(resolve, 300);
  });
};

export const applyForNeed = async (id: string, applicant: Applicant) => {
  mockNeeds = mockNeeds.map(n => {
    if (n.id === id) {
      const applicants = n.applicants || [];
      return { 
        ...n, 
        applicants: [...applicants, applicant],
        applicantCount: n.applicantCount + 1
      };
    }
    return n;
  });
  return new Promise<void>((resolve) => {
    setTimeout(resolve, 500);
  });
};

export const updateApplicantStatus = async (needId: string, applicantId: string, status: Applicant['status']) => {
  mockNeeds = mockNeeds.map(n => {
    if (n.id === needId && n.applicants) {
      return {
        ...n,
        applicants: n.applicants.map(a => a.id === applicantId ? { ...a, status } : a)
      };
    }
    return n;
  });
  return new Promise<void>((resolve) => {
    setTimeout(resolve, 300);
  });
};

export const getUserById = async (id: string) => {
  return new Promise<User | undefined>((resolve) => {
    const user = mockUsers.find(u => u.id === id);
    setTimeout(() => resolve(user), 300);
  });
};

export const updateUserProfile = async (id: string, updates: Partial<User>) => {
  mockUsers = mockUsers.map(u => u.id === id ? { ...u, ...updates } : u);
  const updated = mockUsers.find(u => u.id === id);
  return new Promise<User>((resolve) => {
    setTimeout(() => resolve(updated!), 500);
  });
};

// --- AUTH SERVICES ---

export const loginUser = async (username: string, password: string): Promise<User | null> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      if (MOCK_CREDENTIALS[username] === password) {
        // Find user by name (matching username for simple mock)
        let user = mockUsers.find(u => u.id === `user_${username}` || u.name.includes(username));
        if (!user) {
            // fallback for admin
            user = mockUsers.find(u => u.id === 'user_admin');
        }
        resolve(user || null);
      } else {
        resolve(null);
      }
    }, 1000);
  });
};

export const registerUser = async (username: string, password: string, name: string): Promise<User> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const userId = `user_${username}`;
      const newUser: User = {
        id: userId,
        name: name,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
        school: '清华大学',
        major: '待完善',
        year: '大一',
        bio: '这位同学刚加入，还没有写简介。',
      };
      mockUsers.push(newUser);
      MOCK_CREDENTIALS[username] = password;
      resolve(newUser);
    }, 1000);
  });
};
