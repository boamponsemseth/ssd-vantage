
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { TopNavBar } from './components/Sidebar';
import { PlaceholderPage } from './components/PlaceholderPage';
import { Page, PermissionMatrix, AuditLogActionType } from './types';
import { ThemeProvider } from './context/ThemeContext';
import { SettingsProvider } from './context/SettingsContext';
import { SettingsPage } from './components/SettingsPage';
import { LogProvider } from './context/LogContext';
import { CompanyProvider } from './context/CompanyContext';
import { useCompany } from './hooks/useCompany';
import { CompaniesPage } from './components/CompaniesPage';
import { ReportProvider } from './context/ReportContext';
import { ReportsPage } from './components/ReportsPage';
import { StoryboardPage } from './components/StoryboardPage';
import { AuditLogProvider } from './context/AuditLogContext';
import { useAuditLog } from './hooks/useAuditLog';
import { AuditLogPage } from './components/AuditLogPage';
import { TasksPage } from './components/MyTasksPage';
import { UserPreferencesProvider } from './context/UserPreferencesContext';
import { UserSettingsModal } from './components/UserSettingsModal';
import { usePermissions, useSettings } from './hooks/useSettings';
import { useReports } from './hooks/useReports';
import { AssessmentProvider } from './context/AssessmentContext';
import { AssessmentsPage } from './components/AssessmentsPage';
import { AssessmentRunner } from './components/AssessmentRunner';
import { HomePage } from './components/HomePage';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './hooks/useAuth';
import { LoginPage } from './components/LoginPage';
import { DocumentProvider } from './context/DocumentContext';
import { DocumentsPage } from './components/DocumentsPage';
import { NotificationProvider } from './context/NotificationContext';
import { VantageIcon } from './components/icons/IconComponents';

const ImpersonationBanner: React.FC = () => {
  const { impersonatedUserId, setImpersonatedUserId, companyUsers } = useCompany();
  if (!impersonatedUserId) return null;

  const user = companyUsers.find(u => u.id === impersonatedUserId);

  return (
    <div className="bg-amber-500 text-white text-center p-2 text-sm font-semibold sticky top-0 z-50 no-print">
      You are currently viewing as {user ? user.name : 'a client user'}.
      <button 
        onClick={() => setImpersonatedUserId(null)}
        className="ml-4 px-3 py-0.5 border border-white rounded-full hover:bg-white hover:text-amber-600 transition-colors"
      >
        Exit View As
      </button>
    </div>
  );
};

