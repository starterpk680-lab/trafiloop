/*
 * Text for the landing page, kept apart from layout so it can later come
 * from a CMS. "available" marks what the product does today; everything
 * else is labelled as coming soon on the page.
 */

export type Availability = 'available' | 'partly' | 'soon';

export interface Module {
  id: string;
  title: string;
  summary: string;
  availability: Availability;
  points: { text: string; ready: boolean }[];
}

export const MODULES: Module[] = [
  {
    id: 'students',
    title: 'Student management',
    summary:
      'One complete record for every learner, from admission day to graduation, with guardians, class and fee history in the same place.',
    availability: 'available',
    points: [
      { text: 'Student registration with admission numbers', ready: true },
      { text: 'Complete profiles with guardians and contacts', ready: true },
      { text: 'Class and section assignment', ready: true },
      { text: 'Individual fee for every student', ready: true },
      { text: 'Academic history across years', ready: false },
    ],
  },
  {
    id: 'staff',
    title: 'Staff management',
    summary:
      'Teachers and employees on one register, each with their own salary and a dated record of every raise.',
    availability: 'partly',
    points: [
      { text: 'Teacher and employee registration', ready: true },
      { text: 'Individual salary for each person', ready: true },
      { text: 'Salary raises with dated history', ready: true },
      { text: 'Staff sign-ins with roles and permissions', ready: true },
      { text: 'Staff attendance and monthly payroll runs', ready: false },
    ],
  },
  {
    id: 'fees',
    title: 'Fee management',
    summary:
      'Fifty students in one class can pay fifty different amounts. Set each fee, raise many at once, and keep every past amount on record.',
    availability: 'partly',
    points: [
      { text: 'Individual fee structure for every student', ready: true },
      { text: 'Discounts and adjustments, recorded with a reason', ready: true },
      { text: 'Bulk raises by percentage or fixed amount', ready: true },
      { text: 'Fees in your own currency', ready: true },
      { text: 'Monthly collection, receipts and outstanding balances', ready: false },
    ],
  },
  {
    id: 'attendance',
    title: 'Attendance management',
    summary:
      'Mark daily attendance for students and staff in seconds and see monthly summaries without counting registers.',
    availability: 'soon',
    points: [
      { text: 'Daily attendance by class', ready: false },
      { text: 'Student attendance records', ready: false },
      { text: 'Staff attendance', ready: false },
      { text: 'Monthly attendance reports', ready: false },
    ],
  },
  {
    id: 'exams',
    title: 'Examination management',
    summary:
      'Create exams, enter marks once, and let results, report cards and printable papers follow automatically.',
    availability: 'soon',
    points: [
      { text: 'Exam and test creation', ready: false },
      { text: 'Marks entry with automatic result calculation', ready: false },
      { text: 'Report cards', ready: false },
      { text: 'PDF examination papers and direct printing', ready: false },
    ],
  },
  {
    id: 'parents',
    title: 'Parent communication',
    summary:
      'Keep every family informed about homework, announcements and their own child, without group chats or lost notes.',
    availability: 'soon',
    points: [
      { text: 'Student-specific notifications', ready: false },
      { text: 'Homework and assignments', ready: false },
      { text: 'Announcements to classes or the whole institute', ready: false },
      { text: 'SMS and WhatsApp messages', ready: false },
    ],
  },
  {
    id: 'reports',
    title: 'Reports and analytics',
    summary:
      'See enrolment, fees, attendance and results as clear charts, so decisions start from facts rather than guesses.',
    availability: 'soon',
    points: [
      { text: 'Student statistics', ready: false },
      { text: 'Fee and salary summaries', ready: false },
      { text: 'Attendance analytics', ready: false },
      { text: 'Academic performance reports', ready: false },
    ],
  },
  {
    id: 'branches',
    title: 'Multi-branch management',
    summary:
      'Run several campuses from one account, with each branch keeping its own records and you seeing them side by side.',
    availability: 'soon',
    points: [
      { text: 'Multiple campuses under one owner', ready: false },
      { text: 'Branch-specific records', ready: false },
      { text: 'Central management and comparison', ready: false },
    ],
  },
];

export const AVAILABILITY_LABEL: Record<Availability, string> = {
  available: 'Available now',
  partly: 'Available, more coming',
  soon: 'Coming soon',
};

export const PROBLEMS = [
  'Attendance written by hand in registers',
  'Fees tracked in notebooks and spreadsheets',
  'Exam records kept on paper',
  'Student details scattered across files',
  'Reports that take days to put together',
  'Parents who hear about problems too late',
];

export const SOLUTIONS = [
  'Every student record digital and searchable',
  'Attendance marked in seconds (coming soon)',
  'An individual fee for each student, with history',
  'Exams and results in one place (coming soon)',
  'Instant answers instead of end-of-month counting',
  'Organised parent updates (coming soon)',
];

