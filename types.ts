
export enum Page {
  HOME = 'Home',
  VANTAGE = 'Vantage',
  ASSESSMENTS = 'Assessments',
  REPORTS = 'Reports',
  TASKS = 'Tasks',
  DOCUMENTS = 'Documents',
  COMPANIES = 'Companies',
  SETTINGS = 'Settings',
  AUDIT_LOG = 'Audit Log',
}

export enum Theme {
  LIGHT = 'light',
  DARK = 'dark',
}

export type VantageMode = 'editor' | 'meeting';

export enum ModuleType {
  COMPANY_HEADER = 'COMPANY_HEADER',
  EXECUTIVE_SUMMARY = 'EXECUTIVE_SUMMARY',
  COMPANY_VISION_MISSION = 'COMPANY_VISION_MISSION',
  COMPANY_DETAILS = 'COMPANY_DETAILS',
  BUSINESS_HEALTH_SCORE = 'BUSINESS_HEALTH_SCORE',
  METRICS = 'METRICS',
  MILESTONES = 'MILESTONES',
  BUDGET = 'BUDGET',
  SWOT_ANALYSIS = 'SWOT_ANALYSIS',
  MEETING_AGENDA = 'MEETING_AGENDA',
  MEETING_SUMMARY = 'MEETING_SUMMARY',
  DECISIONS_ACTIONS_NOTES = 'DECISIONS_ACTIONS_NOTES',
  MULTIMEDIA_TEXT = 'MULTIMEDIA_TEXT',
  GOALS = 'GOALS',
  GOAL_REVIEW = 'GOAL_REVIEW',
  ROAD_MAP = 'ROAD_MAP',
  BENCHMARK_COMPARISON = 'BENCHMARK_COMPARISON',
  SCORE_COMPARISON = 'SCORE_COMPARISON',
  HISTORICAL_TIMELINE = 'HISTORICAL_TIMELINE',
  RISK_MANAGEMENT = 'RISK_MANAGEMENT',
  RECOMMENDATIONS = 'RECOMMENDATIONS',
  DASHBOARD_WELCOME = 'DASHBOARD_WELCOME',
  DASHBOARD_CLIENT_OVERVIEW = 'DASHBOARD_CLIENT_OVERVIEW',
  DASHBOARD_TASKS_SUMMARY = 'DASHBOARD_TASKS_SUMMARY',
  DASHBOARD_RECENT_REPORTS = 'DASHBOARD_RECENT_REPORTS',
  DASHBOARD_HEALTH_SCORE = 'DASHBOARD_HEALTH_SCORE',
  DASHBOARD_KEY_RISKS = 'DASHBOARD_KEY_RISKS',
  DASHBOARD_REPORT_SCORE = 'DASHBOARD_REPORT_SCORE',
  DASHBOARD_AGGREGATE_SCORES = 'DASHBOARD_AGGREGATE_SCORES',
  DASHBOARD_SCORE_CARDS = 'DASHBOARD_SCORE_CARDS',
}

export interface ModuleDefinition {
  type: ModuleType;
  name: string;
  description: string;
  isDashboardWidget?: boolean;
}

export interface ModuleInstance {
  id: string;
  type: ModuleType;
  title: string;
  isVisible: boolean;
  data: any;
  isArchived?: boolean;
  archivedAt?: string;
  archiveHistory?: ArchiveLogEntry[];
}

export interface ArchiveLogEntry {
  action: 'archived' | 'restored';
  timestamp: string;
  userId: string;
  userName: string;
}

export interface Snapshot {
  id: string;
  name: string;
  createdAt: string;
  modules: ModuleInstance[];
}

export interface Report {
  id: string;
  title: string;
  companyId: string;
  author: string;
  lastUpdated: string;
  modules: ModuleInstance[];
  snapshots: Snapshot[];
  statusId?: string;
  tagId?: string;
  isArchived?: boolean;
  isVantageReport?: boolean;
}

export interface AssessmentSource {
  id: string;
  name: string;
}

export interface HistoricalAssessment {
  id: string;
  type: string;
  date: string;
  score: number;
}

export enum LogItemType {
  DECISION = 'Decision',
  ACTION = 'Action',
  NOTE = 'Note',
}

