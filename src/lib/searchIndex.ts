import MiniSearch from 'minisearch';
import { allLessons, modules } from '../data/curriculum';
import { labs } from '../data/labs';
import { glossary } from '../data/glossary';
import { questions } from '../data/questions';
import { projects } from '../data/projects';

export interface SearchItem {
  id: string;
  title: string;
  content: string;
  url: string;
  kind: 'Lesson' | 'Lab' | 'Glossary' | 'Question' | 'Project' | 'Module';
  module?: string;
}

const slugify = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const searchItems: SearchItem[] = [
  ...modules.map((module) => ({ id: `module-${module.id}`, title: module.title, content: `${module.description} ${module.lessons.map((lesson) => lesson.title).join(' ')}`, url: `/atlas#${module.id}`, kind: 'Module' as const, module: module.id })),
  ...allLessons.map((lesson) => ({ id: `lesson-${lesson.id}`, title: lesson.title, content: `${lesson.summary} ${lesson.title}`, url: `/learn/${lesson.module}/${lesson.id}`, kind: 'Lesson' as const, module: lesson.module })),
  ...labs.map((lab) => ({ id: `lab-${lab.id}`, title: lab.title, content: lab.description, url: `/labs/${lab.id}`, kind: 'Lab' as const, module: lab.module })),
  ...glossary.map((term) => ({ id: `glossary-${slugify(term.term)}`, title: term.term, content: `${term.symbol ?? ''} ${term.definition}`, url: `/glossary#${slugify(term.term)}`, kind: 'Glossary' as const, module: term.module })),
  ...questions.map((question) => ({ id: `question-${question.id}`, title: `${question.type}: ${question.lessonId}`, content: question.prompt, url: `/practice?question=${question.id}`, kind: 'Question' as const, module: question.module })),
  ...projects.map((project) => ({ id: `project-${project.slug}`, title: project.title, content: `${project.description} ${project.concepts.join(' ')}`, url: `/projects/${project.slug}`, kind: 'Project' as const })),
];

const miniSearch = new MiniSearch<SearchItem>({
  idField: 'id',
  fields: ['title', 'content', 'kind', 'module'],
  storeFields: ['id', 'title', 'url', 'kind', 'module'],
  searchOptions: { boost: { title: 3 }, prefix: true, fuzzy: 0.2 },
});
miniSearch.addAll(searchItems);

export function searchContent(query: string): SearchItem[] {
  const needle = query.trim();
  if (!needle) return searchItems.slice(0, 12);
  return miniSearch.search(needle).map((result) => searchItems.find((item) => item.id === result.id)).filter((item): item is SearchItem => Boolean(item));
}
