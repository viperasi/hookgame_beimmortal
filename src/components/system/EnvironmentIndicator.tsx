import React, { useEffect, useState } from 'react';
import { checkTauriAvailability } from '../../utils/tauri';

interface EnvironmentStatus {
  available: boolean;
  message: string;
}

const EnvironmentIndicator: React.FC = () => {
  const [envStatus, setEnvStatus] = useState<EnvironmentStatus | null>(null);
  const [showIndicator, setShowIndicator] = useState(false);

  useEffect(() => {
    const status = checkTauriAvailability();
    setEnvStatus(status);
    
    // Show indicator for 5 seconds if running in web environment
    if (!status.available) {
      setShowIndicator(true);
      const timer = setTimeout(() => {
        setShowIndicator(false);
      }, 5000);
      
      return () => clearTimeout(timer);
    }
  }, []);

  if (!envStatus || !showIndicator) {
    return null;
  }

  return (
    <div className="fixed top-4 right-4 z-50 max-w-sm">
      <div className={`p-3 rounded-lg shadow-lg border ${
        envStatus.available 
          ? 'bg-green-50 border-green-200 text-green-800'
          : 'bg-yellow-50 border-yellow-200 text-yellow-800'
      }`}>
        <div className="flex items-center space-x-2">
          <div className={`w-2 h-2 rounded-full ${
            envStatus.available ? 'bg-green-500' : 'bg-yellow-500'
          }`} />
          <span className="text-sm font-medium">
            {envStatus.available ? '桌面应用模式' : '网页浏览器模式'}
          </span>
        </div>
        <p className="text-xs mt-1 opacity-75">
          {envStatus.message}
        </p>
        {!envStatus.available && (
          <p className="text-xs mt-1 opacity-75">
            某些功能可能受限，建议使用桌面应用获得完整体验
          </p>
        )}
      </div>
    </div>
  );
};

export default EnvironmentIndicator;