export const STEPS = [
  {
    title: 'Register your institution',
    text: 'Tell us your institute’s name, country and contact details. It takes about five minutes, and we review every application so only real institutes join.',
  },
  {
    title: 'Add your classes, students and staff',
    text: 'Create classes and sections, add students with their own fees, and add staff with their own salaries. Invite your team with the right permissions.',
  },
  {
    title: 'Manage everything from one dashboard',
    text: 'Raise fees, update salaries and look up any student from any device. Your first seven days are free from the day you are approved.',
  },
];

export const AUDIENCES = [
  {
    id: 'schools',
    title: 'Schools',
    text: 'Primary and secondary schools with many classes and sections, where every family may have agreed a different fee.',
  },
  {
    id: 'academies',
    title: 'Academies',
    text: 'Subject and skills academies that run batches, enrol students throughout the year and change fees as courses grow.',
  },
  {
    id: 'coaching',
    title: 'Coaching centers',
    text: 'Test-preparation and coaching centers that need clean student records, individual fees and a clear view of staff costs.',
  },
  {
    id: 'tuition',
    title: 'Tuition centers',
    text: 'Small tuition centers that want to stop juggling notebooks and keep every student, fee and teacher in one tidy place.',
  },
];

export const SECURITY = [
  {
    title: 'Secure sign-in',
    text: 'Passwords are stored as strong one-way hashes, sign-in links expire, and repeated failed attempts are slowed down.',
  },
  {
    title: 'Role-based access',
    text: 'Owners, admins, accountants and teachers each see only what their role allows. You decide who joins your workspace.',
  },
  {
    title: 'Your data stays yours',
    text: 'Every institute’s records are kept apart from every other institute’s. One school can never see another’s students.',
  },
  {
    title: 'Protected information',
    text: 'Pages are served over encrypted connections, and sensitive settings never appear in the browser.',
  },
  {
    title: 'A record of every change',
    text: 'Important actions such as fee raises and approvals are written to an activity log with who did them and when.',
  },
  {
    title: 'Backups you control',
    text: 'Your database runs on your hosting, so you can back it up on the schedule that suits you.',
  },
];

/** Real reviews go here once institutes share them. Until then the section shows scenarios. */
export const TESTIMONIALS: { quote: string; name: string; role: string; institute: string }[] = [];

export const SCENARIOS = [
  {
    title: 'Fifty students, fifty different fees',
    text: 'A class where siblings, scholarships and early-admission discounts mean almost nobody pays the same. Each student keeps their own amount and its full history.',
  },
  {
    title: 'A raise for everyone in March',
    text: 'The new session brings a 10% fee increase. Apply it to a whole class or the whole institute in one step, and every old amount stays on record.',
  },
  {
    title: 'A teacher’s salary over five years',
    text: 'Every raise is saved with its date and reason, so a salary conversation starts from the facts rather than from memory.',
  },
  {
    title: 'An accountant who shouldn’t see everything',
    text: 'Give your accountant access to fees and salaries, and your teachers access to their classes, without sharing the owner’s password.',
  },
];

export const FAQS = [
  {
    q: 'What is this school management software?',
    a: 'Trafiloop is an online platform where schools, academies, coaching centers and tuition centers keep their students, staff, fees and salaries in one secure workspace. You use it in a web browser on a computer, tablet or phone, with nothing to install.',
  },
  {
    q: 'Can small schools use this platform?',
    a: 'Yes. A tuition center with twenty students uses the same tools as a large school. You only add what you have, and plans are sized by the number of students and staff.',
  },
  {
    q: 'Can academies use the platform?',
    a: 'Yes. Academies and coaching centers can organise students into classes or batches, enrol new students at any time, and set an individual fee for each one.',
  },
  {
    q: 'Can I manage different fee amounts for individual students?',
    a: 'Yes, and this is at the heart of Trafiloop. Every student has their own fee. When you change it, the old amount is kept with its date and reason, and you can raise many fees at once by a percentage or a fixed amount.',
  },
  {
    q: 'Can I manage teacher salaries individually?',
    a: 'Yes. Every staff member has their own salary, and each raise is saved as dated history. Monthly payroll runs are planned for a later release.',
  },
  {
    q: 'Can I generate examination papers?',
    a: 'Not yet. Examinations, results, report cards and printable PDF papers are on our roadmap and will be added to every plan when they are ready.',
  },
  {
    q: 'Can parents receive notifications?',
    a: 'Not yet. Parent communication, homework and announcements, including SMS and WhatsApp messages, are planned. Today the platform is used by your institute’s own team.',
  },
  {
    q: 'Can I manage multiple branches?',
    a: 'Not yet in one account. Each campus can have its own workspace today, and a combined multi-branch view is planned.',
  },
  {
    q: 'Is there a free trial?',
    a: 'Yes. Every institute gets seven days free from the day its registration is approved. You don’t need a card to start.',
  },
  {
    q: 'How can I subscribe?',
    a: 'Register your institute, and once you are approved your billing page shows the plans in your currency. You can pay by card or by bank transfer, and change plans at any time.',
  },
];
