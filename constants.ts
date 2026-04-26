
// FIX: Import ModuleDefinition to resolve re-export error and for explicit typing.
import { ModuleInstance, ModuleType, AssessmentSource, HistoricalAssessment, LogItem, LogItemType, User, MeetingType, ActionStatusOption, RoadmapStatusOption, BannerStyleOption, RiskCategoryOption, RiskStatusOption, RecommendationCategoryOption, RecommendationStatusOption, MetricUnitOption, GoalStatusOption, Company, CompanyUser, ServiceProviderUser, IndustryOption, ReportTemplate, Report, MetricGroup, RoadmapItem, ModuleDefinition, MilestoneItem, MilestoneStatusOption, MilestoneCategoryOption, AuditLogEntry, AuditLogActionType, ReportTagOption, ReportStatusOption, PermissionMatrix, Role, PermissionName, AssessmentTag, AssessmentTemplate, AssessmentInstance, AssessmentAnswer, CurrencyOption, PasswordPolicy, MFASettings, AccountLockoutPolicy, Document } from './types';
import React from 'react';
// FIX: Added missing icon imports
import { MotorcycleIcon, BoatIcon, CarIcon, TrainIcon, ShipIcon, PlaneIcon, CheckCircleIcon, ExclamationTriangleIcon, XCircleIcon } from './components/icons/IconComponents';

// FIX: Explicitly type AVAILABLE_MODULES with the imported ModuleDefinition interface.
export const AVAILABLE_MODULES: ModuleDefinition[] = [
  // Storyboard Modules
  { type: ModuleType.COMPANY_HEADER, name: 'Company Header', description: 'Displays company logo and details.' },
  { type: ModuleType.EXECUTIVE_SUMMARY, name: 'Executive Summary', description: 'AI-powered summary of the current report.' },
  { type: ModuleType.COMPANY_VISION_MISSION, name: 'Company Vision & Mission', description: "Display the client's guiding vision and mission statements." },
  { type: ModuleType.COMPANY_DETAILS, name: 'Company Details', description: 'Internal Culture, External Perception, Client Engagement, Revenue Generation.' },
  { type: ModuleType.BUSINESS_HEALTH_SCORE, name: 'Business Health and Performance Score', description: 'Visual score of business health.' },
  { type: ModuleType.METRICS, name: 'Metrics', description: 'Track hierarchical KPIs with history charts.' },
  { type: ModuleType.MILESTONES, name: 'Milestones', description: 'Visualize key events on a vertical timeline.' },
  { type: ModuleType.BUDGET, name: 'Budget', description: 'Track and manage financial budgets.' },
  { type: ModuleType.SWOT_ANALYSIS, name: 'SWOT Analysis', description: 'Strengths, Weaknesses, Opportunities, Threats.' },
  { type: ModuleType.MEETING_AGENDA, name: 'Meeting Agenda', description: 'Plan and display meeting topics.' },
  { type: ModuleType.MEETING_SUMMARY, name: 'Meeting Summary', description: 'Summarize key meeting takeaways.' },
  { type: ModuleType.DECISIONS_ACTIONS_NOTES, name: 'Decisions, Actions & Notes', description: 'Central log for important outcomes.' },
  { type: ModuleType.MULTIMEDIA_TEXT, name: 'Multimedia/Text', description: 'Freeform content with text, images, banners, and embeds.' },
  { type: ModuleType.GOALS, name: 'Goals', description: 'Set and track strategic goals.' },
  { type: ModuleType.GOAL_REVIEW, name: 'Goal Review', description: 'Review progress against set goals.' },
  { type: ModuleType.ROAD_MAP, name: 'Road Map', description: 'Visualize project and product timelines.' },
  { type: ModuleType.BENCHMARK_COMPARISON, name: 'Benchmark Comparison', description: 'Compare metrics against benchmarks.' },
  { type: ModuleType.SCORE_COMPARISON, name: 'Score Comparison', description: 'Compare scores across different areas.' },
  { type: ModuleType.HISTORICAL_TIMELINE, name: 'Historical Timeline', description: 'Track events and milestones over time.' },
  { type: ModuleType.RISK_MANAGEMENT, name: 'Risk Management', description: 'Identify and mitigate risks.' },
  { type: ModuleType.RECOMMENDATIONS, name: 'Recommendations', description: 'Provide actionable recommendations.' },
  
  // Dashboard Widgets
  { type: ModuleType.DASHBOARD_WELCOME, name: 'Welcome Banner', description: 'A personalized welcome message.', isDashboardWidget: true },
  { type: ModuleType.DASHBOARD_CLIENT_OVERVIEW, name: 'Client Overview (SP)', description: 'Links to all client Vantage dashboards.', isDashboardWidget: true },
  { type: ModuleType.DASHBOARD_TASKS_SUMMARY, name: 'Tasks Summary', description: 'A summary of open tasks for the current user.', isDashboardWidget: true },
  { type: ModuleType.DASHBOARD_RECENT_REPORTS, name: 'Recent Reports (SP)', description: 'A list of recently updated reports across all clients.', isDashboardWidget: true },
  { type: ModuleType.DASHBOARD_HEALTH_SCORE, name: 'Health Score (Client)', description: 'Displays the client\'s overall business health score.', isDashboardWidget: true },
  { type: ModuleType.DASHBOARD_KEY_RISKS, name: 'Key Risks (Client)', description: 'Highlights key risks from the Vantage board.', isDashboardWidget: true },
  { type: ModuleType.DASHBOARD_REPORT_SCORE, name: 'Report Score (SP)', description: 'Display the health score of a specific report.', isDashboardWidget: true },
  { type: ModuleType.DASHBOARD_AGGREGATE_SCORES, name: 'Aggregate Scores (SP)', description: 'View average scores across selected companies and reports.', isDashboardWidget: true },
  { type: ModuleType.DASHBOARD_SCORE_CARDS, name: 'Score Cards', description: 'Monitor specific assessment or Vantage scores across clients.', isDashboardWidget: true },
];