export interface LogItem {
  id: string;
  type: LogItemType;
  content: string;
  details?: string;
  createdAt: string;
  createdBy: string;
  moduleId: string;
  assignedTo?: string;
  statusId?: string;
  priority?: 'High' | 'Medium' | 'Low';
  meetingTypeId?: string;
  linkedItemId?: string;
  dueDate?: string;
}

export interface User {
  id: string;
  name: string;
  role: 'Service Provider' | 'Client';
  companyId?: string;
}

export interface MeetingType {
  id: string;
  name: string;
  color: string;
}

export interface ActionStatusOption {
  id: string;
  name: string;
  color: string;
}

export interface RoadmapStatusOption {
  id: string;
  name: string;
  color: string;
}

export interface BannerStyleOption {
  id: string;
  name: string;
  color: string;
}

export interface RiskCategoryOption {
  id: string;
  name: string;
  companyId?: string;
}

export interface RiskStatusOption {
  id: string;
  name: string;
  color: string;
}

export interface RecommendationCategoryOption {
  id: string;
  name: string;
  companyId?: string;
}

export interface RecommendationStatusOption {
  id: string;
  name: string;
  color: string;
}

export interface MetricUnitOption {
  id: string;
  name: string;
}

export interface GoalStatusOption {
  id: string;
  name: string;
  color: string;
}

export interface Company {
  id: string;
  name: string;
  industryId: string;
  logoUrl: string;
  currencySymbol: string;
  isInternal?: boolean;
  isTestCompany?: boolean;
  isArchived?: boolean;
}

export interface CompanyUser {
  id: string;
  name: string;
  email: string;
  password?: string;
  companyId: string;
  roleId: string;
  department?: string;
  authMethod?: AuthMethod;
  isMfaEnabled?: boolean;
  isMfaConfigured?: boolean;
  failedLoginAttempts?: number;
  lockoutUntil?: string | null;
}

export interface ServiceProviderUser {
  id: string;
  name: string;
  email: string;
  password?: string;
  hasGlobalAccess: boolean;
  allowedCompanyIds: string[]; 
  permissions: PermissionName[];
  authMethod: AuthMethod;
  isMfaEnabled: boolean;
  isMfaConfigured: boolean;
  failedLoginAttempts?: number;
  lockoutUntil?: string | null;
}

export type AuthMethod = 'Local' | 'SSO';

export interface IndustryOption {
  id: string;
  name: string;
}

export interface ReportTemplate {
  id: string;
  name: string;
  defaultModuleTypes: ModuleType[];
  isArchived?: boolean;
}

export interface MetricGroup {
  id: string;
  name: string;
  metrics: MetricItem[];
  subGroups: any[];
}

export interface MetricItem {
  id: string;
  name: string;
  unitId: string;
  entries: MetricEntry[];
  graphType?: GraphType;
  targetValue?: number;
}

export interface MetricEntry {
  date: string;
  value: number;
}

export type GraphType = 'line' | 'bar' | 'area';

export interface RoadmapItem {
  id: string;
  title: string;
  description: string;
  ownerId: string;
  startDate: string;
  endDate: string;
  statusId: string;
  isMilestone: boolean;
  plannedCost?: number;
  actualCost?: number;
  budgetGroupId?: string;
  isArchived?: boolean;
  sourceAssessmentId?: string;
  sourceQuestionId?: string;
}

export interface MilestoneItem {
  id: string;
  title: string;
  date: string;
  description: string;
  statusId: string;
  categoryId: string;
  sourceModuleId?: string;
  sourceItemId?: string;
}

export interface MilestoneStatusOption {
  id: string;
  name: string;
  color: string;
}

export interface MilestoneCategoryOption {
  id: string;
  name: string;
  color: string;
  companyId?: string;
}

