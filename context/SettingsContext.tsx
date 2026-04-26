
import React, { createContext, useState, useEffect, ReactNode, useMemo, useCallback, useContext } from 'react';
import { 
    ModuleType, AgendaTemplate, MeetingType, SettingsContextType, ActionStatusOption, 
    MilestoneStatusOption, RoadmapStatusOption, BannerStyleOption, RiskCategoryOption, 
    RiskStatusOption, RecommendationCategoryOption, RecommendationStatusOption, 
    MetricUnitOption, GoalStatusOption, ServiceProviderUser, IndustryOption, 
    ReportTemplate, MilestoneCategoryOption, ReportTagOption, ReportStatusOption, 
    Role, AssessmentTemplate, AssessmentTag, ModuleInstance, CurrencyOption, 
    PasswordPolicy, MFASettings, AccountLockoutPolicy, DatabaseConfig 
} from '../types';
import { 
    AVAILABLE_MODULES, INITIAL_MEETING_TYPES, INITIAL_ACTION_STATUSES, 
    INITIAL_ROADMAP_STATUSES, INITIAL_BANNER_STYLES, INITIAL_RISK_CATEGORIES, 
    INITIAL_RISK_STATUSES, INITIAL_RECOMMENDATION_CATEGORIES, 
    INITIAL_RECOMMENDATION_STATUSES, INITIAL_METRIC_UNITS, INITIAL_GOAL_STATUSES, 
    INITIAL_SERVICE_PROVIDER_USERS, INITIAL_INDUSTRIES, INITIAL_REPORT_TEMPLATES, 
    INITIAL_MILESTONE_STATUSES, INITIAL_MILESTONE_CATEGORIES, INITIAL_REPORT_TAGS, 
    INITIAL_REPORT_STATUSES, INITIAL_ROLES, INITIAL_ASSESSMENT_TEMPLATES, 
    INITIAL_ASSESSMENT_TAGS, INITIAL_CLIENT_DASHBOARD_LAYOUT, 
    INITIAL_SP_DASHBOARD_LAYOUT, INITIAL_CURRENCIES, DEFAULT_PASSWORD_POLICY, 
    DEFAULT_MFA_SETTINGS, DEFAULT_ACCOUNT_LOCKOUT_POLICY 
} from '../constants';
import { db } from '../lib/firebase';
import { doc, onSnapshot, setDoc, collection, getDocs, writeBatch } from 'firebase/firestore';
import { AuthContext } from './AuthContext';

export const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'vantage-settings-global';