export const PERMISSIONS_CONFIG: { group: string; permissions: { key: PermissionName; name: string; description: string }[] }[] = [
    {
        group: 'General Access',
        permissions: [
            { key: 'canAccessVantage', name: 'Access Vantage', description: 'Can view the main Vantage dashboard for their assigned company.' },
            { key: 'canAccessReports', name: 'Access Reports', description: 'Can view the list of reports for their assigned company.' },
            { key: 'canAccessAssessments', name: 'Access Assessments', description: 'Can view the list of assessments for their assigned company.' },
            { key: 'canAccessTasks', name: 'Access Tasks', description: 'Can view the tasks list.' },
            { key: 'canAccessCompanies', name: 'Access Company Management', description: 'Can view the company management page (Service Providers only).' },
            { key: 'canAccessSettings', name: 'Access Settings', description: 'Can view the application settings pages.' },
            { key: 'canAccessAuditLog', name: 'Access Audit Log', description: 'Can view the global audit log (Service Providers only).' },
            { key: 'canAccessDocuments', name: 'Access Documents', description: 'Can view the document repository.' },
        ],
    },
    {
        group: 'Reports & Storyboards',
        permissions: [
            { key: 'canCreateReports', name: 'Create Reports', description: 'Can create new reports.' },
            { key: 'canEditReports', name: 'Edit Report Details', description: 'Can change report titles, statuses, and tags.' },
            { key: 'canDeleteReports', name: 'Delete Reports', description: 'Can permanently delete reports.' },
            { key: 'canArchiveReports', name: 'Archive Reports', description: 'Can archive and unarchive reports.' },
            { key: 'canExportReports', name: 'Export Reports (PDF)', description: 'Can export reports to PDF.' },
            { key: 'canEditStoryboard', name: 'Edit Storyboard', description: 'Can add, remove, edit, and reorder modules within a report.' },
            { key: 'canCreateSnapshots', name: 'Create Snapshots', description: 'Can create snapshots of a storyboard.' },
            { key: 'canEnterEditorMode', name: 'Enable Editor Mode', description: 'Can switch the storyboard from Meeting Mode to Editor Mode to modify the storyboard.' },
        ],
    },
    {
        group: 'Assessments',
        permissions: [
            { key: 'canCreateAssessments', name: 'Create Assessments', description: 'Can start new assessments for assigned companies.' },
            { key: 'canConductAssessments', name: 'Conduct Assessments (Assessor)', description: 'Can fill out answers and add private notes to an assessment.' },
            { key: 'canReviewAssessments', name: 'Review Assessments (Reviewer)', description: 'Can review completed assessments, override risk, and manage notes.' },
            { key: 'canDeleteAssessments', name: 'Delete Assessments', description: 'Can permanently delete assessment instances.' },
        ],
    },
    {
        group: 'Company & User Management',
        permissions: [
            { key: 'canManageCompanies', name: 'Manage Companies', description: 'Can create, edit, and delete client companies (Service Providers only).' },
            { key: 'canManageCompanyUsers', name: 'Manage Company Users', description: 'Can add, edit, and delete client users for assigned companies.' },
            { key: 'canImpersonateUsers', name: 'Impersonate Users', description: 'Can use the "View As" feature to see the app as a client user (Service Providers only).' },
        ],
    },
    {
        group: 'Documents',
        permissions: [
            { key: 'canManageDocuments', name: 'Manage Documents', description: 'Can upload, edit, and delete documents.' },
        ],
    },
    {
        group: 'Settings',
        permissions: [
            { key: 'canManageGlobalSettings', name: 'Manage Global Settings', description: 'Can edit settings that apply to all companies.' },
            { key: 'canManageCompanySettings', name: 'Manage Company Settings', description: 'Can edit settings scoped to a specific company.' },
            { key: 'canManageRolesAndPermissions', name: 'Manage Roles & Permissions', description: 'Can create, edit, and delete user roles and their permissions.' },
            { key: 'canManageTeam', name: 'Manage Team', description: 'Can add, edit, and delete service provider team members.' },
        ],
    },
];

