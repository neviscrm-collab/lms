import React, { useState } from 'react';
import { Menu, Bell, Search, ChevronDown, LogOut, User, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../../stores/appStore';
import { getInitials } from '../../utils/id';

export function Topbar() {
  const { currentUser, setSidebarOpen, sidebarOpen } = useAppStore();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-5 sticky top-0 z-20">
      {/* Left */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors"
        >
          <Menu size={19} />
        </button>
        <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 w-64">
          <Search size={15} className="text-gray-400 flex-shrink-0" />
          <input
            placeholder="Search..."
            className="bg-transparent border-none outline-none text-sm text-gray-700 placeholder-gray-400 w-full"
          />
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2">
        {/* Notifications */}
        <button className="relative p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors">
          <Bell size={19} />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
        </button>

        {/* Profile dropdown */}
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-sidebar-active to-brand-blue flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
              {getInitials(currentUser?.name || 'U')}
            </div>
            <div className="text-left hidden sm:block">
              <div className="text-sm font-semibold text-gray-800 leading-tight">{currentUser?.name?.split(' ')[0]}</div>
              <div className="text-[11px] text-gray-500 capitalize leading-tight">{currentUser?.role}</div>
            </div>
            <ChevronDown size={13} className="text-gray-400 ml-0.5" />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 top-full mt-1.5 w-44 bg-white rounded-xl border border-gray-200 shadow-lg z-50 overflow-hidden animate-fade-in py-1">
              {[
                { icon: <User size={14} />, label: 'My Profile',  action: () => navigate('/settings') },
                { icon: <Settings size={14} />, label: 'Settings', action: () => navigate('/settings') },
                { icon: <LogOut size={14} />, label: 'Sign Out',   action: () => {} },
              ].map(item => (
                <button
                  key={item.label}
                  onClick={() => { setDropdownOpen(false); item.action(); }}
                  className="flex items-center gap-2.5 w-full px-3.5 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors text-left"
                >
                  <span className="text-gray-400">{item.icon}</span>
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
