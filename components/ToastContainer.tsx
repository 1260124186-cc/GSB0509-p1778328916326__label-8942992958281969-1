
import React from 'react';
import { useAppContext } from '../context/AppContext';
import { 
  CheckCircleFilled, 
  CloseCircleFilled, 
  InfoCircleFilled 
} from '@ant-design/icons';

const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useAppContext();

  return (
    <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-3 pointer-events-none">
      {toasts.map(toast => (
        <div
          key={toast.id}
          className={`
            toast-enter flex items-center p-4 min-w-[280px] bg-white rounded-xl shadow-2xl border-l-4 pointer-events-auto
            ${toast.type === 'success' ? 'border-green-500' : toast.type === 'error' ? 'border-red-500' : 'border-blue-500'}
          `}
          onClick={() => removeToast(toast.id)}
        >
          <div className="mr-3 text-lg">
            {toast.type === 'success' && <CheckCircleFilled className="text-green-500" />}
            {toast.type === 'error' && <CloseCircleFilled className="text-red-500" />}
            {toast.type === 'info' && <InfoCircleFilled className="text-blue-500" />}
          </div>
          <div className="flex-1 font-medium text-slate-700">{toast.text}</div>
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;