export const DEFAULT_PERMISSIONS: PermissionMatrix = PERMISSIONS_CONFIG.flatMap(g => g.permissions).reduce((acc, p) => {
    acc[p.key] = false;
    return acc;
}, {} as PermissionMatrix);


export const INITIAL_ROLES: Role[] = [
    {
        id: 'role-admin',
        name: 'Admin',
        description: 'Full access to all features within their assigned company.',
        permissions: {
            ...DEFAULT_PERMISSIONS,
            canAccessVantage: true,
            canAccessReports: true,
            canAccessAssessments: true,
            canAccessTasks: true,
            canAccessDocuments: true,
            canCreateReports: true,
            canEditReports: true,
            canDeleteReports: true,
            canArchiveReports: true,
            canExportReports: true,
            canEditStoryboard: true,
            canCreateSnapshots: true,
            canEnterEditorMode: true,
            canCreateAssessments: true,
            canConductAssessments: true,
            canReviewAssessments: true,
            canDeleteAssessments: true,
            canManageDocuments: true,
        },
    },
    {
        id: 'role-editor',
        name: 'Editor',
        description: 'Can view and edit reports and storyboards, but cannot create or delete them.',
        permissions: {
            ...DEFAULT_PERMISSIONS,
            canAccessVantage: true,
            canAccessReports: true,
            canAccessAssessments: true,
            canAccessTasks: true,
            canAccessDocuments: true,
            canEditReports: true,
            canEditStoryboard: true,
            canCreateSnapshots: true,
            canEnterEditorMode: true,
            canConductAssessments: true,
            canManageDocuments: true,
            canExportReports: true,
        },
    },
    {
        id: 'role-viewer',
        name: 'Viewer',
        description: 'Read-only access to Vantage and reports.',
        permissions: {
            ...DEFAULT_PERMISSIONS,
            canAccessVantage: true,
            canAccessReports: true,
            canAccessAssessments: true,
            canAccessTasks: true,
            canAccessDocuments: true,
        },
    },
     {
        id: 'role-sp-super-admin',
        name: 'SP Super Admin',
        description: 'Full access to all features, including all settings and company management.',
        permissions: Object.keys(DEFAULT_PERMISSIONS).reduce((acc, key) => {
            acc[key as PermissionName] = true;
            return acc;
        }, {} as PermissionMatrix),
    },
];


