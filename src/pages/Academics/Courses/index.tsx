import React, { useEffect, useState } from 'react';
import { Plus, BookOpen, Users, Video, MoreVertical, Search, Edit2, Trash2, Eye } from 'lucide-react';
import { PageHeader } from '../../../components/ui/PageHeader';
import { Modal } from '../../../components/ui/Modal';
import { Badge } from '../../../components/ui/Badge';
import { EmptyState } from '../../../components/ui/EmptyState';
import { db } from '../../../db';
import { nanoid, formatDate } from '../../../utils/id';
import type { Course } from '../../../types';

const SUBJECTS = ['Mathematics','Physics','Chemistry','Biology','English','History','Geography','Computer Science'];
const GRADES   = ['Grade 6','Grade 7','Grade 8','Grade 9','Grade 10','Grade 11','Grade 12'];
const ACCENT_COLORS = ['#2563eb','#059669','#7c3aed','#d97706','#dc2626','#0891b2','#ea580c'];
const ACCENT_BG     = ['bg-blue-50','bg-emerald-50','bg-purple-50','bg-amber-50','bg-red-50','bg-cyan-50','bg-orange-50'];
const ACCENT_TEXT   = ['text-blue-600','text-emerald-600','text-purple-600','text-amber-600','text-red-600','text-cyan-600','text-orange-600'];
const ACCENT_BORDER = ['border-blue-200','border-emerald-200','border-purple-200','border-amber-200','border-red-200','border-cyan-200','border-orange-200'];