export const SettingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const auth = useContext(AuthContext);
    const user = auth?.user;

    const [isSettingsLoading, setIsSettingsLoading] = useState(true);
    const [isSystemProvisioned, setIsSystemProvisioned] = useState<boolean | null>(null);
    
    // State lists
    const [templates, setTemplates] = useState<AgendaTemplate[]>([]);
    const [reportTemplates, setReportTemplates] = useState<ReportTemplate[]>(INITIAL_REPORT_TEMPLATES);
    const [assessmentTemplates, setAssessmentTemplates] = useState<AssessmentTemplate[]>([]);
    const [roles, setRoles] = useState<Role[]>(INITIAL_ROLES);
    const [reportTags, setReportTags] = useState<ReportTagOption[]>(INITIAL_REPORT_TAGS);
    const [assessmentTags, setAssessmentTags] = useState<AssessmentTag[]>(INITIAL_ASSESSMENT_TAGS);
    const [reportStatuses, setReportStatuses] = useState<ReportStatusOption[]>(INITIAL_REPORT_STATUSES);
    const [meetingTypes, setMeetingTypes] = useState<MeetingType[]>(INITIAL_MEETING_TYPES);
    const [actionStatuses, setActionStatuses] = useState<ActionStatusOption[]>(INITIAL_ACTION_STATUSES);
    const [milestoneCategories, setMilestoneCategories] = useState<MilestoneCategoryOption[]>(INITIAL_MILESTONE_CATEGORIES);
    const [milestoneStatuses, setMilestoneStatuses] = useState<MilestoneStatusOption[]>(INITIAL_MILESTONE_STATUSES);
    const [roadmapStatuses, setRoadmapStatuses] = useState<RoadmapStatusOption[]>(INITIAL_ROADMAP_STATUSES);
    const [bannerStyles, setBannerStyles] = useState<BannerStyleOption[]>(INITIAL_BANNER_STYLES);
    const [riskCategories, setRiskCategories] = useState<RiskCategoryOption[]>(INITIAL_RISK_CATEGORIES);
    const [riskStatuses, setRiskStatuses] = useState<RiskStatusOption[]>(INITIAL_RISK_STATUSES);
    const [recommendationCategories, setRecommendationCategories] = useState<RecommendationCategoryOption[]>(INITIAL_RECOMMENDATION_CATEGORIES);
    const [recommendationStatuses, setRecommendationStatuses] = useState<RecommendationStatusOption[]>(INITIAL_RECOMMENDATION_STATUSES);
    const [metricUnits, setMetricUnits] = useState<MetricUnitOption[]>(INITIAL_METRIC_UNITS);
    const [goalStatuses, setGoalStatuses] = useState<GoalStatusOption[]>(INITIAL_GOAL_STATUSES);
    const [serviceProviderUsers, setServiceProviderUsers] = useState<ServiceProviderUser[]>([]);
    const [industries, setIndustries] = useState<IndustryOption[]>(INITIAL_INDUSTRIES);
    const [currencies, setCurrencies] = useState<CurrencyOption[]>(INITIAL_CURRENCIES);
    const [passwordPolicy, setPasswordPolicy] = useState<PasswordPolicy>(DEFAULT_PASSWORD_POLICY);
    const [mfaSettings, setMfaSettings] = useState<MFASettings>(DEFAULT_MFA_SETTINGS);
    const [accountLockoutPolicy, setAccountLockoutPolicy] = useState<AccountLockoutPolicy>(DEFAULT_ACCOUNT_LOCKOUT_POLICY);
    const [moduleOrder, setModuleOrder] = useState<ModuleType[]>(AVAILABLE_MODULES.map(m => m.type));
    const [dashboardLayouts, setDashboardLayouts] = useState({
        defaults: { sp: INITIAL_SP_DASHBOARD_LAYOUT, client: INITIAL_CLIENT_DASHBOARD_LAYOUT },
        userLayouts: {} as Record<string, ModuleInstance[]>
    });

    const syncToStorage = useCallback((updates: any) => {
        if (db) {
            setDoc(doc(db, 'settings', 'global'), updates, { merge: true }).catch(e => console.error("Sync failed:", e));
        } else {
            const current = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || '{}');
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({ ...current, ...updates }));
        }
    }, []);

    const seedDefaultData = async () => {
        const payload = {
            isSystemProvisioned: true,
            templates: [],
            reportTemplates: INITIAL_REPORT_TEMPLATES,
            assessmentTemplates: INITIAL_ASSESSMENT_TEMPLATES,
            roles: INITIAL_ROLES,
            reportTags: INITIAL_REPORT_TAGS,
            assessmentTags: INITIAL_ASSESSMENT_TAGS,
            reportStatuses: INITIAL_REPORT_STATUSES,
            meetingTypes: INITIAL_MEETING_TYPES,
            actionStatuses: INITIAL_ACTION_STATUSES,
            milestoneCategories: INITIAL_MILESTONE_CATEGORIES,
            milestoneStatuses: INITIAL_MILESTONE_STATUSES,
            roadmapStatuses: INITIAL_ROADMAP_STATUSES,
            bannerStyles: INITIAL_BANNER_STYLES,
            riskCategories: INITIAL_RISK_CATEGORIES,
            riskStatuses: INITIAL_RISK_STATUSES,
            recommendationCategories: INITIAL_RECOMMENDATION_CATEGORIES,
            recommendationStatuses: INITIAL_RECOMMENDATION_STATUSES,
            metricUnits: INITIAL_METRIC_UNITS,
            goalStatuses: INITIAL_GOAL_STATUSES,
            serviceProviderUsers: INITIAL_SERVICE_PROVIDER_USERS,
            industries: INITIAL_INDUSTRIES,
            currencies: INITIAL_CURRENCIES,
            passwordPolicy: DEFAULT_PASSWORD_POLICY,
            mfaSettings: DEFAULT_MFA_SETTINGS,
            accountLockoutPolicy: DEFAULT_ACCOUNT_LOCKOUT_POLICY,
            moduleOrder: AVAILABLE_MODULES.map(m => m.type),
            dashboardLayouts: {
                defaults: { sp: INITIAL_SP_DASHBOARD_LAYOUT, client: INITIAL_CLIENT_DASHBOARD_LAYOUT },
                userLayouts: {}
            }
        };

        if (db) {
            await setDoc(doc(db, 'settings', 'global'), payload);
        } else {
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(payload));
            setLocalState(payload);
        }
    };

    const setLocalState = (data: any) => {
        setIsSystemProvisioned(data.isSystemProvisioned || false);
        setTemplates(data.templates || []);
        setReportTemplates(data.reportTemplates || INITIAL_REPORT_TEMPLATES);
        setAssessmentTemplates(data.assessmentTemplates || INITIAL_ASSESSMENT_TEMPLATES);
        setRoles(data.roles || INITIAL_ROLES);
        setReportTags(data.reportTags || INITIAL_REPORT_TAGS);
        setAssessmentTags(data.assessmentTags || INITIAL_ASSESSMENT_TAGS);
        setReportStatuses(data.reportStatuses || INITIAL_REPORT_STATUSES);
        setMeetingTypes(data.meetingTypes || INITIAL_MEETING_TYPES);
        setActionStatuses(data.actionStatuses || INITIAL_ACTION_STATUSES);
        setMilestoneCategories(data.milestoneCategories || INITIAL_MILESTONE_CATEGORIES);
        setMilestoneStatuses(data.milestoneStatuses || INITIAL_MILESTONE_STATUSES);
        setRoadmapStatuses(data.roadmapStatuses || INITIAL_ROADMAP_STATUSES);
        setBannerStyles(data.bannerStyles || INITIAL_BANNER_STYLES);
        setRiskCategories(data.riskCategories || INITIAL_RISK_CATEGORIES);
        setRiskStatuses(data.riskStatuses || INITIAL_RISK_STATUSES);
        setRecommendationCategories(data.recommendationCategories || INITIAL_RECOMMENDATION_CATEGORIES);
        setRecommendationStatuses(data.recommendationStatuses || INITIAL_RECOMMENDATION_STATUSES);
        setMetricUnits(data.metricUnits || INITIAL_METRIC_UNITS);
        setGoalStatuses(data.goalStatuses || INITIAL_GOAL_STATUSES);
        setServiceProviderUsers(data.serviceProviderUsers || INITIAL_SERVICE_PROVIDER_USERS);
        setIndustries(data.industries || INITIAL_INDUSTRIES);
        setCurrencies(data.currencies || INITIAL_CURRENCIES);
        setPasswordPolicy(data.passwordPolicy || DEFAULT_PASSWORD_POLICY);
        setMfaSettings(data.mfaSettings || DEFAULT_MFA_SETTINGS);
        setAccountLockoutPolicy(data.accountLockoutPolicy || DEFAULT_ACCOUNT_LOCKOUT_POLICY);
        setModuleOrder(data.moduleOrder || AVAILABLE_MODULES.map(m => m.type));
        setDashboardLayouts(data.dashboardLayouts || { defaults: { sp: INITIAL_SP_DASHBOARD_LAYOUT, client: INITIAL_CLIENT_DASHBOARD_LAYOUT }, userLayouts: {} });
    };

    useEffect(() => {
        if (!db) {
            const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
            if (saved) setLocalState(JSON.parse(saved));
            else seedDefaultData();
            setIsSettingsLoading(false);
            return;
        }

        const unsubscribe = onSnapshot(doc(db, 'settings', 'global'), (snap) => {
            if (snap.exists()) setLocalState(snap.data());
            else seedDefaultData();
            setIsSettingsLoading(false);
        }, (err) => {
            console.warn("Settings restricted:", err.message);
            setIsSettingsLoading(false);
        });
        return () => unsubscribe();
    }, [db, user]);

    const value: SettingsContextType = useMemo(() => ({
        isSystemProvisioned, isSettingsLoading, seedDefaultData,
        wipeAllData: async () => {
            if (db) {
                const colls = ['companies', 'companyUsers', 'reports', 'assessments', 'logItems', 'auditLogs', 'documents', 'notifications', 'userPreferences', 'settings'];
                for (const c of colls) {
                    const snap = await getDocs(collection(db, c));
                    const batch = writeBatch(db);
                    snap.forEach(d => batch.delete(d.ref));
                    await batch.commit();
                }
            }
            localStorage.clear();
            window.location.reload();
        },
        moduleOrder, updateModuleOrder: (newOrder) => { setModuleOrder(newOrder); syncToStorage({ moduleOrder: newOrder }); },
        dashboardLayouts, 
        updateDashboardLayout: (uid, l) => { const n = { ...dashboardLayouts, userLayouts: { ...dashboardLayouts.userLayouts, [uid]: l } }; setDashboardLayouts(n); syncToStorage({ dashboardLayouts: n }); },
        updateDefaultDashboardLayout: (r, l) => { const n = { ...dashboardLayouts, defaults: { ...dashboardLayouts.defaults, [r]: l } }; setDashboardLayouts(n); syncToStorage({ dashboardLayouts: n }); },
        templates, addTemplate: (t, cid) => { const n = [...templates, { id: `t-${Date.now()}`, ...t, companyId: cid }]; setTemplates(n); syncToStorage({ templates: n }); },
        updateTemplate: (id, u) => { const n = templates.map(t => t.id === id ? {...t, ...u} : t); setTemplates(n); syncToStorage({ templates: n }); },
        deleteTemplate: (id) => { const n = templates.filter(t => t.id !== id); setTemplates(n); syncToStorage({ templates: n }); },
        reportTemplates, addReportTemplate: (t) => { const n = [...reportTemplates, { id: `rt-${Date.now()}`, ...t }]; setReportTemplates(n); syncToStorage({ reportTemplates: n }); },
        updateReportTemplate: (id, u) => { const n = reportTemplates.map(t => t.id === id ? {...t, ...u} : t); setReportTemplates(n); syncToStorage({ reportTemplates: n }); },
        deleteReportTemplate: (id) => { const n = reportTemplates.filter(t => t.id !== id); setReportTemplates(n); syncToStorage({ reportTemplates: n }); },
        assessmentTemplates, addAssessmentTemplate: (t) => { const n = [...assessmentTemplates, { id: `at-${Date.now()}`, version: 1, ...t }]; setAssessmentTemplates(n); syncToStorage({ assessmentTemplates: n }); },
        updateAssessmentTemplate: (id, u) => { const n = assessmentTemplates.map(t => t.id === id ? {...t, ...u} : t); setAssessmentTemplates(n); syncToStorage({ assessmentTemplates: n }); },
        deleteAssessmentTemplate: (id) => { const n = assessmentTemplates.filter(t => t.id !== id); setAssessmentTemplates(n); syncToStorage({ assessmentTemplates: n }); },
        roles, addRole: (r, cid) => { const n = [...roles, { id: `r-${Date.now()}`, ...r, companyId: cid }]; setRoles(n); syncToStorage({ roles: n }); },
        updateRole: (id, u) => { const n = roles.map(r => r.id === id ? {...r, ...u} : r); setRoles(n); syncToStorage({ roles: n }); },
        deleteRole: (id) => { const n = roles.filter(r => r.id !== id); setRoles(n); syncToStorage({ roles: n }); },
        reportTags, addReportTag: (t, cid) => { const n = [...reportTags, { id: `rtg-${Date.now()}`, companyId: cid, ...t }]; setReportTags(n); syncToStorage({ reportTags: n }); },
        updateReportTag: (id, u) => { const n = reportTags.map(t => t.id === id ? {...t, ...u} : t); setReportTags(n); syncToStorage({ reportTags: n }); },
        deleteReportTag: (id) => { const n = reportTags.filter(t => t.id !== id); setReportTags(n); syncToStorage({ reportTags: n }); },
        assessmentTags, addAssessmentTag: (t, cid) => { const n = [...assessmentTags, { id: `atg-${Date.now()}`, companyId: cid, ...t }]; setAssessmentTags(n); syncToStorage({ assessmentTags: n }); },
        updateAssessmentTag: (id, u) => { const n = assessmentTags.map(t => t.id === id ? {...t, ...u} : t); setAssessmentTags(n); syncToStorage({ assessmentTags: n }); },
        deleteAssessmentTag: (id) => { const n = assessmentTags.filter(t => t.id !== id); setAssessmentTags(n); syncToStorage({ assessmentTags: n }); },
        reportStatuses, addReportStatus: (s) => { const n = [...reportStatuses, { id: `rs-${Date.now()}`, ...s }]; setReportStatuses(n); syncToStorage({ reportStatuses: n }); },
        updateReportStatus: (id, u) => { const n = reportStatuses.map(s => s.id === id ? {...s, ...u} : s); setReportStatuses(n); syncToStorage({ reportStatuses: n }); },
        deleteReportStatus: (id) => { const n = reportStatuses.filter(s => s.id !== id); setReportStatuses(n); syncToStorage({ reportStatuses: n }); },
        meetingTypes, addMeetingType: (t) => { const n = [...meetingTypes, { id: `mt-${Date.now()}`, ...t }]; setMeetingTypes(n); syncToStorage({ meetingTypes: n }); },
        updateMeetingType: (id, u) => { const n = meetingTypes.map(t => t.id === id ? {...t, ...u} : t); setMeetingTypes(n); syncToStorage({ meetingTypes: n }); },
        deleteMeetingType: (id) => { const n = meetingTypes.filter(t => t.id !== id); setMeetingTypes(n); syncToStorage({ meetingTypes: n }); },
        actionStatuses, addActionStatus: (s) => { const n = [...actionStatuses, { id: `as-${Date.now()}`, ...s }]; setActionStatuses(n); syncToStorage({ actionStatuses: n }); },
        updateActionStatus: (id, u) => { const n = actionStatuses.map(s => s.id === id ? {...s, ...u} : s); setActionStatuses(n); syncToStorage({ actionStatuses: n }); },
        deleteActionStatus: (id) => { const n = actionStatuses.filter(s => s.id !== id); setActionStatuses(n); syncToStorage({ actionStatuses: n }); },
        milestoneCategories, addMilestoneCategory: (c, cid) => { const n = [...milestoneCategories, { id: `mc-${Date.now()}`, companyId: cid, ...c }]; setMilestoneCategories(n); syncToStorage({ milestoneCategories: n }); },
        updateMilestoneCategory: (id, u) => { const n = milestoneCategories.map(c => c.id === id ? {...c, ...u} : c); setMilestoneCategories(n); syncToStorage({ milestoneCategories: n }); },
        deleteMilestoneCategory: (id) => { const n = milestoneCategories.filter(c => c.id !== id); setMilestoneCategories(n); syncToStorage({ milestoneCategories: n }); },
        milestoneStatuses, addMilestoneStatus: (s) => { const n = [...milestoneStatuses, { id: `ms-${Date.now()}`, ...s }]; setMilestoneStatuses(n); syncToStorage({ milestoneStatuses: n }); },
        updateMilestoneStatus: (id, u) => { const n = milestoneStatuses.map(s => s.id === id ? {...s, ...u} : s); setMilestoneStatuses(n); syncToStorage({ milestoneStatuses: n }); },
        deleteMilestoneStatus: (id) => { const n = milestoneStatuses.filter(s => s.id !== id); setMilestoneStatuses(n); syncToStorage({ milestoneStatuses: n }); },
        roadmapStatuses, addRoadmapStatus: (s) => { const n = [...roadmapStatuses, { id: `rms-${Date.now()}`, ...s }]; setRoadmapStatuses(n); syncToStorage({ roadmapStatuses: n }); },
        updateRoadmapStatus: (id, u) => { const n = roadmapStatuses.map(s => s.id === id ? {...s, ...u} : s); setRoadmapStatuses(n); syncToStorage({ roadmapStatuses: n }); },
        deleteRoadmapStatus: (id) => { const n = roadmapStatuses.filter(s => s.id !== id); setRoadmapStatuses(n); syncToStorage({ roadmapStatuses: n }); },
        bannerStyles, addBannerStyle: (s) => { const n = [...bannerStyles, { id: `bs-${Date.now()}`, ...s }]; setBannerStyles(n); syncToStorage({ bannerStyles: n }); },
        updateBannerStyle: (id, u) => { const n = bannerStyles.map(s => s.id === id ? {...s, ...u} : s); setBannerStyles(n); syncToStorage({ bannerStyles: n }); },
        deleteBannerStyle: (id) => { const n = bannerStyles.filter(s => s.id !== id); setBannerStyles(n); syncToStorage({ bannerStyles: n }); },
        riskCategories, addRiskCategory: (c, cid) => { const n = [...riskCategories, { id: `rc-${Date.now()}`, companyId: cid, ...c }]; setRiskCategories(n); syncToStorage({ riskCategories: n }); },
        updateRiskCategory: (id, u) => { const n = riskCategories.map(c => c.id === id ? {...c, ...u} : c); setRiskCategories(n); syncToStorage({ riskCategories: n }); },
        deleteRiskCategory: (id) => { const n = riskCategories.filter(c => c.id !== id); setRiskCategories(n); syncToStorage({ riskCategories: n }); },
        riskStatuses, addRiskStatus: (s) => { const n = [...riskStatuses, { id: `rst-${Date.now()}`, ...s }]; setRiskStatuses(n); syncToStorage({ riskStatuses: n }); },
        updateRiskStatus: (id, u) => { const n = riskStatuses.map(s => s.id === id ? {...s, ...u} : s); setRiskStatuses(n); syncToStorage({ riskStatuses: n }); },
        deleteRiskStatus: (id) => { const n = riskStatuses.filter(s => s.id !== id); setRiskStatuses(n); syncToStorage({ riskStatuses: n }); },
        recommendationCategories, addRecommendationCategory: (c, cid) => { const n = [...recommendationCategories, { id: `rec-${Date.now()}`, companyId: cid, ...c }]; setRecommendationCategories(n); syncToStorage({ recommendationCategories: n }); },
        updateRecommendationCategory: (id, u) => { const n = recommendationCategories.map(c => c.id === id ? {...c, ...u} : c); setRecommendationCategories(n); syncToStorage({ recommendationCategories: n }); },
        deleteRecommendationCategory: (id) => { const n = recommendationCategories.filter(c => c.id !== id); setRecommendationCategories(n); syncToStorage({ recommendationCategories: n }); },
        recommendationStatuses, addRecommendationStatus: (s) => { const n = [...recommendationStatuses, { id: `recs-${Date.now()}`, ...s }]; setRecommendationStatuses(n); syncToStorage({ recommendationStatuses: n }); },
        updateRecommendationStatus: (id, u) => { const n = recommendationStatuses.map(s => s.id === id ? {...s, ...u} : s); setRecommendationStatuses(n); syncToStorage({ recommendationStatuses: n }); },
        deleteRecommendationStatus: (id) => { const n = recommendationStatuses.filter(s => s.id !== id); setRecommendationStatuses(n); syncToStorage({ recommendationStatuses: n }); },
        metricUnits, addMetricUnit: (u) => { const n = [...metricUnits, { id: `mu-${Date.now()}`, ...u }]; setMetricUnits(n); syncToStorage({ metricUnits: n }); },
        updateMetricUnit: (id, up) => { const n = metricUnits.map(m => m.id === id ? {...m, ...up} : m); setMetricUnits(n); syncToStorage({ metricUnits: n }); },
        deleteMetricUnit: (id) => { const n = metricUnits.filter(m => m.id !== id); setMetricUnits(n); syncToStorage({ metricUnits: n }); },
        goalStatuses, addGoalStatus: (s) => { const n = [...goalStatuses, { id: `gs-${Date.now()}`, ...s }]; setGoalStatuses(n); syncToStorage({ goalStatuses: n }); },
        updateGoalStatus: (id, u) => { const n = goalStatuses.map(s => s.id === id ? {...s, ...u} : s); setGoalStatuses(n); syncToStorage({ goalStatuses: n }); },
        deleteGoalStatus: (id) => { const n = goalStatuses.filter(s => s.id !== id); setGoalStatuses(n); syncToStorage({ goalStatuses: n }); },
        serviceProviderUsers, addServiceProviderUser: (u) => { const n = [...serviceProviderUsers, { id: `spu-${Date.now()}`, ...u }]; setServiceProviderUsers(n); syncToStorage({ serviceProviderUsers: n }); },
        updateServiceProviderUser: (id, u) => { const n = serviceProviderUsers.map(usr => usr.id === id ? {...usr, ...u} : usr); setServiceProviderUsers(n); syncToStorage({ serviceProviderUsers: n }); },
        deleteServiceProviderUser: (id) => { const n = serviceProviderUsers.filter(u => u.id !== id); setServiceProviderUsers(n); syncToStorage({ serviceProviderUsers: n }); },
        unlockServiceProviderUser: (id) => { const n = serviceProviderUsers.map(u => u.id === id ? {...u, failedLoginAttempts: 0, lockoutUntil: null} : u); setServiceProviderUsers(n); syncToStorage({ serviceProviderUsers: n }); },
        industries, addIndustry: (i) => { const n = [...industries, { id: `ind-${Date.now()}`, ...i }]; setIndustries(n); syncToStorage({ industries: n }); },
        updateIndustry: (id, u) => { const n = industries.map(i => i.id === id ? {...i, ...u} : i); setIndustries(n); syncToStorage({ industries: n }); },
        deleteIndustry: (id) => { const n = industries.filter(i => i.id !== id); setIndustries(n); syncToStorage({ industries: n }); },
        currencies, addCurrency: (c) => { const n = [...currencies, { id: `curr-${Date.now()}`, ...c }]; setCurrencies(n); syncToStorage({ currencies: n }); },
        updateCurrency: (id, u) => { const n = currencies.map(c => c.id === id ? {...c, ...u} : c); setCurrencies(n); syncToStorage({ currencies: n }); },
        deleteCurrency: (id) => { const n = currencies.filter(c => c.id !== id); setCurrencies(n); syncToStorage({ currencies: n }); },
        passwordPolicy, updatePasswordPolicy: (p) => { setPasswordPolicy(p); syncToStorage({ passwordPolicy: p }); },
        mfaSettings, updateMFASettings: (s) => { setMfaSettings(s); syncToStorage({ mfaSettings: s }); },
        accountLockoutPolicy, updateAccountLockoutPolicy: (p) => { setAccountLockoutPolicy(p); syncToStorage({ accountLockoutPolicy: p }); },
        databaseConfig: { type: db ? 'firestore' : 'local' },
        updateDatabaseConfig: () => {}
    }), [
        isSystemProvisioned, isSettingsLoading, moduleOrder, dashboardLayouts, templates, reportTemplates, assessmentTemplates, roles, reportTags, assessmentTags,
        reportStatuses, meetingTypes, actionStatuses, milestoneCategories, milestoneStatuses, roadmapStatuses, bannerStyles,
        riskCategories, riskStatuses, recommendationCategories, recommendationStatuses, metricUnits, goalStatuses,
        serviceProviderUsers, industries, currencies, passwordPolicy, mfaSettings, accountLockoutPolicy, syncToStorage, user, templates
    ]);

    return (
        <SettingsContext.Provider value={value}>
            {children}
        </SettingsContext.Provider>
    );
};
