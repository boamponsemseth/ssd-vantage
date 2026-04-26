
import React from 'react';
import { useCompany } from '../../hooks/useCompany';
import { useAuth } from '../../hooks/useAuth';

const Widget: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className = "" }) => (
    <div className={`bg-white dark:bg-slate-800 rounded-lg shadow-md p-6 ${className}`}>
        {children}
    </div>
);

export const WelcomeWidget: React.FC = () => {
    const { impersonatedUserId, companyUsers } = useCompany();
    const { user: authUser } = useAuth();

    if (impersonatedUserId) {
        const user = companyUsers.find(u => u.id === impersonatedUserId);
        const firstName = user?.name ? user.name.split(' ')[0] : 'Client';
        return (
            <Widget>
                <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">Welcome, {firstName}</h1>
                <p className="mt-1 text-slate-500 dark:text-slate-400">This is your company's home dashboard.</p>
            </Widget>
        );
    }
    
    // Service Provider view
    const firstName = authUser?.name ? authUser.name.split(' ')[0] : 'User';

    return (
        <div className="bg-gradient-to-r from-[--accent-600] to-[--accent-500] text-white rounded-lg shadow-lg p-8">
            <h1 className="text-3xl font-bold">Welcome back, {firstName}</h1>
            <p className="mt-1 opacity-80">Here's your high-level overview for today.</p>
        </div>
    );
};