const AppContent: React.FC = () => {
  const { isAuthenticated, user } = useAuth();
  const { isSettingsLoading } = useSettings();
  const { addLogEntry } = useAuditLog();
  const [currentPage, setCurrentPage] = useState<Page>(Page.HOME);
  const [viewingReportId, setViewingReportId] = useState<string | null>(null);
  const [viewingAssessmentId, setViewingAssessmentId] = useState<string | null>(null);
  const { activeCompanyId, companies, setActiveCompanyId, impersonatedUserId } = useCompany();
  const { reports } = useReports();
  const [isUserSettingsOpen, setIsUserSettingsOpen] = useState(false);
  const permissions = usePermissions();
  const loggedInRef = useRef(false);
  
  useEffect(() => {
      if (isAuthenticated && user && !loggedInRef.current) {
          loggedInRef.current = true;
          addLogEntry({
              actionType: AuditLogActionType.USER_LOGIN,
              userId: user.id,
              companyId: user.companyId || 'sp-global',
              details: `User ${user.name} logged in successfully.`,
          });
      } else if (!isAuthenticated) {
          loggedInRef.current = false;
      }
  }, [isAuthenticated, user, addLogEntry]);

  if (!isAuthenticated) {
      return <LoginPage />;
  }

  // Global Loading State for Cloud Sync
  if (isSettingsLoading) {
    return (
      <div className="h-screen w-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center">
          <div className="animate-bounce mb-4">
              <VantageIcon className="w-16 h-16 text-[--accent-600]" />
          </div>
          <p className="text-sm font-black text-slate-400 uppercase tracking-[0.2em] animate-pulse">Syncing Cloud Engine...</p>
      </div>
    );
  }

  const handleNav = (page: Page) => {
    // When we navigate away, close any open report or assessment
    setViewingReportId(null);
    setViewingAssessmentId(null);
    setCurrentPage(page);
  };

  const handleSelectReport = (reportId: string) => {
    setViewingReportId(reportId);
  };

  const handleBackFromReport = () => {
    setViewingReportId(null);
  };

  const handleSelectAssessment = (assessmentId: string) => {
    setViewingAssessmentId(assessmentId);
  };

  const handleBackFromAssessment = () => {
    setViewingAssessmentId(null);
  };
  
  const renderContent = () => {
    // 1. Define Permissions Mapping
    const pagePermissions: Record<Page, keyof PermissionMatrix | null> = {
        [Page.HOME]: null,
        [Page.VANTAGE]: 'canAccessVantage',
        [Page.ASSESSMENTS]: 'canAccessAssessments',
        [Page.REPORTS]: 'canAccessReports',
        [Page.TASKS]: 'canAccessTasks',
        [Page.DOCUMENTS]: 'canAccessDocuments',
        [Page.COMPANIES]: 'canAccessCompanies',
        [Page.SETTINGS]: 'canAccessSettings',
        [Page.AUDIT_LOG]: 'canAccessAuditLog',
    };
    
    // 2. Check Permissions first
    const requiredPermission = pagePermissions[currentPage];
    if (requiredPermission && !permissions[requiredPermission]) {
      return <PlaceholderPage title="Access Denied" />;
    }

    // 3. If a report or assessment is being viewed, it takes precedence
    if (viewingReportId) {
      const report = reports.find(r => r.id === viewingReportId);
      return <StoryboardPage 
        reportId={viewingReportId}
        onBack={handleBackFromReport} 
        isVantagePage={report?.isVantageReport}
      />;
    }
    
    if (viewingAssessmentId) {
        return <AssessmentRunner 
            assessmentId={viewingAssessmentId} 
            onBack={handleBackFromAssessment} 
        />;
    }

    // 4. Special handling for Vantage page, which immediately tries to open a report
    if (currentPage === Page.VANTAGE) {
        const vantageReport = reports.find(r => r.companyId === activeCompanyId && r.isVantageReport);
        if (vantageReport) {
            return <StoryboardPage 
                reportId={vantageReport.id} 
                onBack={() => {}} // Vantage page doesn't have a "back" button
                isVantagePage={true} 
            />;
        } else {
             return (
                <div className="p-8 text-center h-full flex flex-col items-center justify-center">
                    {!impersonatedUserId && (
                        <div className="mb-6 flex items-center space-x-2 bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm">
                            <label htmlFor="company-switcher-empty" className="text-sm font-medium text-slate-600 dark:text-slate-300">Client:</label>
                            <select
                                id="company-switcher-empty"
                                value={activeCompanyId || ''}
                                onChange={e => setActiveCompanyId(e.target.value)}
                                className="p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500]"
                            >
                                {companies.map(company => (
                                    <option key={company.id} value={company.id}>{company.name}</option>
                                ))}
                            </select>
                        </div>
                    )}
                    <div className="bg-white dark:bg-slate-800 p-8 rounded-lg shadow-lg">
                        <p className="font-semibold text-slate-700 dark:text-slate-200">
                        No Vantage storyboard has been set for this client.
                        </p>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                        A storyboard must be set as the Vantage to be displayed here.
                        </p>
                    </div>
                </div>
            );
        }
    }

    // 5. Standard page rendering
    switch (currentPage) {
      case Page.HOME:
        return <HomePage handleNav={handleNav} handleSelectReport={handleSelectReport} />;
      case Page.ASSESSMENTS:
        return <AssessmentsPage onSelectAssessment={handleSelectAssessment} />;
      case Page.REPORTS:
        return <ReportsPage onSelectReport={handleSelectReport} />;
      case Page.TASKS:
        return <TasksPage onSelectReport={handleSelectReport} />;
      case Page.DOCUMENTS:
        return <DocumentsPage />;
      case Page.COMPANIES:
        return <CompaniesPage setCurrentPage={handleNav} />;
      case Page.SETTINGS:
        return <SettingsPage />;
      case Page.AUDIT_LOG:
        return <AuditLogPage />;
      default:
        // Fallback to home, as Vantage is handled above
        return <HomePage handleNav={handleNav} handleSelectReport={handleSelectReport} />;
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-100 dark:bg-slate-900 font-sans">
      <ImpersonationBanner />
      <div className="no-print">
        <TopNavBar currentPage={currentPage} setCurrentPage={handleNav} onOpenUserSettings={() => setIsUserSettingsOpen(true)} permissions={permissions} />
      </div>
      <main className="flex-1 overflow-y-auto">
        {renderContent()}
      </main>
      <UserSettingsModal isOpen={isUserSettingsOpen} onClose={() => setIsUserSettingsOpen(false)} />
    </div>
  );
}

const App: React.FC = () => {
  return (
    <AuthProvider>
        <ThemeProvider>
        <UserPreferencesProvider>
            <AuditLogProvider>
                <CompanyProvider>
                <SettingsProvider>
                    <ReportProvider>
                    <LogProvider>
                        <AssessmentProvider>
                            <DocumentProvider>
                                <NotificationProvider>
                                    <AppContent />
                                </NotificationProvider>
                            </DocumentProvider>
                        </AssessmentProvider>
                    </LogProvider>
                    </ReportProvider>
                </SettingsProvider>
                </CompanyProvider>
            </AuditLogProvider>
        </UserPreferencesProvider>
        </ThemeProvider>
    </AuthProvider>
  );
};

export default App;
