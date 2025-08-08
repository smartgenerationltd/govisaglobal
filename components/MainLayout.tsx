import React, { useState, useCallback } from 'react';
import { Sidebar, SidebarItem } from './Sidebar';
import { HomeIcon, ChatBubbleLeftRightIcon, CheckCircleIcon, MapIcon, BookOpenIcon, GlobeAltIcon } from './Icons';
import Chat from './Chat';
import CountryInfo from './CountryInfo';
import Checklist from './Checklist';
import EmbassyLocator from './EmbassyLocator';
import Resources from './Resources';
import Home from './Home';
import AdminPanel from './AdminPanel';
import { VisaInfo } from '../types';
import { useAuth } from '../contexts/AuthContext';

type View = 'home' | 'chat' | 'country-info' | 'checklist' | 'embassy-locator' | 'resources' | 'admin';

export default function MainLayout() {
  const [activeView, setActiveView] = useState<View>('home');
  const [generatedVisaInfo, setGeneratedVisaInfo] = useState<VisaInfo | null>(null);
  const { user, users, logout, upgradeToPremium } = useAuth();

  const handleVisaInfoGenerated = useCallback((info: VisaInfo) => {
    setGeneratedVisaInfo(info);
    setActiveView('checklist');
  }, []);

  const renderView = () => {
    switch (activeView) {
      case 'home':
        return <Home onGetStarted={() => setActiveView('chat')} />;
      case 'chat':
        return <Chat onVisaInfoGenerated={handleVisaInfoGenerated} />;
      case 'country-info':
        return <CountryInfo />;
      case 'checklist':
        return <Checklist visaInfo={generatedVisaInfo} />;
      case 'embassy-locator':
        return <EmbassyLocator />;
      case 'resources':
        return <Resources />;
      case 'admin':
        return <AdminPanel users={users} currentUser={user} />;
      default:
        return <Home onGetStarted={() => setActiveView('chat')} />;
    }
  };

  return (
    <div className="flex h-screen bg-sky-100 font-sans">
      <Sidebar
        onLogout={logout}
        user={user}
        onUpgrade={upgradeToPremium}
      >
        <SidebarItem icon={<HomeIcon />} text="Home" active={activeView === 'home'} onClick={() => setActiveView('home')} />
        <SidebarItem icon={<ChatBubbleLeftRightIcon />} text="Smart Q&A" active={activeView === 'chat'} onClick={() => setActiveView('chat')} />
        <SidebarItem icon={<GlobeAltIcon />} text="Visa Requirements" active={activeView === 'country-info'} onClick={() => setActiveView('country-info')} />
        <SidebarItem icon={<CheckCircleIcon />} text="Visa Checklist" active={activeView === 'checklist'} onClick={() => setActiveView('checklist')} />
        <SidebarItem icon={<MapIcon />} text="Embassy Locator" active={activeView === 'embassy-locator'} onClick={() => setActiveView('embassy-locator')} />
        <SidebarItem icon={<BookOpenIcon />} text="Resources" active={activeView === 'resources'} onClick={() => setActiveView('resources')} />
      </Sidebar>
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto relative">
        {user?.role === 'admin' && (
            <button
                onClick={() => setActiveView('admin')}
                className="absolute top-6 right-8 bg-indigo-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-indigo-700 transition-colors z-20 shadow-lg"
            >
                Admin Panel
            </button>
        )}
        {renderView()}
      </main>
    </div>
  );
}