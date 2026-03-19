import React, { useEffect, useState } from 'react';
import { Plus, Award, Clock, Play, CheckCircle, Calendar } from 'lucide-react';
import { PageHeader } from '../../../components/ui/PageHeader';
import { Modal } from '../../../components/ui/Modal';
import { Badge } from '../../../components/ui/Badge';
import { db } from '../../../db';
import { nanoid, formatDate } from '../../../utils/id';
import type { Exam, Course, QuestionPaper } from '../../../types';

const STATUS_BADGE: Record<string, string> = { scheduled: 'blue', ongoing: 'yellow', completed: 'green' };

export function ExamsPage() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [papers, setPapers] = useState<QuestionPaper[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState<Exam | null>(null);
  const [form, setForm] = useState({ title: '', courseId: '', questionPaperId: '', type: 'mcq' as const, scheduledDate: '', duration: 60 });

  const load = () => Promise.all([db.exams.toArray(), db.courses.toArray(), db.questionPapers.toArray()])
    .then(([e, c, p]) => { setExams(e); setCourses(c); setPapers(p); });
  useEffect(() => { load(); }, []);

  const save = async () => {
    await db.exams.add({ id: nanoid(), ...form, scheduledDate: new Date(form.scheduledDate).toISOString(), status: 'scheduled', results: [] });
    setShowForm(false); load();
  };

  const start = async (exam: Exam) => { await db.exams.update(exam.id, { status: 'ongoing' }); load(); setSelected(s => s?.id === exam.id ? { ...s, status: 'ongoing' } : s); };

  const complete = async (exam: Exam) => {
    const course = courses.find(c => c.id === exam.courseId);
    const enrolled = course?.enrollments || [];
    const students = await db.users.where('role').equals('student').toArray();
    const results = students.filter(s => enrolled.includes(s.id)).map(s => ({ studentId: s.id, studentName: s.name, score: Math.floor(Math.random() * 40) + 55, maxScore: 100, submittedAt: new Date().toISOString() }));
    await db.exams.update(exam.id, { status: 'completed', results });
    load();
  };

  const typeLabel: Record<string, string> = { mcq: 'MCQ', written: 'Written', audio: 'Audio', video: 'Video', mixed: 'Mixed' };

  return (
    <div className="animate-fade-in">
      <PageHeader title="Exams" breadcrumb={['Academics', 'Exams']}
        actions={<button className="btn-primary" onClick={() => setShowForm(true)}><Plus size={15} /> Schedule Exam</button>}
      />

      <div className={selected ? 'grid grid-cols-[300px,1fr] gap-5' : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'}>
        {!selected ? exams.map(exam => (
          <div key={exam.id} className="card p-5 cursor-pointer hover:shadow-md transition-shadow" onClick={() => setSelected(exam)}>
            <div className="flex justify-between items-start mb-3">
              <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center"><Award size={18} /></div>
              <Badge variant={STATUS_BADGE[exam.status] as any}>{exam.status}</Badge>
            </div>
            <h3 className="text-sm font-semibold text-gray-900 mb-2">{exam.title}</h3>
            <div className="flex flex-wrap gap-3 text-xs text-gray-400 mb-3">
              <span className="flex items-center gap-1"><Calendar size={11} /> {formatDate(exam.scheduledDate)}</span>
              <span className="flex items-center gap-1"><Clock size={11} /> {exam.duration} min</span>
            </div>
            <Badge variant="gray">{typeLabel[exam.type]}</Badge>
            <div className="mt-3 pt-3 border-t border-gray-50">
              {exam.status === 'scheduled' && (
                <button onClick={e => { e.stopPropagation(); start(exam); }} className="btn-primary w-full justify-center text-xs py-1.5">
                  <Play size={13} /> Start Exam
                </button>
              )}
              {exam.status === 'ongoing' && (
                <button onClick={e => { e.stopPropagation(); complete(exam); }} className="w-full justify-center text-xs py-1.5 btn bg-emerald-600 border-emerald-600 text-white hover:bg-emerald-700">
                  <CheckCircle size={13} /> End & Collect
                </button>
              )}
              {exam.status === 'completed' && (
                <p className="text-xs text-emerald-600 font-medium flex items-center gap-1.5">
                  <CheckCircle size={13} /> {exam.results?.length || 0} results collected
                </p>
              )}
            </div>
          </div>
        )) : (
          <>
            <div className="space-y-2">
              {exams.map(e => (
                <div key={e.id} onClick={() => setSelected(e)}
                  className={`card p-3 cursor-pointer ${selected.id===e.id ? 'ring-2 ring-brand-blue border-brand-blue' : 'hover:border-gray-300'} transition-colors`}>
                  <p className="text-sm font-semibold text-gray-900 truncate">{e.title}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant={STATUS_BADGE[e.status] as any}>{e.status}</Badge>
                    <span className="text-xs text-gray-400">{formatDate(e.scheduledDate)}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="card p-5 animate-fade-in">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-base font-semibold text-gray-900">{selected.title}</h3>
                  <div className="flex gap-2 mt-1.5">
                    <Badge variant={STATUS_BADGE[selected.status] as any}>{selected.status}</Badge>
                    <Badge variant="gray">{typeLabel[selected.type]}</Badge>
                  </div>
                </div>
                <button onClick={() => setSelected(null)} className="btn-secondary text-xs py-1.5 px-3">← Back</button>
              </div>
              <div className="grid grid-cols-3 gap-3 mb-5">
                {[
                  { label: 'Date', value: formatDate(selected.scheduledDate) },
                  { label: 'Duration', value: `${selected.duration} min` },
                  { label: 'Results', value: selected.results?.length || 0 },
                ].map(item => (
                  <div key={item.label} className="bg-gray-50 rounded-lg p-3">
                    <p className="text-[11px] text-gray-400 uppercase tracking-wide mb-0.5">{item.label}</p>
                    <p className="text-sm font-semibold text-gray-800">{item.value}</p>
                  </div>
                ))}
              </div>

              {selected.results && selected.results.length > 0 && (
                <div className="overflow-x-auto rounded-lg border border-gray-100">
                  <table className="w-full">
                    <thead>
                      <tr>{['Student','Score','Percentage','Grade'].map(h => <th key={h} className="th">{h}</th>)}</tr>
                    </thead>
                    <tbody>
                      {selected.results.map(r => {
                        const pct = Math.round((r.score / r.maxScore) * 100);
                        const grade = pct>=90?'A+':pct>=80?'A':pct>=70?'B':pct>=60?'C':'F';
                        return (
                          <tr key={r.studentId} className="hover:bg-gray-50">
                            <td className="td font-medium">{r.studentName}</td>
                            <td className="td">{r.score}/{r.maxScore}</td>
                            <td className="td">
                              <div className="flex items-center gap-2">
                                <div className="flex-1 h-1.5 bg-gray-200 rounded-full"><div className={`h-full rounded-full ${pct>=70?'bg-emerald-500':'bg-red-500'}`} style={{ width: `${pct}%` }} /></div>
                                <span className="text-xs font-semibold w-8 text-right">{pct}%</span>
                              </div>
                            </td>
                            <td className="td"><Badge variant={pct>=70?'green':'red'}>{grade}</Badge></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {showForm && (
        <Modal open title="Schedule Exam" onClose={() => setShowForm(false)}
          footer={<>
            <button className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            <button className="btn-primary" onClick={save}>Schedule</button>
          </>}
        >
          <div className="space-y-4">
            <div><label className="label">Exam Title</label><input className="input" value={form.title} onChange={e => setForm(f=>({...f,title:e.target.value}))} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label">Course</label>
                <select className="input" value={form.courseId} onChange={e => setForm(f=>({...f,courseId:e.target.value}))}>
                  <option value="">Select course</option>{courses.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
              </div>
              <div><label className="label">Type</label>
                <select className="input" value={form.type} onChange={e => setForm(f=>({...f,type:e.target.value as any}))}>
                  {['mcq','written','audio','video','mixed'].map(t=><option key={t} value={t}>{t.charAt(0).toUpperCase()+t.slice(1)}</option>)}
                </select>
              </div>
              <div><label className="label">Date & Time</label><input type="datetime-local" className="input" value={form.scheduledDate} onChange={e => setForm(f=>({...f,scheduledDate:e.target.value}))} /></div>
              <div><label className="label">Duration (min)</label><input type="number" className="input" value={form.duration} onChange={e => setForm(f=>({...f,duration:Number(e.target.value)}))} /></div>
            </div>
            <div><label className="label">Question Paper (optional)</label>
              <select className="input" value={form.questionPaperId} onChange={e => setForm(f=>({...f,questionPaperId:e.target.value}))}>
                <option value="">None</option>{papers.map(p=><option key={p.id} value={p.id}>{p.title}</option>)}
              </select>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
