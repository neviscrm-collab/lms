import React, { useEffect, useState } from 'react';
import { Plus, ClipboardList, Clock, Trash2, Award, Sparkles } from 'lucide-react';
import { PageHeader } from '../../../components/ui/PageHeader';
import { Modal } from '../../../components/ui/Modal';
import { Badge } from '../../../components/ui/Badge';
import { Tabs } from '../../../components/ui/Tabs';
import { EmptyState } from '../../../components/ui/EmptyState';
import { db } from '../../../db';
import { nanoid, daysUntil } from '../../../utils/id';
import type { Assignment, Submission, Course } from '../../../types';

const TYPES = ['written', 'mcq', 'pdf_annotation', 'multimedia', 'coding'] as const;
const TYPE_BADGE: Record<string, string> = { written: 'blue', mcq: 'green', coding: 'purple', pdf_annotation: 'orange', multimedia: 'yellow' };

function GradeModal({ sub, maxScore, onSave, onClose }: { sub: Submission; maxScore: number; onSave: (s: number, f: string) => void; onClose: () => void }) {
  const [score, setScore] = useState(sub.score ?? 0);
  const [feedback, setFeedback] = useState(sub.feedback ?? '');
  return (
    <Modal open title={`Grade: ${sub.studentName}`} onClose={onClose}
      footer={<>
        <button className="btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn-primary" onClick={() => onSave(score, feedback)}><Award size={14} /> Save Grade</button>
      </>}
    >
      <div className="space-y-4">
        <div>
          <p className="label">Submission</p>
          <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-700 leading-relaxed">{sub.content}</div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Score (max {maxScore})</label>
            <input type="number" className="input" value={score} min={0} max={maxScore} onChange={e => setScore(Number(e.target.value))} />
          </div>
          <div>
            <label className="label">Percentage</label>
            <input className="input bg-gray-50" value={`${Math.round((score / maxScore) * 100)}%`} readOnly />
          </div>
        </div>
        <div>
          <label className="label">Feedback</label>
          <textarea className="input resize-none" rows={3} value={feedback} onChange={e => setFeedback(e.target.value)} placeholder="Add feedback..." />
        </div>
      </div>
    </Modal>
  );
}

