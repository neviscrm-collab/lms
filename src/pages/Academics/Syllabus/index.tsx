import React, { useEffect, useState } from 'react';
import { Plus, CheckCircle2, Circle, GripVertical, BookOpen, Trash2 } from 'lucide-react';
import { PageHeader } from '../../../components/ui/PageHeader';
import { Modal } from '../../../components/ui/Modal';
import { db } from '../../../db';
import { nanoid, formatDate } from '../../../utils/id';
import type { SyllabusTopic, Course } from '../../../types';

export function SyllabusPage() {
  const [topics, setTopics] = useState<SyllabusTopic[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [courseId, setCourseId] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const load = async (id: string) => setTopics(await db.syllabus.where('courseId').equals(id).sortBy('order'));

  useEffect(() => {
    db.courses.toArray().then(c => { setCourses(c); if (c.length) { setCourseId(c[0].id); load(c[0].id); } });
  }, []);

  const toggle = async (t: SyllabusTopic) => {
    const completed = !t.completed;
    await db.syllabus.update(t.id, { completed, completedDate: completed ? new Date().toISOString() : undefined });
    load(courseId);
  };

  const del = async (id: string) => { await db.syllabus.delete(id); load(courseId); };

  const add = async () => {
    if (!newTitle.trim()) return;
    await db.syllabus.add({ id: nanoid(), courseId, title: newTitle, description: newDesc, order: topics.length + 1, completed: false, linkedAssignments: [], linkedExams: [] });
    setNewTitle(''); setNewDesc(''); setShowForm(false); load(courseId);
  };

  const completed = topics.filter(t => t.completed).length;
  const progress = topics.length > 0 ? Math.round((completed / topics.length) * 100) : 0;

  return (
    <div className="animate-fade-in">
      <PageHeader title="Syllabus" breadcrumb={['Academics', 'Syllabus']}
        actions={<button className="btn-primary" onClick={() => setShowForm(true)}><Plus size={15} /> Add Topic</button>}
      />

      <div className="card p-4 mb-5">
        <div className="flex flex-wrap gap-4 items-end">
          <div>
            <label className="label">Course</label>
            <select className="input" style={{ width: 280 }} value={courseId} onChange={e => { setCourseId(e.target.value); load(e.target.value); }}>
              {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </div>
          <div className="flex-1 min-w-48">
            <div className="flex items-center justify-between text-xs text-gray-500 mb-1.5">
              <span className="font-medium">Syllabus Progress</span>
              <span className="font-bold text-emerald-600">{completed}/{topics.length} ({progress}%)</span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        {topics.length === 0 ? (
          <div className="card">
            <div className="flex flex-col items-center py-14 text-gray-300">
              <BookOpen size={44} className="mb-3" />
              <p className="text-sm text-gray-400">No topics yet. Add your first syllabus topic.</p>
            </div>
          </div>
        ) : topics.map((t, i) => (
          <div key={t.id} className={`card flex items-center gap-3 px-4 py-3.5 transition-opacity ${t.completed ? 'opacity-70' : ''} ${t.completed ? 'border-l-4 border-l-emerald-400' : 'border-l-4 border-l-gray-200'}`}>
            <GripVertical size={15} className="text-gray-300 cursor-grab flex-shrink-0" />
            <button onClick={() => toggle(t)} className={`flex-shrink-0 transition-colors ${t.completed ? 'text-emerald-500 hover:text-emerald-600' : 'text-gray-300 hover:text-gray-400'}`}>
              {t.completed ? <CheckCircle2 size={20} /> : <Circle size={20} />}
            </button>
            <div className="flex items-center gap-1.5 w-6 h-6 rounded-full bg-gray-100 text-gray-500 text-[11px] font-bold justify-center flex-shrink-0">
              {i + 1}
            </div>
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-medium leading-snug ${t.completed ? 'line-through text-gray-400' : 'text-gray-800'}`}>{t.title}</p>
              {t.description && <p className="text-xs text-gray-400 mt-0.5">{t.description}</p>}
              {t.completedDate && <p className="text-[11px] text-emerald-600 mt-0.5">Completed {formatDate(t.completedDate)}</p>}
            </div>
            <div className="flex items-center gap-1.5">
              {t.linkedAssignments.length > 0 && <span className="badge-blue">{t.linkedAssignments.length} assign</span>}
              {t.linkedExams.length > 0 && <span className="badge-purple">{t.linkedExams.length} exam</span>}
              <button onClick={() => del(t.id)} className="text-gray-300 hover:text-red-500 transition-colors p-1"><Trash2 size={13} /></button>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <Modal open title="Add Syllabus Topic" onClose={() => setShowForm(false)}
          footer={<>
            <button className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            <button className="btn-primary" onClick={add}>Add Topic</button>
          </>}
        >
          <div className="space-y-4">
            <div>
              <label className="label">Topic Title *</label>
              <input className="input" value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="e.g. Chapter 4: Trigonometry" autoFocus />
            </div>
            <div>
              <label className="label">Description</label>
              <textarea className="input resize-none" rows={2} value={newDesc} onChange={e => setNewDesc(e.target.value)} placeholder="Optional description..." />
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
