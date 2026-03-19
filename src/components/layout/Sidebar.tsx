import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Home, BookOpen, Calendar, HardDrive, Megaphone,
  Bot, Settings, ChevronDown, ChevronRight,
  GraduationCap, ClipboardList, UserCheck, FileText,
  HelpCircle, Award, FlaskConical, X,
} from 'lucide-react';
import { useAppStore } from '../../stores/appStore';

interface NavItem {
  label: string;
  icon: React.ReactNode;
  path?: string;
  children?: NavItem[];
}

const navItems: NavItem[] = [
  { label: 'Home', icon: <Home size={17} />, path: '/' },
  {
    label: 'Academics', icon: <GraduationCap size={17} />,
    children: [
      { label: 'Courses',       icon: <BookOpen size={15} />,    path: '/academics/courses' },
      { label: 'Assignments',   icon: <ClipboardList size={15} />, path: '/academics/assignments' },
      { label: 'Attendance',    icon: <UserCheck size={15} />,   path: '/academics/attendance' },
      { label: 'Syllabus',      icon: <FileText size={15} />,    path: '/academics/syllabus' },
      { label: 'Question Paper',icon: <HelpCircle size={15} />,  path: '/academics/question-paper' },
      { label: 'Exams',         icon: <Award size={15} />,       path: '/academics/exams' },
      { label: 'Practice Tests',icon: <FlaskConical size={15} />,path: '/academics/practice-tests' },
    ],
  },
  {
    label: 'Non-Academics', icon: <Calendar size={17} />,
    children: [
      { label: 'Calendar',      icon: <Calendar size={15} />,    path: '/non-academics/calendar' },
      { label: 'Drive',         icon: <HardDrive size={15} />,   path: '/non-academics/drive' },
      { label: 'Announcements', icon: <Megaphone size={15} />,   path: '/non-academics/announcements' },
    ],
  },
  { label: 'AI Assistant', icon: <Bot size={17} />, path: '/ai-assistant' },
  { label: 'Settings',     icon: <Settings size={17} />, path: '/settings' },
];

function NavGroup({ item }: { item: NavItem }) {
  const [open, setOpen] = useState(true);
  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className="nav-link w-full justify-between"
      >
        <span className="flex items-center gap-3">
          {item.icon}
          <span>{item.label}</span>
        </span>
        {open
          ? <ChevronDown size={13} className="opacity-60" />
          : <ChevronRight size={13} className="opacity-60" />}
      </button>
      {open && (
        <div className="pl-3 mt-0.5 space-y-0.5">
          {item.children?.map(child => (
            <NavLink
              key={child.path}
              to={child.path!}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              {child.icon}
              <span>{child.label}</span>
            </NavLink>
          ))}
        </div>
      )}
    </div>
  );
}

export function Sidebar() {
  const { sidebarOpen, setSidebarOpen, orgSettings } = useAppStore();
  if (!sidebarOpen) return null;

  return (
    <>
      {/* Mobile overlay */}
      <div
        className="fixed inset-0 bg-black/50 z-30 md:hidden"
        onClick={() => setSidebarOpen(false)}
      />

      <aside className="fixed left-0 top-0 bottom-0 z-40 w-60 bg-sidebar-bg flex flex-col overflow-y-auto">
        {/* Logo */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-white/[0.08]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sidebar-active to-brand-blue flex items-center justify-center text-white font-bold text-base flex-shrink-0">
              Z
            </div>
            <div>
              <div className="text-white font-semibold text-sm leading-tight">Zoho Classes</div>
              <div className="text-sidebar-text text-[11px] leading-tight truncate max-w-[120px]">
                {orgSettings.name.split(' ').slice(0, 2).join(' ')}
              </div>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="md:hidden text-sidebar-text hover:text-white transition-colors p-1"
          >
            <X size={16} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2 py-3 space-y-0.5">
          {navItems.map(item =>
            item.children ? (
              <NavGroup key={item.label} item={item} />
            ) : (
              <NavLink
                key={item.path}
                to={item.path!}
                end
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            )
          )}
        </nav>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-white/[0.08] text-[11px] text-gray-600 space-y-0.5">
          <div>AY: {orgSettings.academicYear}</div>
          <div className="truncate">{orgSettings.branches.find(b => b.id === orgSettings.currentBranch)?.name}</div>
        </div>
      </aside>
    </>
  );
}
