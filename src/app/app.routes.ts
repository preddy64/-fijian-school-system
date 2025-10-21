import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { About } from './pages/about/about';
import { Academics } from './pages/academics/academics';
import { Admissions } from './pages/admissions/admissions';
import { Contact } from './pages/contact/contact';
import { Attendance } from './pages/attendance/attendance';
import { Enrollment } from './pages/enrollment/enrollment';
import { Assessment } from './pages/assessment/assessment';
import { ClassAssessment } from './pages/class-assessment/class-assessment';
import { RegionManagementComponent } from './pages/region-management/region-management';
import { SchoolManagementComponent } from './pages/school-management/school-management';
import { CommitteeManagementComponent } from './pages/committee-management/committee-management';
import { TeacherManagementComponent } from './pages/teacher-management/teacher-management';
import { GrantCalculatorComponent } from './pages/grant-calculator/grant-calculator';
import { CurriculumManagementComponent } from './pages/curriculum-management/curriculum-management';
import { TeachingScheduleComponent } from './pages/teaching-schedule/teaching-schedule';
import { LessonPlansComponent } from './pages/lesson-plans/lesson-plans';
import { AssessmentDesignerComponent } from './pages/assessment-designer/assessment-designer';
import { AssessmentOutcomesComponent } from './pages/assessment-outcomes/assessment-outcomes';
import { DataAdminComponent } from './pages/data-admin/data-admin';
import { DashboardComponent } from './pages/dashboard/dashboard';
import { Login } from './pages/login/login';
import { AuthCallbackComponent } from './pages/auth-callback/auth-callback';
import { MfaVerifyComponent } from './pages/mfa-verify/mfa-verify';
import { authGuard } from './services/auth.guard';
import { roleGuard } from './services/role.guard';
import { UnauthorizedComponent } from './pages/unauthorized/unauthorized';
import { RoleManagementComponent } from './pages/role-management/role-management';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'home', component: Home },
  { path: 'about', component: About },
  { path: 'academics', component: Academics },
  { path: 'admissions', component: Admissions },
  { path: 'enrollment', component: Enrollment },
  { path: 'attendance', component: Attendance, canActivate: [authGuard, roleGuard], data: { roles: ['Teacher','Admin'] } },
  { path: 'assessment', component: Assessment, canActivate: [authGuard, roleGuard], data: { roles: ['Teacher','Admin'] } },
  { path: 'class-assessment', component: ClassAssessment, canActivate: [authGuard, roleGuard], data: { roles: ['Teacher','Admin'] } },
  // Extended management & planning routes
  { path: 'regions', component: RegionManagementComponent, canActivate: [authGuard, roleGuard], data: { roles: ['Admin'] } },
  { path: 'schools', component: SchoolManagementComponent, canActivate: [authGuard, roleGuard], data: { roles: ['Admin'] } },
  { path: 'committees', component: CommitteeManagementComponent, canActivate: [authGuard, roleGuard], data: { roles: ['Admin'] } },
  { path: 'teachers', component: TeacherManagementComponent, canActivate: [authGuard, roleGuard], data: { roles: ['Admin'] } },
  { path: 'grants', component: GrantCalculatorComponent, canActivate: [authGuard, roleGuard], data: { roles: ['Admin'] } },
  { path: 'curriculum', component: CurriculumManagementComponent, canActivate: [authGuard, roleGuard], data: { roles: ['Teacher','Admin'] } },
  { path: 'schedule', component: TeachingScheduleComponent, canActivate: [authGuard, roleGuard], data: { roles: ['Teacher','Admin'] } },
  { path: 'lessons', component: LessonPlansComponent, canActivate: [authGuard, roleGuard], data: { roles: ['Teacher','Admin'] } },
  { path: 'assessment-designer', component: AssessmentDesignerComponent, canActivate: [authGuard, roleGuard], data: { roles: ['Teacher','Admin'] } },
  { path: 'assessment-outcomes', component: AssessmentOutcomesComponent, canActivate: [authGuard, roleGuard], data: { roles: ['Teacher','Admin'] } },
  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard, roleGuard], data: { roles: ['Admin','Viewer','Teacher'] } },
  { path: 'data-admin', component: DataAdminComponent, canActivate: [authGuard, roleGuard], data: { roles: ['Admin'], permissions: ['data.import','data.export'] } },
  { path: 'roles', component: RoleManagementComponent, canActivate: [authGuard, roleGuard], data: { roles: ['Admin'] } },
  { path: 'unauthorized', component: UnauthorizedComponent },
  { path: 'login', component: Login },
  { path: 'mfa-verify', component: MfaVerifyComponent },
  { path: 'auth/callback', component: AuthCallbackComponent },
  { path: 'contact', component: Contact },
  { path: '**', redirectTo: '' }
];
