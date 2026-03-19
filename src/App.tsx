import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { HomePage } from './pages/Home';
import { CoursesPage } from './pages/Academics/Courses';
import { AssignmentsPage } from './pages/Academics/Assignments';
import { AttendancePage } from './pages/Academics/Attendance';
import { SyllabusPage } from './pages/Academics/Syllabus';
import { QuestionPaperPage } from './pages/Academics/QuestionPaper';
import { ExamsPage } from './pages/Academics/Exams';
import { PracticeTestsPage } from './pages/Academics/PracticeTests';
import { CalendarPage } from './pages/NonAcademics/Calendar';
import { DrivePage } from './pages/NonAcademics/Drive';
import { AnnouncementsPage } from './pages/NonAcademics/Announcements';
import { AIAssistantPage } from './pages/AIAssistant';
import { SettingsPage } from './pages/Settings';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/academics/courses" element={<CoursesPage />} />
        <Route path="/academics/assignments" element={<AssignmentsPage />} />
        <Route path="/academics/attendance" element={<AttendancePage />} />
        <Route path="/academics/syllabus" element={<SyllabusPage />} />
        <Route path="/academics/question-paper" element={<QuestionPaperPage />} />
        <Route path="/academics/exams" element={<ExamsPage />} />
        <Route path="/academics/practice-tests" element={<PracticeTestsPage />} />
        <Route path="/non-academics/calendar" element={<CalendarPage />} />
        <Route path="/non-academics/drive" element={<DrivePage />} />
        <Route path="/non-academics/announcements" element={<AnnouncementsPage />} />
        <Route path="/ai-assistant" element={<AIAssistantPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