export enum AuditLogActionType {
  USER_LOGIN = 'USER_LOGIN',
  USER_LOGOUT = 'USER_LOGOUT',
  REPORT_CREATE = 'REPORT_CREATE',
  REPORT_UPDATE = 'REPORT_UPDATE',
  REPORT_DELETE = 'REPORT_DELETE',
  MODULE_CREATE = 'MODULE_CREATE',
  MODULE_UPDATE = 'MODULE_UPDATE',
  MODULE_DELETE = 'MODULE_DELETE',
  SNAPSHOT_CREATE = 'SNAPSHOT_CREATE',
  USER_CREATE = 'USER_CREATE',
  USER_UPDATE = 'USER_UPDATE',
  USER_DELETE = 'USER_DELETE',
  COMPANY_CREATE = 'COMPANY_CREATE',
  COMPANY_UPDATE = 'COMPANY_UPDATE',
  COMPANY_DELETE = 'COMPANY_DELETE',
  ASSESSMENT_CREATE = 'ASSESSMENT_CREATE',
  ASSESSMENT_UPDATE = 'ASSESSMENT_UPDATE',
  ASSESSMENT_DELETE = 'ASSESSMENT_DELETE',
  LOG_ITEM_CREATE = 'LOG_ITEM_CREATE',
  LOG_ITEM_UPDATE = 'LOG_ITEM_UPDATE',
  LOG_ITEM_DELETE = 'LOG_ITEM_DELETE',
  DOCUMENT_CREATE = 'DOCUMENT_CREATE',
  DOCUMENT_UPDATE = 'DOCUMENT_UPDATE',
  DOCUMENT_DELETE = 'DOCUMENT_DELETE',
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actionType: AuditLogActionType;
  userId: string;
  companyId: string;
  details: string;
}

export interface ReportTagOption {
  id: string;
  name: string;
  color: string;
  companyId?: string;
}

export interface ReportStatusOption {
  id: string;
  name: string;
  color: string;
}

export interface PermissionMatrix {
  canAccessVantage: boolean;
  canAccessReports: boolean;
  canAccessAssessments: boolean;
  canAccessTasks: boolean;
  canAccessCompanies: boolean;
  canAccessSettings: boolean;
  canAccessAuditLog: boolean;
  canAccessDocuments: boolean;
  canCreateReports: boolean;
  canEditReports: boolean;
  canDeleteReports: boolean;
  canArchiveReports: boolean;
  canExportReports: boolean;
  canEditStoryboard: boolean;
  canCreateSnapshots: boolean;
  canEnterEditorMode: boolean;
  canCreateAssessments: boolean;
  canConductAssessments: boolean;
  canReviewAssessments: boolean;
  canDeleteAssessments: boolean;
  canManageCompanies: boolean;
  canManageCompanyUsers: boolean;
  canImpersonateUsers: boolean;
  canManageDocuments: boolean;
  canManageGlobalSettings: boolean;
  canManageCompanySettings: boolean;
  canManageRolesAndPermissions: boolean;
  canManageTeam: boolean;
}

export type PermissionName = keyof PermissionMatrix;

export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: PermissionMatrix;
  companyId?: string;
}

export interface AssessmentTag {
  id: string;
  name: string;
  color: string;
  companyId?: string;
}

export interface AssessmentTemplate {
  id: string;
  familyId: string;
  name: string;
  description: string;
  version: number;
  isArchived: boolean;
  tags: string[];
  sections: AssessmentSectionTemplate[];
}

export interface AssessmentSectionTemplate {
  id: string;
  title: string;
  isScored: boolean;
  categories: AssessmentCategoryTemplate[];
}

export interface AssessmentCategoryTemplate {
  id: string;
  title: string;
  isScored: boolean;
  questions: AssessmentQuestionTemplate[];
}

export interface AssessmentQuestionTemplate {
  id: string;
  text: string;
  guidance: string;
  isScored: boolean;
  questionType: AssessmentQuestionType;
  riskLevel: AssessmentRiskLevel;
  tags: string[];
}

export type AssessmentQuestionType = 'YesNo' | 'ScoreInput';
export type AssessmentRiskLevel = 'Low' | 'Medium' | 'High';

export type AssessmentStatus = 'Not Started' | 'In Progress' | 'Completed';

export interface AssessmentInstance {
  id: string;
  templateId: string;
  templateVersion: number;
  companyId: string;
  title: string;
  status: AssessmentStatus;
  createdAt: string;
  completedAt?: string;
  score?: number;
  answers: AssessmentAnswer[];
  tagId?: string;
  isArchived?: boolean;
  hiddenItemIds?: string[];
  clientReportSummary?: string;
}

export interface AssessmentAnswer {
  questionId: string;
  answer: 'Yes' | 'No' | number | null;
  notes?: string;
  isNotePublic?: boolean;
  overriddenRiskLevel?: AssessmentRiskLevel;
  includeInReport?: boolean;
  riskAccepted?: boolean;
  notApplicable?: boolean;
}

