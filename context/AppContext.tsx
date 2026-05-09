
import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';
import { User, ToastMessage } from '../types';

interface AppContextType {
  currentUser: User | null;
  toasts: ToastMessage[];
  showToast: (text: string, type?: ToastMessage['type']) => void;
  removeToast: (id: string) => void;
  login: (user: User) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // 同步初始化，防止 PrivateRoute 在刷新时闪跳
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem('study_mate_user');
    if (savedUser) {
      try {
        return JSON.parse(savedUser);
      } catch (e) {
        return null;
      }
    }
    return null;
  });
  
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const login = useCallback((user: User) => {
    setCurrentUser(user);
    localStorage.setItem('study_mate_user', JSON.stringify(user));
  }, []);

  const logout = useCallback(() => {
    setCurrentUser(null);
    localStorage.removeItem('study_mate_user');
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const showToast = useCallback((text: string, type: ToastMessage['type'] = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, text, type }]);
    setTimeout(() => removeToast(id), 3500);
  }, [removeToast]);

  return (
    <AppContext.Provider value={{ 
      currentUser, 
      toasts, 
      showToast, 
      removeToast, 
      login, 
      logout,
      isAuthenticated: !!currentUser
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within an AppProvider');
  return context;
};
