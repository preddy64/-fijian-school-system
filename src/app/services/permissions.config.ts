// Granular permission mapping derived from high-level roles.
// This prototype uses simple string arrays; adjust to backend claims when integrated.
export type Permission =
  | 'region.read' | 'region.create' | 'region.update' | 'region.delete'
  | 'school.read' | 'school.create' | 'school.update' | 'school.delete'
  | 'committee.read' | 'committee.create' | 'committee.update' | 'committee.delete'
  | 'teacher.read' | 'teacher.create' | 'teacher.update' | 'teacher.delete'
  | 'curriculum.read' | 'curriculum.create' | 'curriculum.update' | 'curriculum.delete'
  | 'schedule.read' | 'schedule.create' | 'schedule.update' | 'schedule.delete'
  | 'lesson.read' | 'lesson.create' | 'lesson.update' | 'lesson.delete'
  | 'assessmentTemplate.read' | 'assessmentTemplate.create' | 'assessmentTemplate.update' | 'assessmentTemplate.delete'
  | 'assessmentResult.read' | 'assessmentResult.create' | 'assessmentResult.update' | 'assessmentResult.delete'
  | 'data.export' | 'data.import' | 'roles.manage';

export const ROLE_PERMISSIONS: Record<string, Permission[]> = {
  Admin: [
    'region.read','region.create','region.update','region.delete',
    'school.read','school.create','school.update','school.delete',
    'committee.read','committee.create','committee.update','committee.delete',
    'teacher.read','teacher.create','teacher.update','teacher.delete',
    'curriculum.read','curriculum.create','curriculum.update','curriculum.delete',
    'schedule.read','schedule.create','schedule.update','schedule.delete',
    'lesson.read','lesson.create','lesson.update','lesson.delete',
    'assessmentTemplate.read','assessmentTemplate.create','assessmentTemplate.update','assessmentTemplate.delete',
    'assessmentResult.read','assessmentResult.create','assessmentResult.update','assessmentResult.delete',
    'data.export','data.import','roles.manage'
  ],
  RegionOfficer: [
    'region.read','region.update',
    'school.read','school.create','school.update',
    'teacher.read','teacher.create','teacher.update',
    'curriculum.read','curriculum.create','curriculum.update',
    'schedule.read','schedule.create','schedule.update',
    'lesson.read','lesson.create','lesson.update',
    'assessmentTemplate.read','assessmentTemplate.create','assessmentTemplate.update',
    'assessmentResult.read','assessmentResult.create','assessmentResult.update',
    'data.export'
  ],
  SchoolAdmin: [
    'school.read','school.update',
    'committee.read','committee.create','committee.update','committee.delete',
    'teacher.read','teacher.create','teacher.update','teacher.delete',
    'curriculum.read','curriculum.create','curriculum.update','curriculum.delete',
    'schedule.read','schedule.create','schedule.update','schedule.delete',
    'lesson.read','lesson.create','lesson.update','lesson.delete',
    'assessmentTemplate.read','assessmentTemplate.create','assessmentTemplate.update','assessmentTemplate.delete',
    'assessmentResult.read','assessmentResult.create','assessmentResult.update','assessmentResult.delete',
    'data.export'
  ],
  Teacher: [
    'teacher.read','curriculum.read','schedule.read','lesson.read','lesson.create','lesson.update',
    'assessmentTemplate.read','assessmentResult.read','assessmentResult.create','assessmentResult.update'
  ],
  CommitteeMember: [
    'committee.read','teacher.read','school.read'
  ]
};

export function expandRolesToPermissions(roles: string[]): Permission[] {
  const set = new Set<Permission>();
  roles.forEach(r => ROLE_PERMISSIONS[r]?.forEach(p => set.add(p)));
  return Array.from(set.values());
}
