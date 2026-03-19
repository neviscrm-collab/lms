import React, { useEffect, useState } from 'react';
import { Plus, Megaphone, Heart, MessageCircle, Pin, Trash2 } from 'lucide-react';
import { PageHeader } from '../../../components/ui/PageHeader';
import { Modal } from '../../../components/ui/Modal';
import { db } from '../../../db';
import { nanoid, formatDateTime, getInitials } from '../../../utils/id';
import type { Announcement } from '../../../types';
import { useAppStore } from '../../../stores/appStore';

const AVATAR_COLORS = ['bg-blue-500','bg-emerald-500','bg-purple-500','bg-amber-500','bg-red-500'];

function AnnouncementCard({ ann, onLike, onDelete }: { ann: Announcement; onLike: () => void; onDelete: () => void }) {
  const color = AVATAR_COLORS[ann.authorName.length % AVATAR_COLORS.length];
  const audienceBadge: Record<string, string> = { all: 'badge-blue', students: 'badge-green', teachers: 'badge-purple', parents: 'badge-orange' };

  return (
    <div className="card p-5 animate-fade-in">
      <div className="flex gap-3">
        {/* Avatar */}
        <div className={`w-10 h-10 rounded-full ${color} text-white flex items-center justify-center text-sm font-semibold flex-shrink-0`}>
          {getInitials(ann.authorName)}
        </div>
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-start justify-between gap-2 mb-1">
            <div className="flex items-center flex-wrap gap-1.5">
              <span className="text-sm font-semibold text-gray-800">{ann.authorName}</span>
              {ann.pinned && <span className="text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 px-1.5 py-0.5 rounded">PINNED</span>}
              <span className={audienceBadge[ann.targetAudience] || 'badge-gray'}>{ann.targetAudience}</span>
            </div>
            <button onClick={onDelete} className="text-gray-300 hover:text-red-500 transition-colors p-1 flex-shrink-0"><Trash2 size={13} /></button>
          </div>
          <p className="text-[11px] text-gray-400 mb-2">{formatDateTime(ann.createdAt)}</p>

          {/* Content */}
          <h3 className="text-sm font-semibold text-gray-900 mb-1.5">{ann.title}</h3>
          <p className="text-sm text-gray-600 leading-relaxed">{ann.content}</p>

          {/* Actions */}
          <div className="flex items-center gap-4 mt-3 pt-3 border-t border-gray-50">
            <button onClick={onLike} className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-red-500 transition-colors">
              <Heart size={14} className="text-red-400" /> {ann.likes} Likes
            </button>
            <button className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-brand-blue transition-colors">
              <MessageCircle size={14} className="text-brand-blue" /> {ann.comments.length} Comments
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AnnouncementsPage() {
  const { currentUser } = useAppStore();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [filter, setFilter] = useState<'all' | 'students' | 'teachers' | 'parents'>('all');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', content: '', targetAudience: 'all' as const, pinned: false });

  const load = () => db.announcements.orderBy('createdAt').reverse().toArray().then(setAnnouncements);
  useEffect(() => { load(); }, []);

  const create = async () => {
    if (!form.title || !form.content) return;
    await db.announcements.add({ id: nanoid(), ...form, authorId: currentUser?.id || 'admin', authorName: currentUser?.name || 'Admin', likes: 0, comments: [], createdAt: new Date().toISOString() });
    setShowForm(false); setForm({ title: '', content: '', targetAudience: 'all', pinned: false }); load();
  };

  const filtered = filter === 'all' ? announcements : announcements.filter(a => a.targetAudience === filter || a.targetAudience === 'all');
  const pinned  = filtered.filter(a => a.pinned);
  const regular = filtered.filter(a => !a.pinned);

  return (
    <div className="animate-fade-in">
      <PageHeader title="Announcements" breadcrumb={['Non-Academics', 'Announcements']}
        actions={<button className="btn-primary" onClick={() => setShowForm(true)}><Plus size={15} /> New Announcement</button>}
      />

      {/* Filter tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-lg p-1 mb-5 w-fit">
        {(['all','students','teachers','parents'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)} className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-all capitalize ${filter===f?'bg-white text-gray-900 shadow-sm':'text-gray-500 hover:text-gray-700'}`}>{f}</button>
        ))}
      </div>

      <div className="max-w-2xl space-y-3">
        {pinned.length > 0 && (
          <div className="flex items-center gap-2 text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">
            <Pin size={11} /> Pinned
          </div>
        )}
        {[...pinned, ...regular].map(ann => (
          <AnnouncementCard key={ann.id} ann={ann}
            onLike={async () => { await db.announcements.update(ann.id, { likes: ann.likes+1 }); load(); }}
            onDelete={async () => { if(confirm('Delete?')) { await db.announcements.delete(ann.id); load(); } }}
          />
        ))}
        {filtered.length === 0 && (
          <div className="card py-14 text-center text-sm text-gray-400">No announcements found</div>
        )}
      </div>

      {showForm && (
        <Modal open title="New Announcement" onClose={() => setShowForm(false)}
          footer={<>
            <button className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            <button className="btn-primary" onClick={create}><Megaphone size={14} /> Post</button>
          </>}
        >
          <div className="space-y-4">
            <div><label className="label">Title</label><input className="input" value={form.title} onChange={e => setForm(f=>({...f,title:e.target.value}))} /></div>
            <div><label className="label">Content</label><textarea className="input resize-none" rows={4} value={form.content} onChange={e => setForm(f=>({...f,content:e.target.value}))} placeholder="Write your announcement..." /></div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Audience</label>
                <select className="input" value={form.targetAudience} onChange={e => setForm(f=>({...f,targetAudience:e.target.value as any}))}>
                  <option value="all">All</option><option value="students">Students</option><option value="teachers">Teachers</option><option value="parents">Parents</option>
                </select>
              </div>
              <div className="flex items-end pb-2">
                <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-700">
                  <input type="checkbox" checked={form.pinned} onChange={e => setForm(f=>({...f,pinned:e.target.checked}))} className="rounded text-brand-blue" />
                  Pin announcement
                </label>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
