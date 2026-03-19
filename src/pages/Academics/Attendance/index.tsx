import React, { useEffect, useState } from 'react';
import { UserCheck, AlertTriangle, ChevronLeft, ChevronRight } from 'lucide-react';
import { PageHeader } from '../../../components/ui/PageHeader';
import { db } from '../../../db';
import { nanoid } from '../../../utils/id';
import type { AttendanceRecord, Course, User } from '../../../types';

type Status = 'present' | 'absent' | 'late' | 'excused';

const STATUS_CFG: Record<Status, { label: string; dot: string; card: string; btn: string }> = {
  present: { label: 'P', dot: 'bg-emerald-500', card: 'border-emerald-200 bg-emerald-50',  btn: 'bg-emerald-600 text-white' },
  absent:  { label: 'A', dot: 'bg-red-500',     card: 'border-red-200 bg-red-50',          btn: 'bg-red-500 text-white'     },
  late:    { label: 'L', dot: 'bg-amber-500',   card: 'border-amber-200 bg-amber-50',      btn: 'bg-amber-500 text-white'   },
  excused: { label: 'E', dot: 'bg-blue-500',    card: 'border-blue-200 bg-blue-50',        btn: 'bg-blue-500 text-white'    },
};

export function AttendancePage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [students, setStudents] = useState<User[]>([]);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [courseId, setCourseId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [temp, setTemp] = useState<Record<string, Status>>({});
  const [evacMode, setEvacMode] = useState(false);

  useEffect(() => {
    Promise.all([db.courses.toArray(), db.users.where('role').equals('student').toArray()])
      .then(([c, s]) => { setCourses(c); setStudents(s); if (c.length) setCourseId(c[0].id); });
  }, []);

  useEffect(() => {
    if (!courseId) return;
    db.attendance.where('courseId').equals(courseId).and(r => r.date === date).toArray()
      .then(r => { setRecords(r); const m: Record<string, Status> = {}; r.forEach(rec => { m[rec.studentId] = rec.status; }); setTemp(m); });
  }, [courseId, date]);

  const enrolled = students.filter(s => courses.find(c => c.id === courseId)?.enrollments.includes(s.id));
  const setStatus = (id: string, s: Status) => setTemp(p => ({ ...p, [id]: s }));
  const markAll = (s: Status) => setTemp(Object.fromEntries(enrolled.map(st => [st.id, s])));

  const save = async () => {
    for (const st of enrolled) {
      const status = temp[st.id] || 'present';
      const existing = records.find(r => r.studentId === st.id);
      if (existing) await db.attendance.update(existing.id, { status });
      else await db.attendance.add({ id: nanoid(), courseId, date, studentId: st.id, studentName: st.name, status, markedAt: new Date().toISOString() });
    }
    alert('Attendance saved!');
  };

  const counts = { present: 0, absent: 0, late: 0, excused: 0 };
  enrolled.forEach(s => { const st = temp[s.id] || 'present'; counts[st]++; });
  const rate = enrolled.length > 0 ? Math.round((counts.present / enrolled.length) * 100) : 0;

  return (
    <div className="animate-fade-in">
      <PageHeader title="Attendance" breadcrumb={['Academics', 'Attendance']}
        actions={
          <button
            onClick={() => setEvacMode(!evacMode)}
            className={`btn ${evacMode ? 'btn-danger' : 'btn-secondary'}`}
          >
            <AlertTriangle size={14} /> {evacMode ? 'EXIT Evacuation' : 'Evacuation Mode'}
          </button>
        }
      />

      {evacMode && (
        <div className="flex items-center gap-3 bg-red-50 border-2 border-red-400 rounded-xl p-4 mb-5">
          <AlertTriangle size={22} className="text-red-500 flex-shrink-0" />
          <div>
            <p className="font-bold text-red-700 text-sm">EVACUATION MODE ACTIVE</p>
            <p className="text-xs text-red-600 mt-0.5">Quick roll call — tap a student card to mark as safe</p>
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="card p-4 mb-5 flex flex-wrap gap-4 items-end">
        <div>
          <label className="label">Course</label>
          <select className="input" style={{ width: 260 }} value={courseId} onChange={e => setCourseId(e.target.value)}>
            {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Date</label>
          <div className="flex items-center gap-1.5">
            <button onClick={() => { const d=new Date(date); d.setDate(d.getDate()-1); setDate(d.toISOString().split('T')[0]); }} className="p-1.5 border border-gray-200 rounded-lg hover:bg-gray-50"><ChevronLeft size={14} /></button>
            <input type="date" className="input" style={{ width: 148 }} value={date} onChange={e => setDate(e.target.value)} />
            <button onClick={() => { const d=new Date(date); d.setDate(d.getDate()+1); setDate(d.toISOString().split('T')[0]); }} className="p-1.5 border border-gray-200 rounded-lg hover:bg-gray-50"><ChevronRight size={14} /></button>
          </div>
        </div>
        <div className="flex gap-2 ml-auto">
          <button onClick={() => markAll('present')} className="text-xs font-medium px-3 py-2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg hover:bg-emerald-100">All Present</button>
          <button onClick={() => markAll('absent')}  className="text-xs font-medium px-3 py-2 bg-red-50 text-red-700 border border-red-200 rounded-lg hover:bg-red-100">All Absent</button>
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-4 gap-3 mb-5">
        {[
          { label: 'Present',  value: counts.present,  className: 'bg-emerald-50 border-emerald-200 text-emerald-700' },
          { label: 'Absent',   value: counts.absent,   className: 'bg-red-50 border-red-200 text-red-700' },
          { label: 'Late',     value: counts.late,     className: 'bg-amber-50 border-amber-200 text-amber-700' },
          { label: 'Rate',     value: `${rate}%`,      className: 'bg-blue-50 border-blue-200 text-blue-700' },
        ].map(s => (
          <div key={s.label} className={`rounded-xl border p-3 text-center ${s.className}`}>
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-xs font-medium mt-0.5 opacity-80">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Student grid */}
      <div className="card p-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {enrolled.map(student => {
            const status = temp[student.id] || 'present';
            const cfg = STATUS_CFG[status];
            return (
              <div key={student.id} className={`border-2 rounded-xl p-3 transition-all ${cfg.card}`}>
                <div className="flex items-center gap-2 mb-2.5">
                  <div className="w-8 h-8 rounded-full bg-brand-blue text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                    {student.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-gray-800 truncate">{student.name}</p>
                    <div className="flex items-center gap-1 mt-0.5">
                      <div className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                      <p className="text-[10px] text-gray-500 capitalize">{status}</p>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-1">
                  {(['present', 'absent', 'late', 'excused'] as Status[]).map(s => (
                    <button key={s} onClick={() => setStatus(student.id, s)}
                      className={`py-0.5 rounded text-[10px] font-bold border transition-all ${status === s ? STATUS_CFG[s].btn + ' border-transparent' : 'bg-white border-gray-200 text-gray-400 hover:border-gray-300'}`}>
                      {STATUS_CFG[s].label}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
          {enrolled.length === 0 && (
            <div className="col-span-full text-center py-10 text-sm text-gray-400">
              Select a course to mark attendance
            </div>
          )}
        </div>
      </div>

      {enrolled.length > 0 && (
        <div className="flex justify-end mt-4">
          <button className="btn-primary" onClick={save}>
            <UserCheck size={15} /> Save Attendance
          </button>
        </div>
      )}
    </div>
  );
}