export const MOCK_ASSESSMENTS: AssessmentSource[] = [];

export const MOCK_HISTORICAL_ASSESSMENTS: HistoricalAssessment[] = [];

export const MATURITY_LEVELS = [
    { level: 'Start up', vehicle: 'Motor Bike', min: 1, max: 20, Icon: MotorcycleIcon, textColor: 'text-slate-800 dark:text-slate-200', bgColor: 'bg-slate-200 dark:bg-slate-700' },
    { level: 'Active', vehicle: 'Speed Boat', min: 21, max: 40, Icon: BoatIcon, textColor: 'text-cyan-800 dark:text-cyan-200', bgColor: 'bg-cyan-100 dark:bg-cyan-900/50' },
    { level: 'Progressive', vehicle: 'Sports Car', min: 41, max: 60, Icon: CarIcon, textColor: 'text-blue-800 dark:text-blue-200', bgColor: 'bg-blue-100 dark:bg-blue-900/50' },
    { level: 'Developed', vehicle: 'Train', min: 61, max: 70, Icon: TrainIcon, textColor: 'text-indigo-800 dark:text-indigo-200', bgColor: 'bg-indigo-100 dark:bg-indigo-900/50' },
    { level: 'Established', vehicle: 'Cruise Ship', min: 71, max: 85, Icon: ShipIcon, textColor: 'text-purple-800 dark:text-purple-200', bgColor: 'bg-purple-100 dark:bg-purple-900/50' },
    { level: 'Mature', vehicle: 'Aeroplane', min: 86, max: 100, Icon: PlaneIcon, textColor: 'text-pink-800 dark:text-pink-200', bgColor: 'bg-pink-100 dark:bg-pink-900/50' }
];

export const getMaturityLevel = (score: number) => {
    const finalScore = Math.round(score);
    return MATURITY_LEVELS.find(l => finalScore >= l.min && finalScore <= l.max) || MATURITY_LEVELS[0];
};

export const INDUSTRY_AVERAGE_SCORE = 78;
export const PLATFORM_AVERAGE_SCORE = 82;

// --- INITIAL DASHBOARD LAYOUTS ---
export const INITIAL_SP_DASHBOARD_LAYOUT: ModuleInstance[] = [
    { id: 'dsp-1', type: ModuleType.DASHBOARD_WELCOME, title: 'Welcome', isVisible: true, data: { colSpan: 3 } },
    { id: 'dsp-2', type: ModuleType.DASHBOARD_CLIENT_OVERVIEW, title: 'Client Overview', isVisible: true, data: { colSpan: 2 } },
    { id: 'dsp-3', type: ModuleType.DASHBOARD_TASKS_SUMMARY, title: 'My Open Tasks', isVisible: true, data: { colSpan: 1 } },
    { id: 'dsp-4', type: ModuleType.DASHBOARD_RECENT_REPORTS, title: 'Recent Reports', isVisible: true, data: { colSpan: 3 } },
];
  
export const INITIAL_CLIENT_DASHBOARD_LAYOUT: ModuleInstance[] = [
    { id: 'dcl-1', type: ModuleType.DASHBOARD_WELCOME, title: 'Welcome', isVisible: true, data: { colSpan: 3 } },
    { id: 'dcl-2', type: ModuleType.DASHBOARD_HEALTH_SCORE, title: 'Health Score', isVisible: true, data: { colSpan: 1 } },
    { id: 'dcl-3', type: ModuleType.DASHBOARD_TASKS_SUMMARY, title: 'My Open Tasks', isVisible: true, data: { colSpan: 2 } },
    { id: 'dcl-4', type: ModuleType.DASHBOARD_KEY_RISKS, title: 'Key Risks', isVisible: true, data: { colSpan: 3 } },
];

