import React, { createContext, useContext, useState, useEffect } from 'react';
import { Smartphone, Monitor } from 'lucide-react';

interface DeviceViewContextType {
  isMobileView: boolean;
  toggleDeviceView: () => void;
  setMobileView: (isMobile: boolean) => void;
  isAutoDetect: boolean;
  setIsAutoDetect: (auto: boolean) => void;
}

const DeviceViewContext = createContext<DeviceViewContextType>({
  isMobileView: false,
  toggleDeviceView: () => {},
  setMobileView: () => {},
  isAutoDetect: true,
  setIsAutoDetect: () => {}
});

export const DeviceViewProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isMobileView, setIsMobileView] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth < 768;
    }
    return false;
  });
  const [isAutoDetect, setIsAutoDetect] = useState<boolean>(true);

  useEffect(() => {
    const handleResize = () => {
      if (isAutoDetect) {
        setIsMobileView(window.innerWidth < 768);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isAutoDetect]);

  const toggleDeviceView = () => {
    setIsAutoDetect(false);
    setIsMobileView(prev => !prev);
  };

  const setMobileView = (isMobile: boolean) => {
    setIsAutoDetect(false);
    setIsMobileView(isMobile);
  };

  return (
    <DeviceViewContext.Provider value={{
      isMobileView,
      toggleDeviceView,
      setMobileView,
      isAutoDetect,
      setIsAutoDetect
    }}>
      {children}
    </DeviceViewContext.Provider>
  );
};

export const useDeviceView = () => useContext(DeviceViewContext);
