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
  kind?: 'canvas' | 'external';
  href?: string;
  type?: 'slides' | 'reading' | 'video' | 'starter-files';
}

export interface WeekRecord {
  number: number;
  date: string;
  chapter: ChapterId;
  topic: string;
  presenter?: string;
  materials: CourseMaterial[];
  slug: string;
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
  category:
    | 'required-software'
    | 'optional-software'
    | 'python-automation'
    | 'maya-usd'
    | 'unreal-tooling'
    | 'shaders-materials'
    | 'profiling-optimization'
    | 'course-link';
  kind: 'external' | 'download' | 'canvas';
  description: string;
  href?: string;
  availability: 'public' | 'enrolled';
}

export interface GradingCategory {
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
  };
  staff: StaffMember[];
  resources: ResourceLink[];
  gradingCategories: GradingCategory[];
  finalProject: FinalProjectPhase[];
}
