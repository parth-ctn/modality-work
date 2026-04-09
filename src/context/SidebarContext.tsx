import React, { createContext, useState, useContext } from 'react';

// Import ReactNode with a type-only import
import type { ReactNode } from 'react';

// Define types for the context
interface SidebarContextType {
  isOpen: boolean;
  toggleSidebar: () => void;
}

// Create the Sidebar Context
const SidebarContext = createContext<SidebarContextType | undefined>(undefined);

// Create a provider component
interface SidebarProviderProps {
  children: ReactNode; // ReactNode is used here as the type for children
}

export const SidebarProvider: React.FC<SidebarProviderProps> = ({ children }) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const toggleSidebar = () => {
    setIsOpen((prevState) => !prevState);
  };

  return (
    <SidebarContext.Provider value={{ isOpen, toggleSidebar }}>
      {children}
    </SidebarContext.Provider>
  );
};

// Create a custom hook to use the Sidebar context
export const useSidebar = (): SidebarContextType => {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error('useSidebar must be used within a SidebarProvider');
  }
  return context;
};