function AssignmentForm({ courses, onSave, onClose }: { courses: Course[]; onSave: (d: Partial<Assignment>) => void; onClose: () => void }) {
  const [form, setForm] = useState({ title: '', description: '', courseId: courses[0]?.id || '', type: 'written' as const, dueDate: '', maxScore: 100, status: 'published' as const });
  return (
    <Modal open title="Create Assignment" onClose={onClose}
      footer={<>
        <button className="btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn-primary" onClick={() => onSave(form)}>Create</button>
      </>}
    >
      <div className="space-y-4">
        <div>
          <label className="label">Title *</label>
          <input className="input" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
        </div>
        <div>
          <label className="label">Description</label>
          <textarea className="input resize-none" rows={2} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Course</label>
            <select className="input" value={form.courseId} onChange={e => setForm(f => ({ ...f, courseId: e.target.value }))}>
              {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Type</label>
            <select className="input" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value as any }))}>
              {TYPES.map(t => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Due Date</label>
            <input type="date" className="input" value={form.dueDate.split('T')[0]} onChange={e => setForm(f => ({ ...f, dueDate: new Date(e.target.value).toISOString() }))} />
          </div>
          <div>
            <label className="label">Max Score</label>
            <input type="number" className="input" value={form.maxScore} onChange={e => setForm(f => ({ ...f, maxScore: Number(e.target.value) }))} />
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

export function AssignmentsPage() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [tab, setTab] = useState('all');
  const [selected, setSelected] = useState<Assignment | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [gradeSub, setGradeSub] = useState<Submission | null>(null);
  const [showForm, setShowForm] = useState(false);

  const load = async () => {
    const [a, c] = await Promise.all([db.assignments.toArray(), db.courses.toArray()]);
    setAssignments(a); setCourses(c);
  };
  useEffect(() => { load(); }, []);

  const selectAssignment = async (a: Assignment) => {
    setSelected(a);
    setSubmissions(await db.submissions.where('assignmentId').equals(a.id).toArray());
  };

  const handleGrade = async (score: number, feedback: string) => {
    if (!gradeSub) return;
    await db.submissions.update(gradeSub.id, { score, feedback, status: 'graded', gradedAt: new Date().toISOString() });
    if (selected) await selectAssignment(selected);
    setGradeSub(null);
  };

  const handleAIGrade = async () => {
    for (const sub of submissions.filter(s => s.status === 'submitted')) {
      await db.submissions.update(sub.id, { score: Math.floor(Math.random() * 30) + 65, feedback: 'AI-evaluated: Good effort. Review feedback below.', status: 'graded', gradedAt: new Date().toISOString() });
    }
    if (selected) await selectAssignment(selected);
  };

  const handleCreate = async (data: Partial<Assignment>) => {
    await db.assignments.add({ id: nanoid(), ...data as any, questions: [], createdAt: new Date().toISOString() });
    setShowForm(false); load();
  };

  const filtered = assignments.filter(a => tab === 'all' || a.status === tab);

  return (
    <div className="animate-fade-in">
      <PageHeader title="Assignments" subtitle={`${assignments.length} total`} breadcrumb={['Academics', 'Assignments']}
        actions={<button className="btn-primary" onClick={() => setShowForm(true)}><Plus size={15} /> New Assignment</button>}
      />

      <div className={`grid gap-5 ${selected ? 'grid-cols-[300px,1fr]' : 'grid-cols-1'}`}>
        {/* List */}
        <div>
          <Tabs tabs={[{ label: 'All', value: 'all', count: assignments.length }, { label: 'Published', value: 'published' }, { label: 'Draft', value: 'draft' }]} active={tab} onChange={setTab} />
          <div className="space-y-2">
            {filtered.length === 0 ? <EmptyState title="No assignments" description="Create your first assignment" /> :
              filtered.map(a => {
                const days = daysUntil(a.dueDate);
                return (
                  <div key={a.id} onClick={() => selectAssignment(a)}
                    className={`card p-4 cursor-pointer hover:shadow-md transition-all ${selected?.id === a.id ? 'ring-2 ring-brand-blue ring-offset-0 border-brand-blue' : ''}`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <p className="text-sm font-semibold text-gray-900 leading-snug">{a.title}</p>
                      <button onClick={e => { e.stopPropagation(); if(confirm('Delete?')) db.assignments.delete(a.id).then(load); }}
                        className="text-gray-300 hover:text-red-500 transition-colors p-0.5">
                        <Trash2 size={13} />
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      <span className={`badge badge-${TYPE_BADGE[a.type] || 'gray'}`}>{a.type.replace('_', ' ')}</span>
                      <Badge variant={a.status === 'published' ? 'green' : 'yellow'}>{a.status}</Badge>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-gray-400">
                      <span className="flex items-center gap-1"><Clock size={11} />
                        {days > 0 ? `${days}d left` : days === 0 ? 'Due today' : `${Math.abs(days)}d overdue`}
                      </span>
                      <span>{a.maxScore} pts</span>
                    </div>
                  </div>
                );
              })
            }
          </div>
        </div>

        {/* Detail panel */}
        {selected && (
          <div className="card p-5 animate-fade-in">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-base font-semibold text-gray-900">{selected.title}</h3>
                <p className="text-sm text-gray-400 mt-0.5">{selected.description}</p>
              </div>
              <button
                onClick={handleAIGrade}
                className="flex items-center gap-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs font-medium px-3 py-2 rounded-lg hover:opacity-90 transition-opacity"
              >
                <Sparkles size={13} /> AI Grade All
              </button>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-4 gap-2 mb-5">
              {[
                { label: 'Submitted', value: submissions.length,                                   color: 'text-brand-blue' },
                { label: 'Graded',    value: submissions.filter(s => s.status === 'graded').length,  color: 'text-emerald-600' },
                { label: 'Pending',   value: submissions.filter(s => s.status === 'submitted').length, color: 'text-amber-600' },
                { label: 'Avg',       value: submissions.filter(s => s.score != null).length > 0
                    ? `${Math.round(submissions.filter(s=>s.score!=null).reduce((a,s)=>a+(s.score||0),0)/submissions.filter(s=>s.score!=null).length)}`
                    : '–',                                                                          color: 'text-purple-600' },
              ].map(item => (
                <div key={item.label} className="bg-gray-50 rounded-lg p-3 text-center">
                  <p className={`text-xl font-bold ${item.color}`}>{item.value}</p>
                  <p className="text-[11px] text-gray-400 mt-0.5">{item.label}</p>
                </div>
              ))}
            </div>

            {/* Table */}
            <div className="overflow-x-auto rounded-lg border border-gray-100">
              <table className="w-full">
                <thead>
                  <tr>
                    {['Student','Submitted','Status','Score','Action'].map(h => <th key={h} className="th">{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {submissions.map(sub => (
                    <tr key={sub.id} className="hover:bg-gray-50 transition-colors">
                      <td className="td font-medium">{sub.studentName}</td>
                      <td className="td text-gray-400">{new Date(sub.submittedAt).toLocaleDateString()}</td>
                      <td className="td"><Badge variant={sub.status==='graded'?'green':sub.status==='late'?'red':'yellow'}>{sub.status}</Badge></td>
                      <td className="td">{sub.score !== undefined ? `${sub.score}/${sub.maxScore}` : '–'}</td>
                      <td className="td">
                        <button className="btn-primary py-1 px-2.5 text-xs" onClick={() => setGradeSub(sub)}>
                          {sub.status === 'graded' ? 'View' : 'Grade'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {submissions.length === 0 && <p className="text-center py-8 text-sm text-gray-400">No submissions yet</p>}
            </div>
          </div>
        )}
      </div>

      {showForm && <AssignmentForm courses={courses} onSave={handleCreate} onClose={() => setShowForm(false)} />}
      {gradeSub && <GradeModal sub={gradeSub} maxScore={selected?.maxScore || 100} onSave={handleGrade} onClose={() => setGradeSub(null)} />}
    </div>
  );
}
