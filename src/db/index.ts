import Dexie, { Table } from 'dexie';
import type {
  User, Course, Assignment, Submission, AttendanceRecord,
  SyllabusTopic, QuestionPaper, Exam, PracticeTest,
  CalendarEvent, DriveFile, DriveFolder, Announcement,
  AIConversation, OrgSettings, ActivityLog, Lesson
} from '../types';

export class ZohoLMSDatabase extends Dexie {
  users!: Table<User>;
  courses!: Table<Course>;
  assignments!: Table<Assignment>;
  submissions!: Table<Submission>;
  attendance!: Table<AttendanceRecord>;
  syllabus!: Table<SyllabusTopic>;
  questionPapers!: Table<QuestionPaper>;
  exams!: Table<Exam>;
  practiceTests!: Table<PracticeTest>;
  calendarEvents!: Table<CalendarEvent>;
  driveFiles!: Table<DriveFile>;
  driveFolders!: Table<DriveFolder>;
  announcements!: Table<Announcement>;
  aiConversations!: Table<AIConversation>;
  activityLogs!: Table<ActivityLog>;

  constructor() {
    super('ZohoLMSDB');
    this.version(1).stores({
      users: 'id, role, email, name',
      courses: 'id, teacherId, status, subject, grade',
      assignments: 'id, courseId, type, status, dueDate',
      submissions: 'id, assignmentId, studentId, status',
      attendance: 'id, courseId, date, studentId',
      syllabus: 'id, courseId, order',
      questionPapers: 'id, subject, grade, status',
      exams: 'id, courseId, type, status, scheduledDate',
      practiceTests: 'id, courseId',
      calendarEvents: 'id, date, type',
      driveFiles: 'id, folderId, uploadedBy, type',
      driveFolders: 'id, parentId',
      announcements: 'id, authorId, targetAudience, createdAt',
      aiConversations: 'id, tool, createdAt',
      activityLogs: 'id, userId, module, timestamp',
    });
  }
}

export const db = new ZohoLMSDatabase();
