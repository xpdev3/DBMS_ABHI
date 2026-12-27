import type { LessonGuide } from '../lessonTypes';
import { module01Guides } from './module01';
import { module02Guides } from './module02';
import { module03Guides } from './module03';
import { module04Guides } from './module04';
import { module05Guides } from './module05';
import { module06Guides } from './module06';
import { module07Guides } from './module07';
import { module08Guides } from './module08';
import { module09Guides } from './module09';
import { module10Guides } from './module10';
import { module11Guides } from './module11';
import { module12Guides } from './module12';
import { module13Guides } from './module13';
import { module14Guides } from './module14';

// One authored guide per curriculum lesson. Module 07's existing pilot content
// takes precedence in getLessonContent; these records remain available as a
// research fallback and for future non-pilot lessons.
export const lessonGuides: Record<string, LessonGuide> = {
  ...module01Guides,
  ...module02Guides,
  ...module03Guides,
  ...module04Guides,
  ...module05Guides,
  ...module06Guides,
  ...module07Guides,
  ...module08Guides,
  ...module09Guides,
  ...module10Guides,
  ...module11Guides,
  ...module12Guides,
  ...module13Guides,
  ...module14Guides,
};
