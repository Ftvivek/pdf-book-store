// src/components/Header.tsx
import React from 'react';
import type { Page, User } from '../types'; // Import User type

interface HeaderProps {
  page: Page;
  pageTitle: string;
  user: User | null; // Pass the entire user object
}

const Header: React.FC<HeaderProps> = ({ page, pageTitle, user }) => {
  // If the user is on the Home page and we have their data, show a welcome message.
  // Otherwise, show the standard page title.
  const displayTitle = (page === 'Home' && user) 
    ? `Welcome, ${user.username}!` 
    : pageTitle;

  return (
    <header className="p-4 border-b border-gray-700 sticky top-0 bg-gray-900 z-10">
      <h1 className="text-xl font-bold text-white text-center">{displayTitle}</h1>
    </header>
  );
};

export default Header;