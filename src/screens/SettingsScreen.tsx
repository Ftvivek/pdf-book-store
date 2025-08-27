// src/screens/SettingsScreen.tsx
import React from 'react';
import type { Page, User } from '../types';
import { CloudArrowUpIcon, ArrowLeftOnRectangleIcon, QuestionMarkCircleIcon } from '../components/Icons';

interface SettingsScreenProps {
  setPage: (page: Page) => void;
  onLogout: () => void;
  user: User | null;
}

const SettingsScreen: React.FC<SettingsScreenProps> = ({ setPage, onLogout, user }) => {
  return (
    <div className="p-4 text-white pb-24">
      <div className="space-y-2">
        {/* Admin Panel button is unchanged */}
        {user?.isAdmin && (
          <button
            onClick={() => setPage('Admin')}
            className="w-full flex items-center p-4 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors"
          >
            <CloudArrowUpIcon className="h-6 w-6 mr-4" />
            <span className="font-semibold">Admin Panel</span>
          </button>
        )}
        
        {/* V--- CHANGE THIS BUTTON'S ONCLICK HANDLER ---V */}
        <button
          onClick={() => setPage('ContactUs')} // Change this from alert(...) to setPage('ContactUs')
          className="w-full flex items-center p-4 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors"
        >
          <QuestionMarkCircleIcon className="h-6 w-6 mr-4" />
          <span className="font-semibold">Contact Us</span>
        </button>
        
        {/* Logout button is unchanged */}
        <button
          onClick={onLogout}
          className="w-full flex items-center p-4 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors text-red-400"
        >
          <ArrowLeftOnRectangleIcon className="h-6 w-6 mr-4" />
          <span className="font-semibold">Logout</span>
        </button>
      </div>
    </div>
  );
};

export default SettingsScreen;