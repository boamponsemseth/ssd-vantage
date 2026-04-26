
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Page, Theme, PermissionMatrix, PermissionName } from '../types';
import { HomeIcon, ChartBarIcon, DocumentTextIcon, BuildingOfficeIcon, CogIcon, SunIcon, MoonIcon, VantageIcon, ClipboardDocumentListIcon, ClipboardDocumentCheckIcon, ArrowLeftEndOnRectangleIcon, FolderIcon } from './icons/IconComponents';
import { useTheme } from '../hooks/useTheme';
import { useCompany } from '../hooks/useCompany';
import { useSettings } from '../hooks/useSettings';
import { useAuth } from '../hooks/useAuth';
import { MyProfileModal } from './MyProfileModal';
import { NotificationCenter } from './NotificationCenter';

interface TopNavBarProps {
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
  onOpenUserSettings: () => void;
  permissions: PermissionMatrix;
}

interface NavItemConfig {
    page: Page;
    icon: React.FC<{ className?: string }>;
    permission: PermissionName | null;
}

const navItems: NavItemConfig[] = [
  { page: Page.HOME, icon: HomeIcon, permission: null },
  { page: Page.VANTAGE, icon: VantageIcon, permission: 'canAccessVantage' },
  { page: Page.ASSESSMENTS, icon: ChartBarIcon, permission: 'canAccessAssessments' },
  { page: Page.REPORTS, icon: DocumentTextIcon, permission: 'canAccessReports' },
  { page: Page.TASKS, icon: ClipboardDocumentCheckIcon, permission: 'canAccessTasks' },
  { page: Page.DOCUMENTS, icon: FolderIcon, permission: 'canAccessDocuments' },
  { page: Page.COMPANIES, icon: BuildingOfficeIcon, permission: 'canAccessCompanies' },
  { page: Page.SETTINGS, icon: CogIcon, permission: 'canAccessSettings' },
  { page: Page.AUDIT_LOG, icon: ClipboardDocumentListIcon, permission: 'canAccessAuditLog' },
];

const ThemeToggle: React.FC = () => {
    const { theme, toggleTheme } = useTheme();
    return (
        <button
            onClick={toggleTheme}
            className="p-2 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            aria-label="Toggle theme"
        >
            {theme === Theme.LIGHT ? <MoonIcon className="w-5 h-5" /> : <SunIcon className="w-5 h-5" />}
        </button>
    );
};

const NavItem: React.FC<{
  page: Page;
  Icon: React.FC<{ className?: string }>;
  isActive: boolean;
  onClick: () => void;
}> = ({ page, Icon, isActive, onClick }) => (
  <a
    href="#"
    onClick={(e) => {
      e.preventDefault();
      onClick();
    }}
    className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
      isActive
        ? 'bg-[--accent-100] text-[--accent-600] dark:bg-[--accent-900-50] dark:text-[--accent-400]'
        : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-50'
    }`}
    aria-current={isActive ? 'page' : undefined}
  >
    <Icon className="w-5 h-5 mr-2" />
    {page}
  </a>
);

export const TopNavBar: React.FC<TopNavBarProps> = ({ currentPage, setCurrentPage, onOpenUserSettings, permissions }) => {
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const { impersonatedUserId, companyUsers } = useCompany();
  const { roles } = useSettings();
  const { user, logout } = useAuth();

  const currentUserDisplay = useMemo(() => {
    if (impersonatedUserId) {
        const user = companyUsers.find(u => u.id === impersonatedUserId);
        if (user) {
            const role = roles.find(r => r.id === user.roleId);
            return {
                name: user.name,
                role: role?.name || 'Client User',
                avatar: `https://ui-avatars.com/api/?name=${user.name}&background=random`
            };
        }
    }
    
    return {
        name: user?.name || 'Guest',
        role: user?.role || 'Viewer',
        avatar: user?.name ? `https://ui-avatars.com/api/?name=${user.name}&background=random` : 'https://picsum.photos/seed/user/100/100'
    };
  }, [impersonatedUserId, companyUsers, roles, user]);


  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const visibleNavItems = navItems.filter(item => {
    if (item.permission) {
      return permissions[item.permission];
    }
    return true;
  });

  const handleLogout = () => {
      logout();
      setIsProfileMenuOpen(false);
  }

  return (
    <header className="bg-white dark:bg-slate-900 flex items-center justify-between p-3 border-b border-slate-200 dark:border-slate-800 shadow-sm sticky top-0 z-20">
      <MyProfileModal isOpen={isProfileModalOpen} onClose={() => setIsProfileModalOpen(false)} />
      <div className="flex items-center">
        <div className="flex items-center mr-6">
          <VantageIcon className="w-8 h-8 text-[--accent-600]" />
          <h1 className="ml-2 text-2xl font-bold text-slate-800 dark:text-slate-50">Vantage</h1>
        </div>
        <nav className="flex items-center space-x-2">
          {visibleNavItems.map(({ page, icon }) => (
            <NavItem
              key={page}
              page={page}
              Icon={icon}
              isActive={currentPage === page}
              onClick={() => setCurrentPage(page)}
            />
          ))}
        </nav>
      </div>
      
      <div className="flex items-center space-x-2">
        <NotificationCenter />
        <ThemeToggle />
        <div className="relative" ref={profileMenuRef}>
            <button onClick={() => setIsProfileMenuOpen(p => !p)} className="flex items-center p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                <img
                    src={currentUserDisplay.avatar}
                    alt="User avatar"
                    className="w-9 h-9 rounded-full"
                />
                <div className="ml-3 text-left hidden sm:block">
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-50">{currentUserDisplay.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{currentUserDisplay.role}</p>
                </div>
            </button>
            {isProfileMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-md shadow-lg z-20 border border-slate-200 dark:border-slate-700">
                    <ul className="p-1">
                        <li>
                            <button onClick={() => { setIsProfileModalOpen(true); setIsProfileMenuOpen(false); }} className="w-full text-left block px-3 py-1.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-md">
                                My Profile
                            </button>
                        </li>
                        <li>
                            <button onClick={() => { onOpenUserSettings(); setIsProfileMenuOpen(false); }} className="w-full text-left block px-3 py-1.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-md">
                                Appearance
                            </button>
                        </li>
                         <li className="my-1 border-t border-slate-100 dark:border-slate-700"></li>
                        <li>
                            <button onClick={handleLogout} className="w-full text-left flex items-center px-3 py-1.5 text-sm text-red-600 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-md">
                                <ArrowLeftEndOnRectangleIcon className="w-4 h-4 mr-2" />
                                Logout
                            </button>
                        </li>
                    </ul>
                </div>
            )}
        </div>
      </div>
    </header>
  );
};
