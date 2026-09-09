export type ChapterId = 'introduction' | 'tools-pipeline' | 'rendering' | 'production';
export type MaterialStatus = 'published' | 'coming-soon' | 'canvas-only';

export interface CourseLink {
  label: string;
  href?: string;
  availability: 'public' | 'enrolled';
}

export interface CourseMeta {
  code: string;
  title: string;
  term: string;
  startDate: string;
  endDate: string;
  finalDate: string;
  meetingTime: string;
  location: string;
  instructionMode: string;
  description: string;
  links: CourseLink[];
}

export interface CourseChapter {
  id: ChapterId;
  number: number;
  title: string;
  shortTitle: string;
  color: 'cyan' | 'coral' | 'orange' | 'mint';
  summary: string;
}

export interface CourseMaterial {
  label: string;
  status: MaterialStatus;
  href?: string;
  type?: 'slides' | 'reading' | 'video' | 'starter-files';
}

export interface WeekRecord {
  number: number;
  date: string;
  chapter: ChapterId;
  topic: string;
  presenter?: string;
  assignments: string[];
  dueDate?: string;
  dueTime?: string;
  materials: CourseMaterial[];
  slug: string;
  hasDetail: boolean;
}

export interface OfficeHour {
  day: string;
  time: string;
  mode: string;
  href?: string;
}

export interface StaffMember {
  name: string;
  role: string;
  group: 'instructor' | 'assistant';
  specialties: string[];
  bio: string;
  email?: string;
  discord?: string;
  portfolio?: string;
  image?: string;
  imageAlt?: string;
  officeHours: OfficeHour[];
  verified: boolean;
}

export interface ResourceLink {
  label: string;
  category: 'required-software' | 'optional-software' | 'course-link' | 'reading';
  description: string;
  href?: string;
  availability: 'public' | 'enrolled';
}

export interface AssignmentSummary {
  title: string;
  weight: number;
  timing?: string;
  description: string;
}

export interface FinalProjectPhase {
  phase: string;
  timing: string;
  weight: number;
  purpose: string;
}

export interface CourseData {
  meta: CourseMeta;
  learningGoals: string[];
  chapters: CourseChapter[];
  weeks: WeekRecord[];
  finals: {
    date: string;
    topic: string;
    assignments: string[];
    dueDate?: string;
    dueTime?: string;
  };
  staff: StaffMember[];
  resources: ResourceLink[];
  assignments: AssignmentSummary[];
  finalProject: FinalProjectPhase[];
}
