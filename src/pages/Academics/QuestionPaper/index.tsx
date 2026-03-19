import React, { useEffect, useState } from 'react';
import { Plus, FileText, Trash2, Upload, Download } from 'lucide-react';
import { PageHeader } from '../../../components/ui/PageHeader';
import { Modal } from '../../../components/ui/Modal';
import { Badge } from '../../../components/ui/Badge';
import { db } from '../../../db';
import { nanoid, formatDate } from '../../../utils/id';
import type { QuestionPaper, Question } from '../../../types';

const QTYPES = ['mcq','long_answer','coding','case_based','true_false'] as const;
const DIFF   = ['easy','medium','hard'] as const;
const SUBJECTS = ['Mathematics','Physics','Chemistry','Biology','English','History','Computer Science'];
const GRADES   = ['Grade 6','Grade 7','Grade 8','Grade 9','Grade 10','Grade 11','Grade 12'];

function QuestionEditor({ question, index, onChange, onDelete }: { question: Question; index: number; onChange:(q:Question)=>void; onDelete:()=>void }) {
  return (
    <div className="bg-gray-50 rounded-xl border border-gray-200 p-4 mb-3">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold text-gray-400 uppercase">Q{index + 1}</span>
        <div className="flex items-center gap-2">
          <select value={question.type} onChange={e => onChange({ ...question, type: e.target.value as any })}
            className="text-xs border border-gray-200 rounded-lg px-2 py-1 bg-white">
            {QTYPES.map(t => <option key={t} value={t}>{t.replace('_',' ')}</option>)}
          </select>
          <select value={question.difficulty||'medium'} onChange={e => onChange({ ...question, difficulty: e.target.value as any })}
            className="text-xs border border-gray-200 rounded-lg px-2 py-1 bg-white">
            {DIFF.map(d => <option key={d}>{d}</option>)}
          </select>
          <div className="flex items-center gap-1">
            <input type="number" value={question.marks} onChange={e => onChange({ ...question, marks: Number(e.target.value) })}
              className="w-14 text-xs border border-gray-200 rounded-lg px-2 py-1 bg-white" placeholder="Marks" />
            <span className="text-xs text-gray-400">pts</span>
          </div>
          <button onClick={onDelete} className="text-gray-300 hover:text-red-500 transition-colors p-1"><Trash2 size={13} /></button>
        </div>
      </div>
      <textarea value={question.text} onChange={e => onChange({ ...question, text: e.target.value })}
        placeholder="Enter question text..." rows={2}
        className="input resize-none text-sm" />
      {question.type === 'mcq' && (
        <div className="grid grid-cols-2 gap-2 mt-3">
          {(question.options || ['','','','']).map((opt, i) => (
            <div key={i} className="flex items-center gap-2">
              <input type="radio" name={`correct-${question.id}`} checked={question.correctAnswer === i}
                onChange={() => onChange({ ...question, correctAnswer: i })} className="text-brand-blue" />
              <input value={opt} onChange={e => { const opts=[...(question.options||['','','',''])]; opts[i]=e.target.value; onChange({ ...question, options: opts }); }}
                placeholder={`Option ${i + 1}`} className="input py-1.5 text-xs" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function QuestionPaperPage() {
  const [papers, setPapers] = useState<QuestionPaper[]>([]);
  const [selected, setSelected] = useState<QuestionPaper | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [grade, setGrade] = useState(GRADES[4]);
  const [duration, setDuration] = useState(120);
  const [questions, setQuestions] = useState<Question[]>([]);

  const load = () => db.questionPapers.toArray().then(setPapers);
  useEffect(() => { load(); }, []);

  const addQ = () => setQuestions(p => [...p, { id: nanoid(), text: '', type: 'mcq', options: ['','','',''], marks: 2, difficulty: 'medium' }]);

  const save = async () => {
    await db.questionPapers.add({ id: nanoid(), title, subject, grade, duration, totalMarks: questions.reduce((s,q)=>s+q.marks,0), questions, status: 'published', createdAt: new Date().toISOString() });
    setShowForm(false); setTitle(''); setQuestions([]); load();
  };

  const del = async (id: string) => { if(confirm('Delete paper?')) { await db.questionPapers.delete(id); load(); if(selected?.id===id) setSelected(null); } };

  const exportPaper = (p: QuestionPaper) => {
    const blob = new Blob([JSON.stringify(p, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${p.title}.json`; a.click();
  };

  const importPaper = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const r = new FileReader();
    r.onload = async ev => { try { const d = JSON.parse(ev.target?.result as string); await db.questionPapers.add({ ...d, id: nanoid(), createdAt: new Date().toISOString() }); load(); } catch { alert('Invalid JSON'); } };
    r.readAsText(file);
  };

  const DIFF_BADGE: Record<string, string> = { easy: 'badge-green', medium: 'badge-yellow', hard: 'badge-red' };

  return (
    <div className="animate-fade-in">
      <PageHeader title="Question Papers" breadcrumb={['Academics', 'Question Paper']}
        actions={<>
          <label className="btn-secondary cursor-pointer"><Upload size={14} /> Import JSON <input type="file" accept=".json" className="hidden" onChange={importPaper} /></label>
          <button className="btn-primary" onClick={() => { setShowForm(true); setQuestions([]); }}><Plus size={15} /> Create Paper</button>
        </>}
      />

      <div className={`${selected ? 'grid grid-cols-[300px,1fr] gap-5' : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'}`}>
        {!selected ? papers.map(p => (
          <div key={p.id} className="card p-5 cursor-pointer hover:shadow-md transition-shadow" onClick={() => setSelected(p)}>
            <div className="flex justify-between items-start mb-3">
              <div className="w-9 h-9 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center"><FileText size={18} /></div>
              <Badge variant={p.status === 'published' ? 'green' : 'yellow'}>{p.status}</Badge>
            </div>
            <h3 className="text-sm font-semibold text-gray-900 mb-1.5">{p.title}</h3>
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-400 mb-3">
              <span>{p.subject}</span><span>·</span><span>{p.grade}</span><span>·</span>
              <span>{p.questions.length} Qs</span><span>·</span><span>{p.totalMarks} marks</span><span>·</span><span>{p.duration} min</span>
            </div>
            <p className="text-[11px] text-gray-300 mb-3">{formatDate(p.createdAt)}</p>
            <div className="flex gap-2 pt-3 border-t border-gray-50">
              <button onClick={e => { e.stopPropagation(); exportPaper(p); }} className="btn-secondary flex-1 justify-center py-1.5 text-xs"><Download size={12} /> Export</button>
              <button onClick={e => { e.stopPropagation(); del(p.id); }} className="btn-danger flex-1 justify-center py-1.5 text-xs"><Trash2 size={12} /> Delete</button>
            </div>
          </div>
        )) : (
          <>
            <div className="space-y-2">
              {papers.map(p => (
                <div key={p.id} onClick={() => setSelected(p)}
                  className={`card p-3 cursor-pointer hover:border-brand-blue transition-colors ${selected.id===p.id ? 'ring-2 ring-brand-blue border-brand-blue' : ''}`}>
                  <p className="text-sm font-semibold text-gray-900 truncate">{p.title}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{p.questions.length} questions · {p.totalMarks} marks</p>
                </div>
              ))}
            </div>

            <div className="card p-5 animate-fade-in">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-base font-semibold text-gray-900">{selected.title}</h3>
                  <p className="text-xs text-gray-400 mt-1">{selected.subject} · {selected.grade} · {selected.duration} min · {selected.totalMarks} marks</p>
                </div>
                <button onClick={() => setSelected(null)} className="btn-secondary text-xs py-1.5 px-3">← Back</button>
              </div>
              <div className="space-y-2">
                {selected.questions.map((q, i) => (
                  <div key={q.id} className="flex gap-3 bg-gray-50 rounded-xl p-3.5 border border-gray-100">
                    <span className="text-sm font-bold text-brand-blue mt-0.5 flex-shrink-0">Q{i+1}.</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-800 mb-2">{q.text}</p>
                      {q.type==='mcq' && q.options && (
                        <div className="grid grid-cols-2 gap-1.5">
                          {q.options.map((opt, oi) => (
                            <p key={oi} className={`text-xs rounded-lg px-2.5 py-1.5 ${q.correctAnswer===oi ? 'bg-emerald-50 text-emerald-700 font-medium border border-emerald-200' : 'bg-white text-gray-500 border border-gray-100'}`}>
                              ({String.fromCharCode(65+oi)}) {opt}
                            </p>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col gap-1 flex-shrink-0">
                      <span className={q.difficulty ? DIFF_BADGE[q.difficulty] : 'badge-gray'}>{q.difficulty}</span>
                      <span className="badge-blue">{q.marks}m</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {showForm && (
        <Modal open title="Create Question Paper" onClose={() => setShowForm(false)} width={760}
          footer={<>
            <button className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            <button className="btn-primary" onClick={save} disabled={!title || questions.length === 0}>Save Paper</button>
          </>}
        >
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="col-span-2">
              <label className="label">Paper Title *</label>
              <input className="input" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Mathematics Mid-Term 2024" />
            </div>
            <div><label className="label">Subject</label><select className="input" value={subject} onChange={e => setSubject(e.target.value)}>{SUBJECTS.map(s=><option key={s}>{s}</option>)}</select></div>
            <div><label className="label">Grade</label><select className="input" value={grade} onChange={e => setGrade(e.target.value)}>{GRADES.map(g=><option key={g}>{g}</option>)}</select></div>
            <div><label className="label">Duration (min)</label><input type="number" className="input" value={duration} onChange={e => setDuration(Number(e.target.value))} /></div>
            <div className="flex items-end pb-0.5"><p className="text-sm text-gray-500">Total marks: <strong className="text-gray-900">{questions.reduce((s,q)=>s+q.marks,0)}</strong></p></div>
          </div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-semibold text-gray-700">Questions ({questions.length})</p>
            <button className="btn-secondary text-xs py-1.5 px-3" onClick={addQ}><Plus size={13} /> Add Question</button>
          </div>
          <div className="max-h-96 overflow-y-auto pr-1">
            {questions.map((q, i) => (
              <QuestionEditor key={q.id} question={q} index={i}
                onChange={upd => setQuestions(p => p.map((x, xi) => xi===i ? upd : x))}
                onDelete={() => setQuestions(p => p.filter((_,xi) => xi!==i))}
              />
            ))}
            {questions.length === 0 && <p className="text-center py-10 text-sm text-gray-400">Click "Add Question" to start</p>}
          </div>
        </Modal>
      )}
    </div>
  );
}
