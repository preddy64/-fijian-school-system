# Backend/API Planning for Excellence Academy

## Goals
Provide a scalable, secure backend replacing localStorage with persistent multi-user data access, enabling authentication, role permissions, reporting, and integration (e.g., MoE data exchange).

## High-Level Architecture
- SPA Frontend: Existing Angular app continues; migrate services to call REST/GraphQL.
- Backend: NestJS (Node) or .NET 8 minimal APIs (NestJS preferred for TypeScript alignment).
- Database: PostgreSQL (relational, supports JSONB for template/results), with Prisma ORM.
- Authentication: JWT-based auth with refresh tokens; optional SSO (Azure AD / Google Workspace) later.
- Authorization: Role + resource-based (RBAC) for Admin, RegionOfficer, SchoolAdmin, Teacher, CommitteeMember.
- API Style: REST initially; consider GraphQL for assessment analytics later.
- Deployment: Docker containers; orchestration via Azure Container Apps or AWS ECS/Fargate.

## Domain Model Persistence Mapping
| Entity | Table | Notes |
|--------|-------|-------|
| Region | regions | id (uuid), name |
| School | schools | id, name, region_id FK, type, student_count |
| CommitteeMember | committee_members | id, school_id FK, name, role, email, phone |
| Teacher | teachers | id, school_id FK, name, subject_specialty, salary_paid_by_govt, receives_teacher_grant |
| CurriculumItem | curriculum_items | id, school_id FK, grade, subject, topic, objectives TEXT, resources TEXT |
| TeachingScheduleEntry | schedule_entries | id, school_id FK, grade, week INT, day ENUM, curriculum_item_id FK nullable, focus TEXT |
| LessonPlan | lesson_plans | id, school_id FK, grade, schedule_entry_id FK nullable, title, objectives TEXT, activities TEXT, assessment_strategy TEXT, resources TEXT, reflections TEXT |
| AssessmentTemplate | assessment_templates | id, school_id FK, name, grade, domains JSONB |
| AssessmentResult | assessment_results | id, template_id FK, student_name, date DATE, domain_results JSONB |
| AttendanceEntry | attendance_entries | id, school_id FK, date, student_name, status ENUM |
| EnrollmentApplication | enrollment_apps | id, school_id FK, applicant JSONB, status ENUM |

## API Endpoints (REST v1)
Regions:
- GET /api/regions
- POST /api/regions
- PUT /api/regions/:id
- DELETE /api/regions/:id

Schools:
- GET /api/schools?regionId=uuid
- POST /api/schools
- PUT /api/schools/:id
- DELETE /api/schools/:id

Committee Members:
- GET /api/committee-members?schoolId=uuid
- POST /api/committee-members
- PUT /api/committee-members/:id
- DELETE /api/committee-members/:id

Teachers:
- GET /api/teachers?schoolId=uuid
- POST /api/teachers
- PUT /api/teachers/:id
- DELETE /api/teachers/:id

Curriculum Items:
- GET /api/curriculum?schoolId=uuid&grade=string
- POST /api/curriculum
- PUT /api/curriculum/:id
- DELETE /api/curriculum/:id

Schedule Entries:
- GET /api/schedule?schoolId=uuid&grade=string
- POST /api/schedule
- PUT /api/schedule/:id
- DELETE /api/schedule/:id

Lesson Plans:
- GET /api/lesson-plans?schoolId=uuid&grade=string
- POST /api/lesson-plans
- PUT /api/lesson-plans/:id
- DELETE /api/lesson-plans/:id

Assessment Templates:
- GET /api/assessment-templates?schoolId=uuid&grade=string
- POST /api/assessment-templates
- PUT /api/assessment-templates/:id
- DELETE /api/assessment-templates/:id

Assessment Results:
- GET /api/assessment-results?templateId=uuid
- POST /api/assessment-results
- PUT /api/assessment-results/:id
- DELETE /api/assessment-results/:id

