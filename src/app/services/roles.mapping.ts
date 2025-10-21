// Static username/email -> roles mapping for basic (non-OAuth) login mode.
// In production replace with backend lookup (e.g. /api/users/{id}/roles).
export const BASIC_ROLE_MAPPING: Record<string, string[]> = {
  'admin': ['Admin','Teacher','RegionOfficer','SchoolAdmin','CommitteeMember','Viewer'],
  'regionlead': ['RegionOfficer','Viewer'],
  'schoollead': ['SchoolAdmin','Teacher','Viewer'],
  'teacher1': ['Teacher','Viewer'],
  'committee1': ['CommitteeMember','Viewer'],
  'viewer': ['Viewer']
};

// Optional: default roles if user not found
export const DEFAULT_BASIC_ROLES: string[] = ['Viewer'];
