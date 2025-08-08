import React, { ReactNode } from 'react';
import { GlobeAltIcon, LifebuoyIcon, LogoutIcon } from './Icons';
import { User } from '../types';

interface SidebarProps {
  children: ReactNode;
  onLogout: () => void;
  onUpgrade: () => void;
  user: User | null;
}

export const Sidebar = ({ children, onLogout, onUpgrade, user }: SidebarProps) => {
  return (
    <aside className="w-64 bg-green-800 text-gray-200 p-4 flex flex-col shadow-lg">
      <div className="text-2xl font-bold text-white mb-8 flex items-center">
        <GlobeAltIcon className="h-8 w-8" />
        <span className="ml-2">GoVisaGlobal</span>
      </div>
      <nav className="flex-1">
        <ul>{children}</ul>
      </nav>
      <div className="mt-auto">
        {user?.role === 'standard' && (
          <div className="px-1">
            <div className="p-3 my-2 rounded-lg bg-green-700 text-center">
              <p className="text-sm text-green-200 font-bold">Credits Remaining</p>
              <p className="text-2xl font-bold text-white">{user.credits}</p>
            </div>
            <button
              onClick={onUpgrade}
              className="w-full bg-gradient-to-r from-amber-400 to-yellow-500 text-white font-bold py-2.5 px-4 rounded-lg hover:from-amber-500 hover:to-yellow-600 transition-all duration-300 transform hover:scale-105 shadow-lg mb-4 flex items-center justify-center"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              Upgrade to Premium
            </button>
          </div>
        )}
        <SidebarItem icon={<LifebuoyIcon />} text="Support" />
        <SidebarItem icon={<LogoutIcon />} text="Sign Out" onClick={onLogout} />
      </div>
    </aside>
  );
};

interface SidebarItemProps {
  icon: ReactNode;
  text: string;
  active?: boolean;
  onClick?: () => void;
}

export const SidebarItem = ({ icon, text, active = false, onClick }: SidebarItemProps) => {
  return (
    <li
      className={`
        flex items-center p-3 my-2 rounded-lg cursor-pointer transition-colors duration-200
        ${active ? 'bg-sky-600 text-white' : 'hover:bg-green-700'}
      `}
      onClick={onClick}
    >
      {icon}
      <span className="ml-4 font-bold">{text}</span>
    </li>
  );
};