// --- MOCK & INITIAL DATA for SETTINGS ---
export const INITIAL_ASSESSMENT_TAGS: AssessmentTag[] = [
    { id: 'astag-1', name: 'Security', color: '#ef4444' },
    { id: 'astag-2', name: 'Finance', color: '#3b82f6' },
    { id: 'astag-3', name: 'Operations', color: '#22c55e' },
];

export const INITIAL_ASSESSMENT_TEMPLATES: AssessmentTemplate[] = [
    {
        id: 'tpl-1',
        familyId: 'tpl-1',
        name: 'Basic Security Audit',
        description: 'A high-level security checkup for new clients.',
        version: 1,
        isArchived: false,
        tags: ['astag-1'],
        sections: [
            {
                id: 's-1', title: 'Access Control', isScored: true,
                categories: [
                    {
                        id: 'c-1', title: 'Password Policies', isScored: true,
                        questions: [
                            { id: 'q-1', text: 'Is there a strong password policy in place for all users?', guidance: 'Check for minimum length (12+ characters), complexity (upper, lower, number, symbol), and rotation policies.', isScored: true, questionType: 'YesNo', riskLevel: 'High', tags: [] },
                            { id: 'q-2', text: 'Is Multi-Factor Authentication (MFA) enforced for all critical systems?', guidance: 'This includes email, core business applications, and administrative access.', isScored: true, questionType: 'YesNo', riskLevel: 'High', tags: [] },
                        ]
                    },
                     {
                        id: 'c-2', title: 'User Permissions', isScored: true,
                        questions: [
                            { id: 'q-3', text: 'Are user access rights reviewed on a regular basis (at least quarterly)?', guidance: 'Ensure there is a formal process for reviewing and revoking access for terminated employees or those who have changed roles.', isScored: true, questionType: 'YesNo', riskLevel: 'Medium', tags: [] },
                        ]
                    }
                ]
            }
        ]
    },
    {
        id: 'tpl-score-entry',
        familyId: 'tpl-score-entry',
        name: 'Manual Score Entry',
        description: 'Used to manually input a score from an external assessment or audit.',
        version: 1,
        isArchived: false,
        tags: [],
        sections: [
            {
                id: 's-score', title: 'Score Entry', isScored: false,
                categories: [
                    {
                        id: 'c-score', title: 'Overall Score', isScored: false,
                        questions: [
                            { 
                                id: 'q-score', 
                                text: 'What is the score for this assessment? (0-100)', 
                                guidance: 'Enter the final score obtained from an external assessment, audit, or calculation. This score will be used directly as the result for this assessment instance.', 
                                isScored: false, 
                                questionType: 'ScoreInput', 
                                riskLevel: 'Low', 
                                tags: [] 
                            },
                        ]
                    }
                ]
            }
        ]
    }
];

export const MOCK_ASSESSMENT_INSTANCES: AssessmentInstance[] = [];

export const INITIAL_REPORT_TAGS: ReportTagOption[] = [
    { id: 'reptag-1', name: 'Strategy', color: '#3b82f6' },
    { id: 'reptag-2', name: 'Performance', color: '#22c55e' },
    { id: 'reptag-3', name: 'Client-Facing', color: '#8b5cf6' },
];

export const INITIAL_REPORT_STATUSES: ReportStatusOption[] = [
    { id: 'repstatus-1', name: 'Draft', color: '#64748b' },
    { id: 'repstatus-2', name: 'In Review', color: '#f59e0b' },
    { id: 'repstatus-3', name: 'Final', color: '#22c55e' },
    { id: 'repstatus-4', name: 'Archived', color: '#94a3b8' },
];

export const INITIAL_MILESTONE_CATEGORIES: MilestoneCategoryOption[] = [
    { id: 'mc-1', name: 'Product Launch', color: '#3b82f6' }, // blue-500
    { id: 'mc-2', name: 'Funding Round', color: '#22c55e' }, // green-500
    { id: 'mc-3', name: 'Key Hire', color: '#8b5cf6' }, // violet-500
    { id: 'mc-4', name: 'Marketing Campaign', color: '#f59e0b' }, // amber-500
];

