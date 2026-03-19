import { db } from './index';
import { nanoid } from '../utils/id';

export async function seedDatabase() {
  const userCount = await db.users.count();
  if (userCount > 0) return; // Already seeded

  const now = new Date().toISOString();
  const adminId = 'user-admin-1';
  const teacher1 = 'user-teacher-1';
  const teacher2 = 'user-teacher-2';
  const student1 = 'user-student-1';
  const student2 = 'user-student-2';
  const student3 = 'user-student-3';

  // Users
  await db.users.bulkAdd([
    { id: adminId, name: 'Dr. Priya Sharma', email: 'admin@school.edu', role: 'admin', branch: 'Main Campus', createdAt: now },
    { id: teacher1, name: 'Mr. Rajesh Kumar', email: 'rajesh@school.edu', role: 'teacher', branch: 'Main Campus', createdAt: now },
    { id: teacher2, name: 'Ms. Ananya Iyer', email: 'ananya@school.edu', role: 'teacher', branch: 'Main Campus', createdAt: now },
    { id: student1, name: 'Arjun Patel', email: 'arjun@students.edu', role: 'student', branch: 'Main Campus', createdAt: now },
    { id: student2, name: 'Sneha Nair', email: 'sneha@students.edu', role: 'student', branch: 'Main Campus', createdAt: now },
    { id: student3, name: 'Vikram Singh', email: 'vikram@students.edu', role: 'student', branch: 'Main Campus', createdAt: now },
  ]);

  // Courses
  const course1 = nanoid();
  const course2 = nanoid();
  const course3 = nanoid();
  await db.courses.bulkAdd([
    {
      id: course1, title: 'Mathematics - Grade 10', description: 'Complete Grade 10 Mathematics covering Algebra, Geometry and Statistics.',
      subject: 'Mathematics', grade: 'Grade 10', teacherId: teacher1, status: 'published',
      lessons: [
        { id: nanoid(), courseId: course1, title: 'Introduction to Algebra', content: 'Algebraic expressions and equations...', type: 'document', order: 1, duration: 45 },
        { id: nanoid(), courseId: course1, title: 'Quadratic Equations', content: 'Solving quadratic equations using different methods...', type: 'video', order: 2, duration: 60 },
        { id: nanoid(), courseId: course1, title: 'Geometry Basics', content: 'Lines, angles and triangles...', type: 'document', order: 3, duration: 45 },
      ],
      enrollments: [student1, student2, student3], createdAt: now, updatedAt: now,
    },
    {
      id: course2, title: 'Physics - Grade 11', description: 'Advanced Physics for Grade 11 students including Mechanics and Thermodynamics.',
      subject: 'Physics', grade: 'Grade 11', teacherId: teacher1, status: 'published',
      lessons: [
        { id: nanoid(), courseId: course2, title: 'Laws of Motion', content: 'Newtons three laws of motion...', type: 'video', order: 1, duration: 50 },
        { id: nanoid(), courseId: course2, title: 'Work and Energy', content: 'Work done by a force...', type: 'document', order: 2, duration: 45 },
      ],
      enrollments: [student1, student3], createdAt: now, updatedAt: now,
    },
    {
      id: course3, title: 'English Literature - Grade 9', description: 'Exploring classic and contemporary literature for Grade 9.',
      subject: 'English', grade: 'Grade 9', teacherId: teacher2, status: 'published',
      lessons: [
        { id: nanoid(), courseId: course3, title: 'Shakespeare: Romeo & Juliet', content: 'Analysis of the classic play...', type: 'document', order: 1, duration: 60 },
        { id: nanoid(), courseId: course3, title: 'Essay Writing Skills', content: 'Structure and techniques for academic essays...', type: 'document', order: 2, duration: 45 },
      ],
      enrollments: [student2, student3], createdAt: now, updatedAt: now,
    },
  ]);

  // Assignments
  const assign1 = nanoid();
  const assign2 = nanoid();
  await db.assignments.bulkAdd([
    {
      id: assign1, courseId: course1, title: 'Algebra Problem Set 1', description: 'Solve 20 algebraic equations from Chapter 2.',
      type: 'written', dueDate: new Date(Date.now() + 7 * 86400000).toISOString(),
      maxScore: 100, status: 'published',
      questions: [], createdAt: now,
    },
    {
      id: assign2, courseId: course1, title: 'Geometry MCQ Quiz', description: 'Multiple choice questions on basic geometry.',
      type: 'mcq', dueDate: new Date(Date.now() + 3 * 86400000).toISOString(),
      maxScore: 50, status: 'published',
      questions: [
        { id: nanoid(), text: 'What is the sum of angles in a triangle?', type: 'mcq', options: ['90°', '180°', '270°', '360°'], correctAnswer: 1, marks: 5 },
        { id: nanoid(), text: 'A right angle measures:', type: 'mcq', options: ['45°', '60°', '90°', '120°'], correctAnswer: 2, marks: 5 },
        { id: nanoid(), text: 'The area of a rectangle is:', type: 'mcq', options: ['2(l+b)', 'l×b', 'l+b', 'l²'], correctAnswer: 1, marks: 5 },
      ],
      createdAt: now,
    },
  ]);

  // Submissions
  await db.submissions.bulkAdd([
    { id: nanoid(), assignmentId: assign1, studentId: student1, studentName: 'Arjun Patel', content: 'Solution to problem set...', score: 87, maxScore: 100, feedback: 'Good work! Minor errors in Q5 and Q12.', status: 'graded', submittedAt: now, gradedAt: now },
    { id: nanoid(), assignmentId: assign1, studentId: student2, studentName: 'Sneha Nair', content: 'My solutions...', maxScore: 100, status: 'submitted', submittedAt: now },
    { id: nanoid(), assignmentId: assign2, studentId: student3, studentName: 'Vikram Singh', content: 'Answers: 1-B, 2-C, 3-B', score: 15, maxScore: 50, status: 'graded', submittedAt: now, gradedAt: now },
  ]);

  // Attendance
  const dates = [0, 1, 2, 3, 4].map(d => new Date(Date.now() - d * 86400000).toISOString().split('T')[0]);
  for (const date of dates) {
    await db.attendance.bulkAdd([
      { id: nanoid(), courseId: course1, date, studentId: student1, studentName: 'Arjun Patel', status: 'present', markedAt: now },
      { id: nanoid(), courseId: course1, date, studentId: student2, studentName: 'Sneha Nair', status: date === dates[1] ? 'absent' : 'present', markedAt: now },
      { id: nanoid(), courseId: course1, date, studentId: student3, studentName: 'Vikram Singh', status: 'present', markedAt: now },
    ]);
  }

  // Syllabus
  await db.syllabus.bulkAdd([
    { id: nanoid(), courseId: course1, title: 'Chapter 1: Number Systems', order: 1, completed: true, linkedAssignments: [], linkedExams: [], completedDate: now },
    { id: nanoid(), courseId: course1, title: 'Chapter 2: Algebra', order: 2, completed: true, linkedAssignments: [assign1], linkedExams: [], completedDate: now },
    { id: nanoid(), courseId: course1, title: 'Chapter 3: Geometry', order: 3, completed: false, linkedAssignments: [assign2], linkedExams: [] },
    { id: nanoid(), courseId: course1, title: 'Chapter 4: Statistics', order: 4, completed: false, linkedAssignments: [], linkedExams: [] },
    { id: nanoid(), courseId: course1, title: 'Chapter 5: Probability', order: 5, completed: false, linkedAssignments: [], linkedExams: [] },
  ]);

  // Question Paper
  const qp1 = nanoid();
  await db.questionPapers.bulkAdd([
    {
      id: qp1, title: 'Mathematics Mid-Term 2024', subject: 'Mathematics', grade: 'Grade 10',
      duration: 120, totalMarks: 80, status: 'published', createdAt: now,
      questions: [
        { id: nanoid(), text: 'Solve: 2x² + 5x - 3 = 0', type: 'long_answer', marks: 5, difficulty: 'medium' },
        { id: nanoid(), text: 'Which of the following is a rational number?', type: 'mcq', options: ['√2', 'π', '3/4', '√3'], correctAnswer: 2, marks: 2, difficulty: 'easy' },
        { id: nanoid(), text: 'Find the area of a triangle with base 8cm and height 6cm', type: 'long_answer', marks: 4, difficulty: 'easy' },
        { id: nanoid(), text: 'If P(A) = 0.3, find P(A\')', type: 'long_answer', marks: 3, difficulty: 'easy' },
      ],
    },
  ]);

  // Exams
  await db.exams.bulkAdd([
    {
      id: nanoid(), title: 'Mathematics Mid-Term', questionPaperId: qp1, courseId: course1,
      type: 'mcq', scheduledDate: new Date(Date.now() + 14 * 86400000).toISOString(),
      duration: 120, status: 'scheduled', results: [],
    },
    {
      id: nanoid(), title: 'Physics Unit Test', courseId: course2,
      type: 'written', scheduledDate: new Date(Date.now() + 7 * 86400000).toISOString(),
      duration: 60, status: 'scheduled', results: [],
    },
  ]);

  // Calendar Events
  await db.calendarEvents.bulkAdd([
    { id: nanoid(), title: 'Mathematics Mid-Term Exam', date: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0], type: 'exam', description: 'Grade 10 Math exam', color: '#ef4444', courseId: course1 },
    { id: nanoid(), title: 'Physics Unit Test', date: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0], type: 'exam', color: '#f97316', courseId: course2 },
    { id: nanoid(), title: 'Algebra Assignment Due', date: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0], type: 'assignment', color: '#3b82f6', courseId: course1 },
    { id: nanoid(), title: 'Annual Sports Day', date: new Date(Date.now() + 21 * 86400000).toISOString().split('T')[0], type: 'event', color: '#10b981' },
    { id: nanoid(), title: 'Summer Vacation', date: new Date(Date.now() + 60 * 86400000).toISOString().split('T')[0], type: 'holiday', color: '#8b5cf6' },
    { id: nanoid(), title: 'Parent-Teacher Meeting', date: new Date(Date.now() + 10 * 86400000).toISOString().split('T')[0], type: 'event', color: '#06b6d4' },
  ]);

  // Drive Folders
  const folder1 = nanoid();
  const folder2 = nanoid();
  await db.driveFolders.bulkAdd([
    { id: folder1, name: 'Mathematics Resources', createdAt: now },
    { id: folder2, name: 'Physics Notes', createdAt: now },
    { id: nanoid(), name: 'Question Papers', parentId: folder1, createdAt: now },
  ]);

  // Drive Files
  await db.driveFiles.bulkAdd([
    { id: nanoid(), name: 'Algebra_Notes.pdf', type: 'application/pdf', size: 245000, folderId: folder1, uploadedBy: teacher1, createdAt: now },
    { id: nanoid(), name: 'Geometry_Worksheet.docx', type: 'application/docx', size: 123000, folderId: folder1, uploadedBy: teacher1, createdAt: now },
    { id: nanoid(), name: 'Laws_of_Motion.mp4', type: 'video/mp4', size: 52000000, folderId: folder2, uploadedBy: teacher1, createdAt: now },
    { id: nanoid(), name: 'Chapter1_Summary.pdf', type: 'application/pdf', size: 89000, uploadedBy: teacher2, createdAt: now },
  ]);

  // Announcements
  await db.announcements.bulkAdd([
    {
      id: nanoid(), title: 'Welcome Back to the New Semester!', content: 'Dear students and parents, we are excited to welcome everyone back for the new academic semester. Please review the updated timetable on the portal.',
      authorId: adminId, authorName: 'Dr. Priya Sharma', targetAudience: 'all',
      likes: 24, comments: [], createdAt: new Date(Date.now() - 2 * 86400000).toISOString(), pinned: true,
    },
    {
      id: nanoid(), title: 'Mathematics Exam Schedule Released', content: 'The schedule for the upcoming Mid-Term examinations has been released. Students are advised to start preparation early.',
      authorId: teacher1, authorName: 'Mr. Rajesh Kumar', targetAudience: 'students',
      likes: 12, comments: [], createdAt: new Date(Date.now() - 86400000).toISOString(), pinned: false,
    },
    {
      id: nanoid(), title: 'Annual Sports Day Registration Open', content: 'Registration for Annual Sports Day is now open. Students can register for up to 3 events. Last date: This Friday.',
      authorId: adminId, authorName: 'Dr. Priya Sharma', targetAudience: 'all',
      likes: 45, comments: [], createdAt: now, pinned: false,
    },
  ]);

  // Practice Tests
  await db.practiceTests.bulkAdd([
    {
      id: nanoid(), title: 'Algebra Practice - Chapter 2', courseId: course1, maxAttempts: 3, attempts: [],
      questions: [
        { id: nanoid(), text: 'Solve: x + 5 = 12', type: 'mcq', options: ['5', '7', '17', '60'], correctAnswer: 1, marks: 1 },
        { id: nanoid(), text: 'What is 3² + 4²?', type: 'mcq', options: ['25', '49', '7', '12'], correctAnswer: 0, marks: 1 },
        { id: nanoid(), text: 'Simplify: 2x + 3x', type: 'mcq', options: ['5x', '6x', '5x²', '23x'], correctAnswer: 0, marks: 1 },
      ],
    },
  ]);

  // Activity Logs
  await db.activityLogs.bulkAdd([
    { id: nanoid(), userId: teacher1, userName: 'Mr. Rajesh Kumar', action: 'Created assignment "Algebra Problem Set 1"', module: 'Assignments', timestamp: new Date(Date.now() - 3600000).toISOString() },
    { id: nanoid(), userId: student1, userName: 'Arjun Patel', action: 'Submitted assignment "Algebra Problem Set 1"', module: 'Assignments', timestamp: new Date(Date.now() - 1800000).toISOString() },
    { id: nanoid(), userId: teacher1, userName: 'Mr. Rajesh Kumar', action: 'Marked attendance for Mathematics class', module: 'Attendance', timestamp: new Date(Date.now() - 900000).toISOString() },
    { id: nanoid(), userId: adminId, userName: 'Dr. Priya Sharma', action: 'Published announcement "Welcome Back"', module: 'Announcements', timestamp: new Date(Date.now() - 600000).toISOString() },
  ]);

  console.log('[ZohoLMS] Database seeded successfully');
}
