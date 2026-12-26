import raw from '@/content/curriculum.json';

export interface QuizQuestion {
  question: string;
  options: string[];
  answer: number;
  explain: string;
}

export interface LessonExample {
  title: string;
  intro: string;
  points: string[];
  code?: string;
}

export interface LessonMistake {
  title: string;
  wrong: string;
  right: string;
  why: string;
}

export interface LessonPractice {
  title: string;
  steps: string[];
  tip: string;
}

export interface Lesson {
  id: string;
  skillId: string;
  position: number;
  title: string;
  minutes: number;
  summary: string;
  goals: string[];
  example: LessonExample;
  mistake: LessonMistake;
  practice: LessonPractice;
  quiz: QuizQuestion[];
}

export type SkillColour = 'blue' | 'amber' | 'green';

export interface Skill {
  id: string;
  name: string;
  colour: SkillColour;
  tagline: string;
  description: string;
  outcome: string;
  lessons: Lesson[];
}

export interface ProjectStep {
  title: string;
  goal: string;
  actions: string[];
  tip: string;
}

export interface ProjectGuide {
  title: string;
  intro: string;
  steps: ProjectStep[];
  ideas: { title: string; detail: string }[];
  starterCode: string;
}

export interface Curriculum {
  creditsPerLesson: number;
  projectCost: number;
  skills: Skill[];
  project: ProjectGuide;
}

export const curriculum = raw as unknown as Curriculum;
export const CREDITS_PER_LESSON = curriculum.creditsPerLesson;
export const PROJECT_COST = curriculum.projectCost;
export const SKILLS: Skill[] = curriculum.skills;
export const PROJECT: ProjectGuide = curriculum.project;
export const LESSONS: Lesson[] = SKILLS.flatMap(skill => skill.lessons);
export const TOTAL_LESSONS = LESSONS.length;

const skillIndex = new Map(SKILLS.map(skill => [skill.id, skill]));
const lessonIndex = new Map(LESSONS.map(lesson => [lesson.id, lesson]));

export function getSkill(skillId: string): Skill | undefined {
  return skillIndex.get(skillId);
}

export function getLesson(lessonId: string): Lesson | undefined {
  return lessonIndex.get(lessonId);
}

export function getLessonSkill(lesson: Lesson): Skill | undefined {
  return skillIndex.get(lesson.skillId);
}

export function lessonTitle(lessonId: string): string {
  return lessonIndex.get(lessonId)?.title ?? 'Lesson';
}

export function nextLessonAfter(lessonId: string): Lesson | undefined {
  const index = LESSONS.findIndex(lesson => lesson.id === lessonId);
  return index >= 0 ? LESSONS[index + 1] : undefined;
}

/** Tailwind class groups for the three skill colours. Class names stay literal so Tailwind keeps them. */
export const SKILL_THEME: Record<
  SkillColour,
  { solid: string; soft: string; text: string; border: string; button: string }
> = {
  blue: {
    solid: 'bg-accent-blue',
    soft: 'bg-accent-blue/15',
    text: 'text-[#1b57c9]',
    border: 'border-accent-blue',
    button: 'bg-accent-blue'
  },
  amber: {
    solid: 'bg-secondary',
    soft: 'bg-secondary/25',
    text: 'text-[#7a5200]',
    border: 'border-secondary',
    button: 'bg-secondary'
  },
  green: {
    solid: 'bg-accent-green',
    soft: 'bg-accent-green/15',
    text: 'text-[#0f7a36]',
    border: 'border-accent-green',
    button: 'bg-accent-green'
  }
};