function CourseCard({ course, onEdit, onDelete, onView }: { course: Course; onEdit: () => void; onDelete: () => void; onView: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const idx = SUBJECTS.indexOf(course.subject) % ACCENT_COLORS.length;
  const i = idx < 0 ? 0 : idx;

  return (
    <div
      className="card overflow-hidden hover:shadow-md transition-shadow cursor-pointer group"
      onClick={onView}
    >
      {/* Top accent strip */}
      <div className="h-1.5" style={{ background: ACCENT_COLORS[i] }} />

      <div className="p-4">
        {/* Icon row */}
        <div className="flex items-start justify-between mb-3">
          <div className={`w-9 h-9 rounded-lg ${ACCENT_BG[i]} ${ACCENT_TEXT[i]} flex items-center justify-center`}>
            <BookOpen size={18} />
          </div>
          <div className="relative">
            <button
              onClick={e => { e.stopPropagation(); setMenuOpen(!menuOpen); }}
              className="p-1.5 rounded-lg text-gray-300 hover:bg-gray-100 hover:text-gray-600 transition-colors opacity-0 group-hover:opacity-100"
            >
              <MoreVertical size={15} />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-8 bg-white rounded-xl border border-gray-200 shadow-lg z-10 w-36 py-1 animate-fade-in">
                {[
                  { icon: <Eye size={13} />,   label: 'View',   action: onView },
                  { icon: <Edit2 size={13} />, label: 'Edit',   action: onEdit },
                  { icon: <Trash2 size={13} />,label: 'Delete', action: onDelete, danger: true },
                ].map(item => (
                  <button
                    key={item.label}
                    onClick={e => { e.stopPropagation(); setMenuOpen(false); item.action(); }}
                    className={`flex items-center gap-2 w-full px-3.5 py-2 text-sm transition-colors hover:bg-gray-50 ${item.danger ? 'text-red-500' : 'text-gray-700'}`}
                  >
                    {item.icon} {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Title & desc */}
        <h3 className="text-sm font-semibold text-gray-900 mb-1 leading-snug">{course.title}</h3>
        <p className="text-xs text-gray-400 mb-3 line-clamp-2 leading-relaxed">{course.description}</p>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${ACCENT_BG[i]} ${ACCENT_TEXT[i]} ${ACCENT_BORDER[i]}`}>{course.subject}</span>
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-gray-50 text-gray-500 border border-gray-200">{course.grade}</span>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-50">
          <div className="flex items-center gap-3 text-xs text-gray-400">
            <span className="flex items-center gap-1"><Users size={11} /> {course.enrollments.length}</span>
            <span className="flex items-center gap-1"><Video size={11} /> {course.lessons.length}</span>
          </div>
          <Badge variant={course.status === 'published' ? 'green' : 'yellow'}>{course.status}</Badge>
        </div>
      </div>
    </div>
  );
}

function CourseDetail({ course, onClose }: { course: Course; onClose: () => void }) {
  return (
    <Modal open title={course.title} onClose={onClose} width={700}>
      <div className="grid grid-cols-2 gap-3 mb-5">
        {[
          { label: 'Subject', value: course.subject },
          { label: 'Grade',   value: course.grade },
          { label: 'Status',  value: course.status },
          { label: 'Created', value: formatDate(course.createdAt) },
        ].map(item => (
          <div key={item.label} className="bg-gray-50 rounded-lg px-4 py-3">
            <p className="text-[11px] text-gray-400 uppercase tracking-wide mb-0.5">{item.label}</p>
            <p className="text-sm font-medium text-gray-800 capitalize">{item.value}</p>
          </div>
        ))}
      </div>
      <div className="mb-5">
        <p className="text-sm font-semibold text-gray-700 mb-2">Description</p>
        <p className="text-sm text-gray-500 leading-relaxed">{course.description}</p>
      </div>
      <div>
        <p className="text-sm font-semibold text-gray-700 mb-3">Lessons ({course.lessons.length})</p>
        <div className="space-y-2">
          {course.lessons.map((lesson, i) => (
            <div key={lesson.id} className="flex items-center gap-3 bg-gray-50 rounded-lg px-3 py-2.5">
              <div className="w-6 h-6 rounded-full bg-brand-blue text-white flex items-center justify-center text-[11px] font-bold flex-shrink-0">
                {i + 1}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">{lesson.title}</p>
                <p className="text-xs text-gray-400">{lesson.type} · {lesson.duration} min</p>
              </div>
              <Badge variant="blue">{lesson.type}</Badge>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
}

function CourseForm({ initial, onSave, onClose }: { initial?: Course; onSave: (d: Partial<Course>) => void; onClose: () => void }) {
  const [form, setForm] = useState({
    title: initial?.title || '',
    description: initial?.description || '',
    subject: initial?.subject || SUBJECTS[0],
    grade: initial?.grade || GRADES[0],
    status: initial?.status || 'draft' as 'draft' | 'published',
  });

  return (
    <Modal open title={initial ? 'Edit Course' : 'Create Course'} onClose={onClose}
      footer={<>
        <button className="btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn-primary" onClick={() => onSave(form)}>
          {initial ? 'Update' : 'Create'} Course
        </button>
      </>}
    >
      <div className="space-y-4">
        <div>
          <label className="label">Course Title *</label>
          <input className="input" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. Mathematics — Grade 10" />
        </div>
        <div>
          <label className="label">Description</label>
          <textarea className="input resize-none" rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Subject</label>
            <select className="input" value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}>
              {SUBJECTS.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Grade</label>
            <select className="input" value={form.grade} onChange={e => setForm(f => ({ ...f, grade: e.target.value }))}>
              {GRADES.map(g => <option key={g}>{g}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="label">Status</label>
          <select className="input" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as any }))}>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </div>
      </div>
    </Modal>
  );
}

export function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [showForm, setShowForm] = useState(false);
  const [editCourse, setEditCourse] = useState<Course | null>(null);
  const [viewCourse, setViewCourse] = useState<Course | null>(null);

  const load = () => db.courses.toArray().then(setCourses);
  useEffect(() => { load(); }, []);

  const filtered = courses.filter(c =>
    (c.title.toLowerCase().includes(search.toLowerCase()) || c.subject.toLowerCase().includes(search.toLowerCase())) &&
    (filter === 'all' || c.status === filter)
  );

  const handleSave = async (data: Partial<Course>) => {
    if (editCourse) {
      await db.courses.update(editCourse.id, { ...data, updatedAt: new Date().toISOString() });
    } else {
      await db.courses.add({ id: nanoid(), ...data as any, lessons: [], enrollments: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    }
    setShowForm(false); setEditCourse(null); load();
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this course?')) { await db.courses.delete(id); load(); }
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Courses"
        subtitle={`${courses.length} total courses`}
        breadcrumb={['Academics', 'Courses']}
        actions={<button className="btn-primary" onClick={() => setShowForm(true)}><Plus size={15} /> New Course</button>}
      />

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2 flex-1 min-w-52">
          <Search size={14} className="text-gray-400 flex-shrink-0" />
          <input className="bg-transparent border-none outline-none text-sm text-gray-700 placeholder-gray-400 w-full" placeholder="Search courses..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
          {(['all', 'published', 'draft'] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all capitalize ${filter === f ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card">
          <EmptyState icon={<BookOpen size={44} />} title="No courses found" description="Create your first course to get started"
            action={<button className="btn-primary" onClick={() => setShowForm(true)}><Plus size={15} /> Create Course</button>} />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map(c => (
            <CourseCard key={c.id} course={c}
              onEdit={() => { setEditCourse(c); setShowForm(true); }}
              onDelete={() => handleDelete(c.id)}
              onView={() => setViewCourse(c)}
            />
          ))}
        </div>
      )}

      {showForm && <CourseForm initial={editCourse || undefined} onSave={handleSave} onClose={() => { setShowForm(false); setEditCourse(null); }} />}
      {viewCourse && <CourseDetail course={viewCourse} onClose={() => setViewCourse(null)} />}
    </div>
  );
}