export interface CurrencyOption {
  id: string;
  name: string;
  symbol: string;
}

export interface PasswordPolicy {
  minLength: number;
  requireSpecialChars: boolean;
  requireNumbers: boolean;
  requireUppercase: boolean;
  allowSpaces: boolean;
}

export interface MFASettings {
  enabled: boolean;
  enforcedFor: 'all' | 'service_providers' | 'admins' | 'none';
}

export interface AccountLockoutPolicy {
  enabled: boolean;
  maxAttempts: number;
  lockoutDurationMinutes: number;
}

export interface DatabaseConfig {
  type: DatabaseType;
  firebase?: {
    apiKey: string;
    authDomain: string;
    projectId: string;
    storageBucket: string;
    messagingSenderId: string;
    appId: string;
  };
}

export type DatabaseType = 'local' | 'firestore';

export interface Document {
  id: string;
  title: string;
  type: 'pdf' | 'doc' | 'image' | 'other';
  companyId: string;
  uploadedBy: string;
  uploadedAt: string;
  url: string;
  tags: string[];
  isClientFacing?: boolean;
}

export interface VantageContextType {
}

export interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}

export interface CompanyContextType {
  companies: Company[];
  companyUsers: CompanyUser[];
  activeCompanyId: string | null;
  setActiveCompanyId: (id: string | null) => void;
  impersonatedUserId: string | null;
  setImpersonatedUserId: (id: string | null) => void;
  addCompany: (c: Omit<Company, 'id'>) => void;
  updateCompany: (id: string, updates: Partial<Company>) => void;
  deleteCompany: (id: string) => void;
  addCompanyUser: (u: Omit<CompanyUser, 'id'>) => void;
  updateCompanyUser: (id: string, updates: Partial<CompanyUser>) => void;
  deleteCompanyUser: (id: string) => void;
  unlockCompanyUser: (id: string) => void;
}

export interface ReportContextType {
  reports: Report[];
  addReport: (data: Omit<Report, 'id' | 'lastUpdated' | 'author' | 'modules' | 'snapshots'>, templateId: string) => void;
  updateReport: (id: string, updates: Partial<Report>) => void;
  deleteReport: (id: string) => void;
}

export interface AuditLogContextType {
  logEntries: AuditLogEntry[];
  addLogEntry: (data: Omit<AuditLogEntry, 'id' | 'timestamp'>) => void;
}

export interface LogContextType {
  logItems: LogItem[];
  addLogItem: (data: Omit<LogItem, 'id'>) => void;
  updateLogItem: (id: string, updates: Partial<LogItem>) => void;
  deleteLogItem: (id: string) => void;
}

export interface AssessmentContextType {
  assessments: AssessmentInstance[];
  addAssessment: (title: string, companyId: string, templateId: string) => void;
  updateAssessment: (id: string, updates: Partial<AssessmentInstance>) => void;
  deleteAssessment: (id: string) => void;
}

export interface DocumentContextType {
  documents: Document[];
  addDocument: (data: Omit<Document, 'id' | 'uploadedAt'>) => void;
  deleteDocument: (id: string) => void;
  updateDocument: (id: string, updates: Partial<Document>) => void;
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  link?: string;
}

export enum NotificationType {
  TASK_ASSIGNED = 'TASK_ASSIGNED',
  RISK_CRITICAL = 'RISK_CRITICAL',
  REPORT_PUBLISHED = 'REPORT_PUBLISHED',
  GENERAL = 'GENERAL',
}

export interface NotificationPreferences {
  [NotificationType.TASK_ASSIGNED]: boolean;
  [NotificationType.RISK_CRITICAL]: boolean;
  [NotificationType.REPORT_PUBLISHED]: boolean;
  [NotificationType.GENERAL]: boolean;
}

export interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  preferences: NotificationPreferences;
  addNotification: (data: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearAll: () => void;
  updatePreferences: (prefs: Partial<NotificationPreferences>) => void;
}

export interface UserPreferencesContextType {
  accentColor: AccentColor;
  setAccentColor: (color: AccentColor) => void;
}

export type AccentColor = 'sky' | 'rose' | 'emerald' | 'indigo' | 'amber';

