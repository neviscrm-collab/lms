// ─── Core Types ────────────────────────────────────────────────────────────

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'teacher' | 'student' | 'parent';
  avatar?: string;
  phone?: string;
  branch?: string;
  createdAt: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  subject: string;
  grade: string;
  teacherId: string;
  status: 'draft' | 'published';
  thumbnail?: string;
  lessons: Lesson[];
  enrollments: string[]; // student ids
  createdAt: string;
  updatedAt: string;
}

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  content: string;
  type: 'video' | 'document' | 'quiz' | 'live';
  duration?: number;
  order: number;
  completed?: boolean;
}

export interface Assignment {
  id: string;
  courseId: string;
  title: string;
  description: string;
  type: 'written' | 'mcq' | 'pdf_annotation' | 'multimedia' | 'coding';
  dueDate: string;
  maxScore: number;
  status: 'draft' | 'published' | 'closed';
  questions?: Question[];
  createdAt: string;
}

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  studentName: string;
  content: string;
  files?: string[];
  score?: number;
  maxScore: number;
  feedback?: string;
  status: 'submitted' | 'graded' | 'returned' | 'late';
  submittedAt: string;
  gradedAt?: string;
}

export interface Question {
  id: string;
  text: string;
  type: 'mcq' | 'long_answer' | 'coding' | 'case_based' | 'true_false';
  options?: string[];
  correctAnswer?: string | number;
  marks: number;
  subject?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
}

export interface AttendanceRecord {
  id: string;
  courseId: string;
  date: string;
  studentId: string;
  studentName: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  markedAt: string;
}

export interface SyllabusTopic {
  id: string;
  courseId: string;
  title: string;
  description?: string;
  order: number;
  completed: boolean;
  linkedAssignments: string[];
  linkedExams: string[];
  completedDate?: string;
}

export interface QuestionPaper {
  id: string;
  title: string;
  subject: string;
  grade: string;
  duration: number; // minutes
  totalMarks: number;
  questions: Question[];
  createdAt: string;
  status: 'draft' | 'published';
}

export interface Exam {
  id: string;
  title: string;
  questionPaperId?: string;
  courseId: string;
  type: 'mcq' | 'written' | 'audio' | 'video' | 'mixed';
  scheduledDate: string;
  duration: number;
  status: 'scheduled' | 'ongoing' | 'completed';
  results?: ExamResult[];
}

export interface ExamResult {
  studentId: string;
  studentName: string;
  score: number;
  maxScore: number;
  submittedAt: string;
}

export interface PracticeTest {
  id: string;
  title: string;
  courseId: string;
  questions: Question[];
  attempts: PracticeAttempt[];
  maxAttempts: number;
}

export interface PracticeAttempt {
  studentId: string;
  attemptNumber: number;
  score: number;
  answers: Record<string, string>;
  completedAt: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  endDate?: string;
  type: 'exam' | 'assignment' | 'holiday' | 'event' | 'class';
  description?: string;
  color?: string;
  courseId?: string;
}

export interface DriveFile {
  id: string;
  name: string;
  type: string;
  size: number;
  folderId?: string;
  uploadedBy: string;
  createdAt: string;
  url?: string;
  content?: string; // base64
}

export interface DriveFolder {
  id: string;
  name: string;
  parentId?: string;
  createdAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  authorId: string;
  authorName: string;
  targetAudience: 'all' | 'teachers' | 'students' | 'parents';
  attachments?: string[];
  likes: number;
  comments: AnnouncementComment[];
  createdAt: string;
  pinned: boolean;
}

export interface AnnouncementComment {
  id: string;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: string;
}

export interface AIConversation {
  id: string;
  title: string;
  messages: AIMessage[];
  tool?: 'lesson_planner' | 'mcq_generator' | 'teaching_tips' | 'general';
  createdAt: string;
}

export interface AIMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
}

export interface OrgSettings {
  name: string;
  logo?: string;
  branches: Branch[];
  aiProvider: 'openai' | 'anthropic' | 'gemini';
  aiApiKey: string;
  currentBranch: string;
  theme: 'light' | 'dark';
  timezone: string;
  academicYear: string;
}

export interface Branch {
  id: string;
  name: string;
  location: string;
  isParent: boolean;
}

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  module: string;
  timestamp: string;
}
