import React, { createContext, useContext, useState } from 'react';

type ViewKey = 'chat' | 'support' | 'feature' | 'docs';

const ViewContext = createContext<{ view: ViewKey; setView: (v: ViewKey) => void } | undefined>(undefined);

export const ViewProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [view, setView] = useState<ViewKey>('chat');
  return <ViewContext.Provider value={{ view, setView }}>{children}</ViewContext.Provider>;
};

export const useView = () => {
  const ctx = useContext(ViewContext);
  if (!ctx) throw new Error('useView must be used within ViewProvider');
  return ctx;
};