export interface AgendaTemplate {
  id: string;
  name: string;
  items: string[];
  isArchived?: boolean;
  companyId?: string;
}

export interface SwotData {
  strengths: SwotItem[];
  weaknesses: SwotItem[];
  opportunities: SwotItem[];
  threats: SwotItem[];
}

export type SwotCategory = 'strengths' | 'weaknesses' | 'opportunities' | 'threats';

export interface SwotItem {
  id: string;
  headline: string;
  content: string;
}

export type BlockType = 'text' | 'image' | 'iframe' | 'banner';

export interface BaseBlock {
  id: string;
  type: BlockType;
}

export interface TextBlock extends BaseBlock {
  type: 'text';
  content: string;
}

export interface ImageBlock extends BaseBlock {
  type: 'image';
  url: string;
  caption?: string;
}

export interface IframeBlock extends BaseBlock {
  type: 'iframe';
  url: string;
}

export interface BannerBlock extends BaseBlock {
  type: 'banner';
  text: string;
  styleId: string;
}

export type ContentBlock = TextBlock | ImageBlock | IframeBlock | BannerBlock;

export interface GoalObjective {
  id: string;
  title: string;
  description: string;
  ownerId: string;
  dueDate: string;
  keyResults: GoalKeyResult[];
  isArchived?: boolean;
}

export interface GoalKeyResult {
  id: string;
  title: string;
  type: KeyResultType;
  statusId: string;
  progress: number;
  startValue?: number;
  targetValue?: number;
  entries?: GoalKeyResultEntry[];
}

export type KeyResultType = 'Percentage' | 'Number';

export interface GoalKeyResultEntry {
  id: string;
  value: number;
  date: string;
}

export interface RiskItem {
  id: string;
  headline: string;
  color: RiskColor;
  categoryId: string;
  details: string;
  potentialSolutions: string;
  showOnDashboard: boolean;
  isArchived: boolean;
  statusId: string;
  sourceAssessmentId?: string;
  sourceQuestionId?: string;
}

export type RiskColor = 'red' | 'yellow' | 'green';

export interface RecommendationItem {
  id: string;
  headline: string;
  details: string;
  categoryId: string;
  implementationSteps: string;
  highlightOnDashboard: boolean;
  isArchived: boolean;
  statusId: string;
  sourceAssessmentId?: string;
  sourceQuestionId?: string;
}

export interface BudgetItem {
  id: string;
  name: string;
  plannedCost: number;
  actualCost: number;
}

export interface BudgetGroup {
  id: string;
  name: string;
  totalBudget: number;
  items: BudgetItem[];
}

export interface BudgetPeriod {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  groups: BudgetGroup[];
}

