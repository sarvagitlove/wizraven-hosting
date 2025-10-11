import { useState } from 'react';
import { cn } from '@/lib/utils';

interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-gray-900 transition-transform duration-300',
          !sidebarOpen && '-translate-x-full'
        )}
      >
        {/* Sidebar content will go here */}
      </aside>

      {/* Main content */}
      <main
        className={cn(
          'flex-1 overflow-hidden transition-all duration-300',
          sidebarOpen ? 'pl-72' : 'pl-0'
        )}
      >
        {children}
      </main>
    </div>
  );
}