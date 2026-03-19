import React, { useEffect, useState } from 'react';
import { FlaskConical, Play, CheckCircle, X } from 'lucide-react';
import { PageHeader } from '../../../components/ui/PageHeader';
import { db } from '../../../db';
import { nanoid } from '../../../utils/id';
import type { PracticeTest } from '../../../types';

function TakeTestModal({ test, onClose, onSubmit }: { test: PracticeTest; onClose: () => void; onSubmit: (s: number, a: Record<string, string>) => void }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const submit = () => {
    let s = 0;
    test.questions.forEach(q => { if (q.type === 'mcq' && answers[q.id] !== undefined && parseInt(answers[q.id]) === q.correctAnswer) s += q.marks; });
    setScore(s); setSubmitted(true); onSubmit(s, answers);
  };

  const total = test.questions.reduce((s, q) => s + q.marks, 0);
  const pct = submitted ? Math.round((score / total) * 100) : 0;

  return (
    <div className="overlay animate-fade-in">
      <div className="bg-white rounded-2xl shadow-modal w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-900">{test.title}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100"><X size={18} /></button>
        </div>

        {submitted ? (
          <div className="flex flex-col items-center py-12 px-6">
            <div className="text-5xl mb-3">{pct >= 70 ? '🎉' : '📚'}</div>
            <p className={`text-4xl font-bold mb-1 ${pct>=70?'text-emerald-600':'text-amber-500'}`}>{pct}%</p>
            <p className="text-lg text-gray-700 mb-1">{score} / {total} marks</p>
            <p className="text-sm text-gray-400 mb-6">{pct>=90?'Excellent!':pct>=70?'Good job! Keep it up.':'Keep practicing!'}</p>
            <div className="flex gap-2 mb-6">
              {test.questions.map((q, i) => {
                const correct = q.type==='mcq' && parseInt(answers[q.id]??'-1')===q.correctAnswer;
                return (
                  <div key={q.id} className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${correct?'bg-emerald-100 text-emerald-700':'bg-red-100 text-red-700'}`}>
                    {i+1}
                  </div>
                );
              })}
            </div>
            <button onClick={onClose} className="btn-primary px-8">Close</button>
          </div>
        ) : (
          <div className="px-6 py-5">
            {test.questions.map((q, i) => (
              <div key={q.id} className="mb-6">
                <p className="text-sm font-medium text-gray-800 mb-3">
                  {i+1}. {q.text} <span className="text-gray-400 font-normal">({q.marks} mark{q.marks>1?'s':''})</span>
                </p>
                {q.type==='mcq' && q.options && (
                  <div className="space-y-2">
                    {q.options.map((opt, oi) => (
                      <label key={oi} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${answers[q.id]===String(oi)?'bg-blue-50 border-brand-blue':'bg-gray-50 border-gray-100 hover:border-gray-200'}`}>
                        <input type="radio" name={q.id} checked={answers[q.id]===String(oi)} onChange={() => setAnswers(p => ({ ...p, [q.id]: String(oi) }))} className="text-brand-blue" />
                        <span className="text-sm text-gray-700">({String.fromCharCode(65+oi)}) {opt}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <div className="flex justify-end gap-2 pt-2">
              <button className="btn-secondary" onClick={onClose}>Cancel</button>
              <button className="btn-primary" onClick={submit}><CheckCircle size={15} /> Submit Test</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function PracticeTestsPage() {
  const [tests, setTests] = useState<PracticeTest[]>([]);
  const [activeTest, setActiveTest] = useState<PracticeTest | null>(null);

  const load = () => db.practiceTests.toArray().then(setTests);
  useEffect(() => { load(); }, []);

  const handleSubmit = async (testId: string, score: number, answers: Record<string, string>) => {
    const test = tests.find(t => t.id === testId)!;
    await db.practiceTests.update(testId, { attempts: [...test.attempts, { studentId: 'user-student-1', attemptNumber: test.attempts.length+1, score, answers, completedAt: new Date().toISOString() }] });
    load();
  };

  return (
    <div className="animate-fade-in">
      <PageHeader title="Practice Tests" breadcrumb={['Academics', 'Practice Tests']} />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {tests.map(test => {
          const total = test.questions.reduce((s, q) => s + q.marks, 0);
          const best = test.attempts.length > 0 ? Math.max(...test.attempts.map(a => a.score)) : null;
          const canAttempt = test.attempts.length < test.maxAttempts;

          return (
            <div key={test.id} className="card p-5">
              <div className="flex justify-between items-start mb-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center"><FlaskConical size={18} /></div>
                <span className="badge-blue">{test.questions.length} Qs</span>
              </div>
              <h3 className="text-sm font-semibold text-gray-900 mb-1">{test.title}</h3>
              <p className="text-xs text-gray-400 mb-3">
                {total} marks · {test.attempts.length}/{test.maxAttempts} attempts
                {best !== null && <> · Best: <span className="text-emerald-600 font-semibold">{best}/{total}</span></>}
              </p>

              {test.attempts.length > 0 && (
                <div className="mb-3">
                  <p className="text-[11px] text-gray-400 mb-1.5">Attempt history</p>
                  <div className="flex gap-1">
                    {test.attempts.map(a => {
                      const pct = Math.round((a.score / total) * 100);
                      return (
                        <div key={a.attemptNumber} title={`Attempt ${a.attemptNumber}: ${pct}%`}
                          className={`flex-1 max-w-10 h-1.5 rounded-full ${pct>=70?'bg-emerald-400':'bg-amber-400'}`} />
                      );
                    })}
                  </div>
                </div>
              )}

              <button
                onClick={() => canAttempt && setActiveTest(test)}
                disabled={!canAttempt}
                className={`w-full justify-center text-sm py-2 ${canAttempt ? 'btn-primary' : 'btn-secondary opacity-60 cursor-not-allowed'}`}
              >
                {canAttempt
                  ? <><Play size={14} /> {test.attempts.length > 0 ? 'Retake' : 'Start Test'}</>
                  : <><CheckCircle size={14} /> Max Attempts Reached</>}
              </button>
            </div>
          );
        })}
      </div>

      {activeTest && (
        <TakeTestModal
          test={activeTest}
          onClose={() => { setActiveTest(null); load(); }}
          onSubmit={(s, a) => handleSubmit(activeTest.id, s, a)}
        />
      )}
    </div>
  );
}