Attendance:
- GET /api/attendance?schoolId=uuid&date=YYYY-MM-DD
- POST /api/attendance
- PUT /api/attendance/:id
- DELETE /api/attendance/:id

Enrollment Applications:
- GET /api/enrollments?schoolId=uuid&status=pending|approved|rejected
- POST /api/enrollments
- PUT /api/enrollments/:id (approve/reject/update)
- DELETE /api/enrollments/:id

Utility/Data Export:
- GET /api/export/json (returns all collections)
- GET /api/export/csv?entity=regions|schools|...
- POST /api/import/json (admin only)

## Authentication Flow
1. POST /api/auth/login -> JWT + refresh token httpOnly cookie.
2. POST /api/auth/refresh -> new access token.
3. Middleware validates and injects user/roles; authorization decorators check permissions.

## Roles & Permissions (RBAC Matrix excerpt)
| Action | Admin | RegionOfficer | SchoolAdmin | Teacher | CommitteeMember |
|--------|-------|---------------|------------|--------|-----------------|
| Manage Regions | ✅ | ✅ | ❌ | ❌ | ❌ |
| Manage Schools | ✅ | ✅ (within region) | ✅ (own school) | ❌ | ❌ |
| Curriculum CRUD | ✅ | ✅ | ✅ | ✅ | ❌ |
| Schedule/Lesson CRUD | ✅ | ✅ | ✅ | ✅ | ❌ |
| Assessment Templates | ✅ | ✅ | ✅ | ✅ | ❌ |
| Assessment Results | ✅ | ✅ | ✅ | ✅ | ❌ |
| Committee Members | ✅ | ✅ | ✅ (private school) | ❌ | ✅ (own) |
| Data Import/Export | ✅ | ✅ (limited) | ✅ (own school subset) | ❌ | ❌ |

## Validation & DTO Layer
- Use class-validator decorators for body payloads.
- Transform pipes to coerce types.
- Centralized error formatting (standard problem+detail JSON).

## Versioning & Evolution
- Prefix all endpoints with /api/v1.
- Add ETag headers for GET responses; support conditional updates.
- Future: /api/v2 with GraphQL gateway and subscription support (real-time attendance, assessment updates).

## Security Considerations
- HTTPS enforcement.
- Rate limiting (per IP + user) for mutation endpoints.
- Audit log table (entity, action, actor_id, timestamp, before, after JSONB).
- Input sanitation & SQL injection prevention via ORM parameterization.
- Sensitive operations (import) require Admin role and CSRF token.

## Migration Strategy (localStorage -> DB)
1. Introduce data sync service in Angular: on login, fetch all datasets.
2. Provide export-all JSON from localStorage and backend import endpoint.
3. Backend ingestion script mapping JSON keys to tables.
4. Cutover flag: once DB seeded, disable local-only persistence.

## Performance & Indexing
- Index foreign keys (region_id, school_id, grade, template_id, date).
- Partial index on assessment_results (template_id, date) for reporting.
- Materialized view for grant calculations (school type aggregated counts).

## Reporting & Analytics (Phase 2)
- Aggregated attendance rates per region/month.
- Assessment score distributions (JSONB traversal queries).
- Curriculum coverage (% planned vs lessons created).

## CI/CD
- GitHub Actions workflow: lint, test, build docker, push image.
- DB migrations via Prisma migrate in pipeline.

## Open Questions
- Multi-tenancy? (Single tenant now; future: partition by academy group.)
- File uploads for enrollment documents -> Object storage (S3/Azure Blob) with signed URLs.
- Real-time features (WebSockets vs SSE) for live attendance.

## Initial Implementation Milestones
1. Scaffold NestJS project + Prisma schema.
2. Implement Regions/Schools/Teachers endpoints + auth skeleton.
3. Integrate Angular services for first three entities.
4. Add remaining CRUD modules.
5. Implement export/import endpoints.
6. Add RBAC enforcement & audit logging.
7. Performance pass & documentation.
