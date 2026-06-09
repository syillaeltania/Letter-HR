import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';
import { canAccess, routePermissions } from '@/utils/rbac';
import AuthLayout from '@/layouts/AuthLayout.vue';
import AppLayout from '@/layouts/AppLayout.vue';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: AppLayout,
    meta: { requiresAuth: true },
    children: [
      { path: '', redirect: '/dashboard' },
      {
        path: 'dashboard',
        name: 'dashboard',
        component: () => import('@/views/dashboard/DashboardView.vue'),
        meta: { title: 'Dashboard', roles: routePermissions.dashboard },
      },
      {
        path: 'users',
        name: 'users',
        component: () => import('@/views/users/UserManagementView.vue'),
        meta: { title: 'User Management', roles: routePermissions.users },
      },
      {
        path: 'categories',
        name: 'categories',
        component: () => import('@/views/categories/CategoryManagementView.vue'),
        meta: { title: 'Letter Categories', roles: routePermissions.categories },
      },
      {
        path: 'templates',
        name: 'templates',
        component: () => import('@/views/templates/TemplateManagementView.vue'),
        meta: { title: 'Templates', roles: routePermissions.templates },
      },
      {
        path: 'letters',
        name: 'letters',
        component: () => import('@/views/letters/LetterListView.vue'),
        meta: { title: 'Letters', roles: routePermissions.letters },
      },
      {
        path: 'outgoing-letter-numbers',
        name: 'outgoingLetterNumbers',
        component: () => import('@/views/outgoing-letter-numbers/OutgoingLetterNumbersPage.vue'),
        meta: { title: 'Data Nomor Surat Keluar', roles: routePermissions.outgoingLetterNumbers },
      },
      {
        path: 'letters/create',
        name: 'createLetter',
        component: () => import('@/views/letters/LetterCreateView.vue'),
        meta: { title: 'Create Letter', roles: routePermissions.createLetter },
      },
      {
        path: 'approvals',
        name: 'approvals',
        component: () => import('@/views/approvals/ApprovalWorkflowView.vue'),
        meta: { title: 'Approvals', roles: routePermissions.approvals },
      },
      {
        path: 'archive',
        name: 'archive',
        component: () => import('@/views/archive/ArchiveView.vue'),
        meta: { title: 'Archive', roles: routePermissions.archive },
      },
      {
        path: 'audit',
        name: 'audit',
        component: () => import('@/views/audit/AuditLogView.vue'),
        meta: { title: 'Audit Log', roles: routePermissions.audit },
      },
    ],
  },
  {
    path: '/',
    component: AuthLayout,
    children: [
      { path: 'login', name: 'login', component: () => import('@/views/auth/LoginView.vue') },
      {
        path: 'forgot-password',
        name: 'forgotPassword',
        component: () => import('@/views/auth/ForgotPasswordView.vue'),
      },
      {
        path: 'reset-password',
        name: 'resetPassword',
        component: () => import('@/views/auth/ResetPasswordView.vue'),
      },
    ],
  },
  { path: '/forbidden', component: () => import('@/views/auth/ForbiddenView.vue') },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
});

router.beforeEach((to) => {
  const auth = useAuthStore();
  if (to.meta.requiresAuth && !auth.isAuthenticated) return { name: 'login', query: { redirect: to.fullPath } };
  if (!canAccess(auth.role, to.meta.roles)) return '/forbidden';
  if (to.name === 'login' && auth.isAuthenticated) return '/dashboard';
  document.title = `${String(to.meta.title ?? 'App')} | HR Letter Management`;
  return true;
});

export default router;
