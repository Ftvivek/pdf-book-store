// src/components/TabBar.tsx
import React from 'react';
import type { Page } from '../types';
import { HomeIcon, MagnifyingGlassIcon, BookmarkSquareIcon, Cog6ToothIcon } from './Icons';

interface TabBarProps {
  activePage: Page;
  setPage: (page: Page) => void;
  isAdmin: boolean;
  // We no longer need the isAdmin prop here
}

const TabBar: React.FC<TabBarProps> = ({ activePage, setPage }) => {
  // The navItems array is now the same for everyone
  const navItems = [
    { page: 'Home' as Page, label: 'Home', icon: HomeIcon },
    { page: 'Search' as Page, label: 'Search', icon: MagnifyingGlassIcon },
    { page: 'Library' as Page, label: 'Library', icon: BookmarkSquareIcon },
    { page: 'Settings' as Page, label: 'Settings', icon: Cog6ToothIcon },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-gray-800 border-t border-gray-700 flex justify-around">
      {navItems.map(item => (
        <button
          key={item.label}
          onClick={() => setPage(item.page)}
          className={`flex flex-col items-center justify-center w-full pt-2 pb-1 transition-colors duration-200 ${activePage === item.page ? 'text-indigo-400' : 'text-gray-400 hover:text-white'}`}
        >
          <item.icon className="h-6 w-6 mb-1" />
          <span className="text-xs font-medium">{item.label}</span>
        </button>
      ))}
    </nav>
  );
};

export default TabBar;