export const INITIAL_MILESTONE_STATUSES: MilestoneStatusOption[] = [
    { id: 'ms-1', name: 'Completed', color: '#22c55e' }, // green-500
    { id: 'ms-2', name: 'Upcoming', color: '#3b82f6' }, // blue-500
    { id: 'ms-3', name: 'Delayed', color: '#ef4444' }, // red-500
];

export const INITIAL_REPORT_TEMPLATES: ReportTemplate[] = [
    {
        id: 'rt-1',
        name: 'Quarterly Business Review (QBR)',
        defaultModuleTypes: [
            ModuleType.COMPANY_HEADER,
            ModuleType.EXECUTIVE_SUMMARY,
            ModuleType.BUSINESS_HEALTH_SCORE,
            ModuleType.GOAL_REVIEW,
            ModuleType.MEETING_AGENDA,
            ModuleType.MEETING_SUMMARY,
        ]
    },
    {
        id: 'rt-2',
        name: 'Annual Strategic Plan',
        defaultModuleTypes: [
            ModuleType.COMPANY_HEADER,
            ModuleType.EXECUTIVE_SUMMARY,
            ModuleType.SWOT_ANALYSIS,
            ModuleType.GOALS,
            ModuleType.ROAD_MAP,
            ModuleType.BUDGET,
        ]
    },
    {
        id: 'rt-vantage',
        name: 'Vantage',
        defaultModuleTypes: [
            ModuleType.COMPANY_HEADER,
            ModuleType.BUSINESS_HEALTH_SCORE,
            ModuleType.METRICS,
            ModuleType.MILESTONES,
        ]
    }
];

export const INITIAL_INDUSTRIES: IndustryOption[] = [
    { id: 'ind-1', name: 'Technology' },
    { id: 'ind-2', name: 'Finance' },
    { id: 'ind-3', name: 'Healthcare' },
    { id: 'ind-4', name: 'Transport' },
];

export const INITIAL_MEETING_TYPES: MeetingType[] = [
    { id: 'type-1', name: 'QBR', color: '#4f46e5' },
    { id: 'type-2', name: 'Onboarding', color: '#10b981' },
    { id: 'type-3', name: 'Evolve', color: '#22c55e' },
    { id: 'type-4', name: 'Vision', color: '#3b82f6' },
    { id: 'type-5', name: 'Sense', color: '#eab308' },
];

export const INITIAL_ACTION_STATUSES: ActionStatusOption[] = [
    { id: 'status-1', name: 'To Do', color: '#64748b' }, // slate-500
    { id: 'status-2', name: 'In Progress', color: '#f59e0b' }, // amber-500
    { id: 'status-3', name: 'Done', color: '#22c55e' }, // green-500
];

export const INITIAL_ROADMAP_STATUSES: RoadmapStatusOption[] = [
    { id: 'rs-1', name: 'Backlog', color: '#64748b' }, // slate-500
    { id: 'rs-2', name: 'In Progress', color: '#3b82f6' }, // blue-500
// FIX: Corrected typo and completed the object for the RoadmapStatusOption
    { id: 'rs-3', name: 'Done', color: '#22c55e' }, // green-500
];

// --- NEWLY ADDED MOCK DATA ---
export const MOCK_COMPANIES: Company[] = [];

export const MOCK_COMPANY_USERS: CompanyUser[] = [];

export const INITIAL_SERVICE_PROVIDER_USERS: ServiceProviderUser[] = [
    {
        id: 'sp-admin',
        name: 'System Admin',
        email: 'admin@example.com',
        hasGlobalAccess: true,
        // FIX: Added missing required property 'allowedCompanyIds' to INITIAL_SERVICE_PROVIDER_USERS to satisfy the ServiceProviderUser interface.
        allowedCompanyIds: [],
        permissions: [],
        authMethod: 'Local',
        isMfaEnabled: false,
        isMfaConfigured: false
    }
];

