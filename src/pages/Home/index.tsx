import React, { useEffect, useState } from 'react';
import {
  Users, BookOpen, ClipboardList, UserCheck,
  Bell, Bot, Lightbulb, Calendar,
  ChevronRight, Activity, TrendingUp,
} from 'lucide-react';
import { StatCard } from '../../components/ui/StatCard';
import { db } from '../../db';
import { formatDateTime, formatDate } from '../../utils/id';
import type { Announcement, ActivityLog, CalendarEvent } from '../../types';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../../stores/appStore';

export function HomePage() {
  const navigate = useNavigate();
  const { currentUser, orgSettings } = useAppStore();
  const [stats, setStats] = useState({ students: 0, teachers: 0, courses: 0, assignments: 0 });
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);

  useEffect(() => {
    async function load() {
      const [students, teachers, courses, assignments, anns, acts, evts] = await Promise.all([
        db.users.where('role').equals('student').count(),
        db.users.where('role').equals('teacher').count(),
        db.courses.count(),
        db.assignments.count(),
        db.announcements.orderBy('createdAt').reverse().limit(3).toArray(),
        db.activityLogs.orderBy('timestamp').reverse().limit(6).toArray(),
        db.calendarEvents.orderBy('date').limit(5).toArray(),
      ]);
      setStats({ students, teachers, courses, assignments });
      setAnnouncements(anns);
      setActivities(acts);
      setEvents(evts);
    }
    load();
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';
  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div className="animate-fade-in space-y-6">
      {/* Hero banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#1a1f36] to-[#3d4fd4] px-7 py-6 text-white">
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <p className="text-sm text-white/70 mb-0.5">{greeting}, {currentUser?.name?.split(' ')[0]}!</p>
            <h2 className="text-xl font-bold mb-1">{orgSettings.name}</h2>
            <p className="text-sm text-white/60">{today}</p>
          </div>
          <button
            onClick={() => navigate('/ai-assistant')}
            className="flex items-center gap-2 bg-white/15 hover:bg-white/25 border border-white/20 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            <Bot size={15} /> AI Assistant
          </button>
        </div>
        {/* Decorative */}
        <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-white/[0.04]" />
        <div className="absolute right-16 -bottom-12 w-28 h-28 rounded-full bg-white/[0.04]" />
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Students"    value={stats.students}    icon={<Users size={20} />}       color="bg-blue-50"   iconColor="text-blue-600"   trend={{ value: 12, up: true }} />
        <StatCard label="Teachers"    value={stats.teachers}    icon={<UserCheck size={20} />}   color="bg-emerald-50" iconColor="text-emerald-600" trend={{ value: 5,  up: true }} />
        <StatCard label="Courses"     value={stats.courses}     icon={<BookOpen size={20} />}    color="bg-purple-50" iconColor="text-purple-600" trend={{ value: 8,  up: true }} />
        <StatCard label="Assignments" value={stats.assignments} icon={<ClipboardList size={20} />} color="bg-amber-50"  iconColor="text-amber-600"  trend={{ value: 3,  up: false }} />
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Announcements */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <Bell size={15} className="text-amber-500" /> Announcements
            </h3>
            <button
              onClick={() => navigate('/non-academics/announcements')}
              className="text-xs text-brand-blue flex items-center gap-0.5 hover:underline"
            >
              View all <ChevronRight size={12} />
            </button>
          </div>
          <div className="space-y-3">
            {announcements.map((ann, i) => (
              <div key={ann.id} className={`pb-3 ${i < announcements.length - 1 ? 'border-b border-gray-50' : ''}`}>
                <div className="flex items-start gap-2">
                  {ann.pinned && (
                    <span className="mt-0.5 flex-shrink-0 text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 px-1.5 py-0.5 rounded">PIN</span>
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-800 leading-snug truncate">{ann.title}</p>
                    <p className="text-xs text-gray-400 mt-0.5 line-clamp-2 leading-snug">{ann.content}</p>
                    <p className="text-[11px] text-gray-300 mt-1">{ann.authorName} · {formatDateTime(ann.createdAt)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Activity feed */}
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2 mb-4">
            <Activity size={15} className="text-brand-blue" /> Recent Activity
          </h3>
          <div className="space-y-3">
            {activities.map(act => (
              <div key={act.id} className="flex gap-2.5">
                <div className="w-1.5 h-1.5 rounded-full bg-brand-blue flex-shrink-0 mt-1.5" />
                <div className="min-w-0">
                  <p className="text-sm text-gray-700 leading-snug">
                    <span className="font-medium">{act.userName}</span> {act.action}
                  </p>
                  <p className="text-[11px] text-gray-400 mt-0.5">{formatDateTime(act.timestamp)} · {act.module}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Upcoming events */}
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2 mb-4">
              <Calendar size={15} className="text-purple-600" /> Upcoming Events
            </h3>
            <div className="space-y-2.5">
              {events.map(ev => (
                <div key={ev.id} className="flex items-center gap-2.5">
                  <div className="w-0.5 self-stretch rounded-full flex-shrink-0" style={{ background: ev.color || '#1a73e8' }} />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{ev.title}</p>
                    <p className="text-xs text-gray-400">{formatDate(ev.date)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AI Tools */}
          <div className="card p-5 bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-100">
            <h3 className="text-sm font-semibold text-blue-900 flex items-center gap-2 mb-3">
              <Bot size={15} /> AI Tools
            </h3>
            {[
              { icon: <Lightbulb size={14} />, label: 'Teaching Tips',   desc: 'AI-powered strategies',    color: 'text-amber-500' },
              { icon: <BookOpen size={14} />,  label: 'Lesson Planner',  desc: 'Auto-generate lesson plans', color: 'text-emerald-600' },
              { icon: <ClipboardList size={14} />, label: 'MCQ Generator', desc: 'Create quiz questions',   color: 'text-purple-600' },
            ].map(tool => (
              <button
                key={tool.label}
                onClick={() => navigate('/ai-assistant')}
                className="flex items-center gap-2.5 w-full py-2 border-b border-blue-100 last:border-0 hover:bg-white/50 transition-colors rounded-lg px-1"
              >
                <span className={tool.color}>{tool.icon}</span>
                <div className="text-left min-w-0">
                  <p className="text-xs font-medium text-gray-800">{tool.label}</p>
                  <p className="text-[11px] text-gray-500">{tool.desc}</p>
                </div>
                <ChevronRight size={12} className="text-gray-300 ml-auto" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
