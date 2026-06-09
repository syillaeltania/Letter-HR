import type { UserRole } from '@/types';

export const roleLabels: Record<UserRole, string> = {
  ADMIN_HR: 'Admin HR',
  STAFF_HR: 'Staff HR',
  APPROVER: 'Approver',
  VIEWER: 'Viewer',
};

export const routePermissions: Record<string, UserRole[]> = {
  dashboard: ['ADMIN_HR', 'STAFF_HR', 'APPROVER', 'VIEWER'],
  users: ['ADMIN_HR'],
  categories: ['ADMIN_HR', 'STAFF_HR'],
  templates: ['ADMIN_HR', 'STAFF_HR'],
  letters: ['ADMIN_HR', 'STAFF_HR', 'APPROVER', 'VIEWER'],
  outgoingLetterNumbers: ['ADMIN_HR', 'STAFF_HR', 'APPROVER', 'VIEWER'],
  createLetter: ['ADMIN_HR', 'STAFF_HR'],
  approvals: ['APPROVER'],
  archive: ['ADMIN_HR', 'STAFF_HR', 'VIEWER'],
  audit: ['ADMIN_HR'],
};

export function canAccess(role: UserRole | undefined, permissions?: UserRole[]) {
  if (!permissions?.length) return true;
  if (!role) return false;
  return permissions.includes(role);
}