export interface SettingsContextType {
    isSystemProvisioned: boolean | null;
    isSettingsLoading: boolean;
    wipeAllData: () => Promise<void>;
    seedDefaultData: () => Promise<void>;
    moduleOrder: ModuleType[];
    updateModuleOrder: (newOrder: ModuleType[]) => void;
    dashboardLayouts: {
        defaults: { sp: ModuleInstance[]; client: ModuleInstance[] };
        userLayouts: Record<string, ModuleInstance[]>;
    };
    updateDashboardLayout: (userId: string, layout: ModuleInstance[]) => void;
    updateDefaultDashboardLayout: (role: 'sp' | 'client', layout: ModuleInstance[]) => void;
    templates: AgendaTemplate[];
    addTemplate: (t: Omit<AgendaTemplate, 'id'>, companyId?: string) => void;
    updateTemplate: (id: string, u: Partial<AgendaTemplate>) => void;
    deleteTemplate: (id: string) => void;
    reportTemplates: ReportTemplate[];
    addReportTemplate: (t: any) => void;
    updateReportTemplate: (id: string, u: any) => void;
    deleteReportTemplate: (id: string) => void;
    assessmentTemplates: AssessmentTemplate[];
    addAssessmentTemplate: (t: any) => void;
    updateAssessmentTemplate: (id: string, u: any) => void;
    deleteAssessmentTemplate: (id: string) => void;
    roles: Role[];
    addRole: (r: Omit<Role, 'id'>, companyId?: string) => void;
    updateRole: (id: string, u: Partial<Role>) => void;
    deleteRole: (id: string) => void;
    reportTags: ReportTagOption[];
    addReportTag: (t: any, cid?: string) => void;
    updateReportTag: (id: string, u: any) => void;
    deleteReportTag: (id: string) => void;
    assessmentTags: AssessmentTag[];
    addAssessmentTag: (t: any, cid?: string) => void;
    updateAssessmentTag: (id: string, u: any) => void;
    deleteAssessmentTag: (id: string) => void;
    reportStatuses: ReportStatusOption[];
    addReportStatus: (s: any) => void;
    updateReportStatus: (id: string, u: any) => void;
    deleteReportStatus: (id: string) => void;
    meetingTypes: MeetingType[];
    addMeetingType: (t: any) => void;
    updateMeetingType: (id: string, u: any) => void;
    deleteMeetingType: (id: string) => void;
    actionStatuses: ActionStatusOption[];
    addActionStatus: (s: any) => void;
    updateActionStatus: (id: string, u: any) => void;
    deleteActionStatus: (id: string) => void;
    milestoneCategories: MilestoneCategoryOption[];
    addMilestoneCategory: (c: any, cid?: string) => void;
    updateMilestoneCategory: (id: string, u: any) => void;
    deleteMilestoneCategory: (id: string) => void;
    milestoneStatuses: MilestoneStatusOption[];
    addMilestoneStatus: (s: any) => void;
    updateMilestoneStatus: (id: string, u: any) => void;
    deleteMilestoneStatus: (id: string) => void;
    roadmapStatuses: RoadmapStatusOption[];
    addRoadmapStatus: (s: any) => void;
    updateRoadmapStatus: (id: string, u: any) => void;
    deleteRoadmapStatus: (id: string) => void;
    bannerStyles: BannerStyleOption[];
    addBannerStyle: (s: any) => void;
    updateBannerStyle: (id: string, u: any) => void;
    deleteBannerStyle: (id: string) => void;
    riskCategories: RiskCategoryOption[];
    addRiskCategory: (c: any, cid?: string) => void;
    updateRiskCategory: (id: string, u: any) => void;
    deleteRiskCategory: (id: string) => void;
    riskStatuses: RiskStatusOption[];
    addRiskStatus: (s: any) => void;
    updateRiskStatus: (id: string, u: any) => void;
    deleteRiskStatus: (id: string) => void;
    recommendationCategories: RecommendationCategoryOption[];
    addRecommendationCategory: (c: any, cid?: string) => void;
    updateRecommendationCategory: (id: string, u: any) => void;
    deleteRecommendationCategory: (id: string) => void;
    recommendationStatuses: RecommendationStatusOption[];
    addRecommendationStatus: (s: any) => void;
    updateRecommendationStatus: (id: string, u: any) => void;
    deleteRecommendationStatus: (id: string) => void;
    metricUnits: MetricUnitOption[];
    addMetricUnit: (u: any) => void;
    updateMetricUnit: (id: string, up: any) => void;
    deleteMetricUnit: (id: string) => void;
    goalStatuses: GoalStatusOption[];
    addGoalStatus: (s: any) => void;
    updateGoalStatus: (id: string, u: any) => void;
    deleteGoalStatus: (id: string) => void;
    serviceProviderUsers: ServiceProviderUser[];
    addServiceProviderUser: (u: Omit<ServiceProviderUser, 'id'>) => void;
    updateServiceProviderUser: (id: string, u: Partial<ServiceProviderUser>) => void;
    deleteServiceProviderUser: (id: string) => void;
    unlockServiceProviderUser: (id: string) => void;
    industries: IndustryOption[];
    addIndustry: (i: any) => void;
    updateIndustry: (id: string, u: any) => void;
    deleteIndustry: (id: string) => void;
    currencies: CurrencyOption[];
    addCurrency: (c: any) => void;
    updateCurrency: (id: string, u: any) => void;
    deleteCurrency: (id: string) => void;
    passwordPolicy: PasswordPolicy;
    updatePasswordPolicy: (p: any) => void;
    mfaSettings: MFASettings;
    updateMFASettings: (s: any) => void;
    accountLockoutPolicy: AccountLockoutPolicy;
    updateAccountLockoutPolicy: (p: any) => void;
    databaseConfig: DatabaseConfig;
    updateDatabaseConfig: (config: DatabaseConfig) => void;
}
