import { useState, useEffect } from 'react';
import {
  ChevronDown,
  MessageSquare,
  HelpCircle,
  Lightbulb,
  Book,
  Users,
  PlusCircle,
  Menu,
} from 'lucide-react';
import { cn, getLocalStorage, setLocalStorage } from '@/lib/utils';

interface SidebarItem {
  id: string;
  title: string;
  icon: React.ReactNode;
  children?: { id: string; title: string }[];
}

export default function Sidebar() {
  const [expanded, setExpanded] = useState<string[]>([]);
  const [visitorCount, setVisitorCount] = useState<number>(0);

  // Load expanded state from localStorage
  useEffect(() => {
    const savedExpanded = getLocalStorage('sidebarExpanded', []);
    setExpanded(savedExpanded);
  }, []);

  // Save expanded state to localStorage
  useEffect(() => {
    setLocalStorage('sidebarExpanded', expanded);
  }, [expanded]);

  const sidebarItems: SidebarItem[] = [
    {
      id: 'chat',
      title: 'Chat',
      icon: <MessageSquare className="h-5 w-5" />,
      children: [
        { id: 'new-chat', title: 'New Chat' },
        { id: 'previous-chats', title: 'Previous Chats' },
      ],
    },
    {
      id: 'support',
      title: 'Support',
      icon: <HelpCircle className="h-5 w-5" />,
      children: [
        { id: 'create-question', title: 'Create Question' },
        { id: 'browse-questions', title: 'Browse Questions' },
      ],
    },
    {
      id: 'features',
      title: 'Feature Requests',
      icon: <Lightbulb className="h-5 w-5" />,
      children: [
        { id: 'new-request', title: 'New Request' },
        { id: 'browse-requests', title: 'Browse Requests' },
      ],
    },
    {
      id: 'docs',
      title: 'Documentation',
      icon: <Book className="h-5 w-5" />,
      children: [
        { id: 'getting-started', title: 'Getting Started' },
      ],
    },
    {
      id: 'users',
      title: 'User View',
      icon: <Users className="h-5 w-5" />,
    },
  ];

  const toggleExpand = (id: string) => {
    setExpanded(prev => 
      prev.includes(id)
        ? prev.filter(item => item !== id)
        : [...prev, id]
    );
  };

  return (
    <div className="flex h-full flex-col bg-gray-900 text-gray-200">
      {/* Header */}
      <div className="flex h-16 items-center justify-between px-4 py-3">
        <h1 className="text-xl font-bold">Wizraven</h1>
        <button className="p-2 hover:bg-gray-800 rounded-lg">
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* New Item Button */}
      <button className="mx-4 my-3 flex items-center gap-2 rounded-lg border border-gray-700 px-3 py-2 hover:bg-gray-800">
        <PlusCircle className="h-5 w-5" />
        <span>New Chat</span>
      </button>

      {/* Navigation Items */}
      <nav className="flex-1 space-y-1 px-3 py-2">
        {sidebarItems.map(item => (
          <div key={item.id} className="space-y-1">
            <button
              onClick={() => toggleExpand(item.id)}
              className={cn(
                'flex w-full items-center justify-between rounded-lg px-3 py-2',
                'hover:bg-gray-800 transition-colors',
                expanded.includes(item.id) && 'bg-gray-800'
              )}
            >
              <div className="flex items-center gap-3">
                {item.icon}
                <span>{item.title}</span>
              </div>
              {item.children && (
                <ChevronDown
                  className={cn(
                    'h-4 w-4 transition-transform',
                    expanded.includes(item.id) && 'rotate-180'
                  )}
                />
              )}
            </button>

            {item.children && expanded.includes(item.id) && (
              <div className="ml-9 space-y-1">
                {item.children.map(child => (
                  <button
                    key={child.id}
                    className="flex w-full items-center rounded-lg px-3 py-2 hover:bg-gray-800"
                  >
                    {child.title}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="mt-auto border-t border-gray-800 p-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-400">
            Visitors: {visitorCount}
          </span>
          <div className="space-x-2">
            <button className="rounded-lg px-3 py-1 text-sm hover:bg-gray-800">
              Login
            </button>
            <button className="rounded-lg bg-blue-600 px-3 py-1 text-sm hover:bg-blue-700">
              Sign Up
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}