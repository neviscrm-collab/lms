import React, { useState } from 'react';
import { Save, Plus, Trash2, Building, Bot, Database, Shield, Sparkles } from 'lucide-react';
import { PageHeader } from '../../components/ui/PageHeader';
import { Tabs } from '../../components/ui/Tabs';
import { useAppStore } from '../../stores/appStore';
import { db } from '../../db';
import { nanoid } from '../../utils/id';
import type { Branch } from '../../types';

function ProfileTab() {
  const { currentUser, setCurrentUser } = useAppStore();
  const [form, setForm] = useState({ name: currentUser?.name || '', email: currentUser?.email || '', phone: currentUser?.phone || '' });
  return (
    <div className="max-w-md space-y-5">
      {/* Avatar banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#1a1f36] to-[#3d4fd4] p-5 flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center text-white text-xl font-bold">
          {(currentUser?.name||'U').split(' ').map(n=>n[0]).join('').slice(0,2)}
        </div>
        <div className="text-white">
          <p className="font-semibold text-base">{currentUser?.name}</p>
          <p className="text-sm text-white/70 capitalize">{currentUser?.role} · {currentUser?.branch}</p>
        </div>
      </div>
      {[{ label: 'Full Name', key: 'name', type: 'text' }, { label: 'Email', key: 'email', type: 'email' }, { label: 'Phone', key: 'phone', type: 'tel' }].map(f => (
        <div key={f.key}>
          <label className="label">{f.label}</label>
          <input type={f.type} className="input" value={(form as any)[f.key]} onChange={e => setForm(p=>({...p,[f.key]:e.target.value}))} />
        </div>
      ))}
      <div><label className="label">Role</label><input className="input bg-gray-50" value={currentUser?.role||''} readOnly /></div>
      <button className="btn-primary" onClick={() => { if(currentUser) setCurrentUser({...currentUser,...form}); alert('Saved!'); }}>
        <Save size={14} /> Save Profile
      </button>
    </div>
  );
}

function OrgTab() {
  const { orgSettings, setOrgSettings } = useAppStore();
  const [nb, setNb] = useState({ name: '', location: '' });
  return (
    <div className="max-w-xl space-y-5">
      <div><label className="label">Organization Name</label><input className="input" value={orgSettings.name} onChange={e => setOrgSettings({ name: e.target.value })} /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label">Academic Year</label><input className="input" value={orgSettings.academicYear} onChange={e => setOrgSettings({ academicYear: e.target.value })} /></div>
        <div><label className="label">Timezone</label>
          <select className="input" value={orgSettings.timezone} onChange={e => setOrgSettings({ timezone: e.target.value })}>
            <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
            <option value="America/New_York">America/New_York (EST)</option>
            <option value="Europe/London">Europe/London (GMT)</option>
            <option value="Asia/Dubai">Asia/Dubai (GST)</option>
          </select>
        </div>
      </div>

      <div>
        <p className="text-sm font-semibold text-gray-800 mb-2">Branches <span className="text-xs font-normal text-gray-400">(Distribution Model)</span></p>
        <div className="space-y-2 mb-3">
          {orgSettings.branches.map(b => (
            <div key={b.id} className="card flex items-center gap-3 px-4 py-3">
              <Building size={14} className="text-gray-400 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800">{b.name}</p>
                <p className="text-xs text-gray-400">{b.location}</p>
              </div>
              {b.isParent ? <span className="badge-blue">Parent</span> : (
                <button onClick={() => setOrgSettings({ branches: orgSettings.branches.filter(x => x.id !== b.id) })} className="text-gray-300 hover:text-red-500"><Trash2 size={13} /></button>
              )}
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <input className="input" placeholder="Branch name" value={nb.name} onChange={e => setNb(p=>({...p,name:e.target.value}))} />
          <input className="input" placeholder="Location" value={nb.location} onChange={e => setNb(p=>({...p,location:e.target.value}))} />
          <button className="btn-primary flex-shrink-0" onClick={() => {
            if (!nb.name) return;
            setOrgSettings({ branches: [...orgSettings.branches, { id: nanoid(), name: nb.name, location: nb.location, isParent: false }] });
            setNb({ name: '', location: '' });
          }}><Plus size={14} /></button>
        </div>
      </div>
    </div>
  );
}

function AITab() {
  const { orgSettings, setOrgSettings } = useAppStore();
  const [show, setShow] = useState(false);
  return (
    <div className="max-w-md space-y-5">
      <div className="rounded-2xl bg-gradient-to-r from-[#1a1f36] to-[#8b5cf6] p-5 text-white">
        <div className="flex items-center gap-2.5 mb-2">
          <Bot size={20} /><p className="font-semibold">AI Configuration</p>
        </div>
        <p className="text-sm text-white/75">Configure your AI provider to enable real AI-powered features: auto-grading, lesson planning, and MCQ generation.</p>
      </div>
      <div><label className="label">AI Provider</label>
        <select className="input" value={orgSettings.aiProvider} onChange={e => setOrgSettings({ aiProvider: e.target.value as any })}>
          <option value="openai">OpenAI (GPT-4)</option>
          <option value="anthropic">Anthropic (Claude)</option>
          <option value="gemini">Google (Gemini)</option>
        </select>
      </div>
      <div>
        <label className="label">API Key</label>
        <div className="flex gap-2">
          <input type={show ? 'text' : 'password'} className="input flex-1" value={orgSettings.aiApiKey} onChange={e => setOrgSettings({ aiApiKey: e.target.value })} placeholder="sk-..." />
          <button className="btn-secondary flex-shrink-0 px-3" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button>
        </div>
        <p className="text-xs text-gray-400 mt-1">Stored locally in your browser. Never sent to our servers.</p>
      </div>
      <div className={`rounded-xl px-4 py-3 text-sm font-medium flex items-center gap-2 ${orgSettings.aiApiKey ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'}`}>
        <Sparkles size={14} />
        {orgSettings.aiApiKey ? 'API key configured — AI features enabled' : 'No API key — running in demo mode'}
      </div>
      <button className="btn-primary" onClick={() => alert('Settings saved!')}><Save size={14} /> Save AI Settings</button>
    </div>
  );
}

function DBTab() {
  const [confirm, setConfirm] = useState('');
  const reset = async () => {
    if (confirm !== 'RESET') return alert('Type RESET to confirm');
    await Promise.all([db.users,db.courses,db.assignments,db.submissions,db.attendance,db.syllabus,db.questionPapers,db.exams,db.practiceTests,db.calendarEvents,db.driveFiles,db.driveFolders,db.announcements,db.aiConversations,db.activityLogs].map(t=>t.clear()));
    alert('Database reset. Reload to re-seed.');
    setConfirm('');
  };
  const exportData = async () => {
    const data = { courses: await db.courses.toArray(), assignments: await db.assignments.toArray(), attendance: await db.attendance.toArray(), announcements: await db.announcements.toArray(), exportedAt: new Date().toISOString() };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
    a.download = 'zoho-lms-export.json'; a.click();
  };
  return (
    <div className="max-w-md space-y-4">
      <div className="card p-5">
        <p className="text-sm font-semibold text-gray-800 mb-1.5">Export Data</p>
        <p className="text-sm text-gray-500 mb-3">Export all your data as a JSON file for backup or migration.</p>
        <button className="btn-primary" onClick={exportData}><Database size={14} /> Export All Data</button>
      </div>
      <div className="card p-5 border-red-200">
        <p className="text-sm font-semibold text-red-600 mb-1.5 flex items-center gap-1.5"><Shield size={14} /> Danger Zone</p>
        <p className="text-sm text-gray-500 mb-3">Reset the database to empty state. This action is irreversible.</p>
        <div className="flex gap-2">
          <input className="input flex-1" placeholder='Type "RESET" to confirm' value={confirm} onChange={e => setConfirm(e.target.value)} />
          <button className="btn-danger flex-shrink-0" onClick={reset}>Reset</button>
        </div>
      </div>
    </div>
  );
}

export function SettingsPage() {
  const [tab, setTab] = useState('profile');
  return (
    <div className="animate-fade-in">
      <PageHeader title="Settings" breadcrumb={['Settings']} />
      <Tabs tabs={[{ label: 'Profile', value: 'profile' }, { label: 'Organization', value: 'org' }, { label: 'AI Configuration', value: 'ai' }, { label: 'Database', value: 'db' }]} active={tab} onChange={setTab} />
      {tab === 'profile' && <ProfileTab />}
      {tab === 'org' && <OrgTab />}
      {tab === 'ai' && <AITab />}
      {tab === 'db' && <DBTab />}
    </div>
  );
}