export const MOCK_USERS: User[] = [
    ...INITIAL_SERVICE_PROVIDER_USERS.map(u => ({ id: u.id, name: u.name, role: 'Service Provider' as const })),
    ...MOCK_COMPANY_USERS.map(u => ({ id: u.id, name: u.name, role: 'Client' as const })),
];

export const MOCK_REPORTS: Report[] = [];

export const MOCK_LOG_ITEMS: LogItem[] = [];

export const MOCK_AUDIT_LOG_ENTRIES: AuditLogEntry[] = [];

export const INITIAL_BANNER_STYLES: BannerStyleOption[] = [
    { id: 'bs-1', name: 'Info (Blue)', color: '#3b82f6' },
    { id: 'bs-2', name: 'Success (Green)', color: '#22c55e' },
    { id: 'bs-3', name: 'Warning (Amber)', color: '#f59e0b' },
    { id: 'bs-4', name: 'Danger (Red)', color: '#ef4444' },
];

export const INITIAL_RISK_CATEGORIES: RiskCategoryOption[] = [
    { id: 'rc-1', name: 'Financial' },
    { id: 'rc-2', name: 'Operational' },
    { id: 'rc-3', name: 'Strategic' },
    { id: 'rc-4', name: 'Compliance' },
];

export const INITIAL_RISK_STATUSES: RiskStatusOption[] = [
    { id: 'risk-s-1', name: 'Open', color: '#f59e0b' },
    { id: 'risk-s-2', name: 'Mitigated', color: '#22c55e' },
    { id: 'risk-s-3', name: 'Accepted', color: '#64748b' },
];

export const INITIAL_RECOMMENDATION_CATEGORIES: RecommendationCategoryOption[] = [
    { id: 'rec-c-1', name: 'Quick Win' },
    { id: 'rec-c-2', name: 'Strategic Initiative' },
    { id: 'rec-c-3', name: 'Process Improvement' },
];

export const INITIAL_RECOMMENDATION_STATUSES: RecommendationStatusOption[] = [
    { id: 'rec-s-1', name: 'Not Started', color: '#64748b' },
    { id: 'rec-s-2', name: 'In Progress', color: '#3b82f6' },
    { id: 'rec-s-3', name: 'Completed', color: '#22c55e' },
    { id: 'rec-s-4', name: 'On Hold', color: '#f59e0b' },
];

export const INITIAL_METRIC_UNITS: MetricUnitOption[] = [
    { id: 'mu-0', name: '(None)' },
    { id: 'mu-1', name: '%' },
    { id: 'mu-2', name: 'Currency' },
    { id: 'mu-3', name: 'Days' },
    { id: 'mu-4', name: 'Users' },
];

export const INITIAL_GOAL_STATUSES: GoalStatusOption[] = [
    { id: 'gs-1', name: 'On Track', color: '#22c55e' },
    { id: 'gs-2', name: 'At Risk', color: '#f59e0b' },
    { id: 'gs-3', name: 'Off Track', color: '#ef4444' },
];

export const INITIAL_CURRENCIES: CurrencyOption[] = [
    { id: 'curr-usd', name: 'US Dollar', symbol: '$' },
    { id: 'curr-eur', name: 'Euro', symbol: '€' },
    { id: 'curr-gbp', name: 'British Pound', symbol: '£' },
    { id: 'curr-jpy', name: 'Japanese Yen', symbol: '¥' },
    { id: 'curr-aud', name: 'Australian Dollar', symbol: 'A$' },
    { id: 'curr-cad', name: 'Canadian Dollar', symbol: 'C$' },
];

export const DEFAULT_PASSWORD_POLICY: PasswordPolicy = {
    minLength: 8,
    requireSpecialChars: true,
    requireNumbers: true,
    requireUppercase: true,
    allowSpaces: false,
};

export const DEFAULT_MFA_SETTINGS: MFASettings = {
    enabled: false,
    enforcedFor: 'all',
};

export const DEFAULT_ACCOUNT_LOCKOUT_POLICY: AccountLockoutPolicy = {
    enabled: true,
    maxAttempts: 5,
    lockoutDurationMinutes: 15,
};

export const MOCK_DOCUMENTS: Document[] = [];
