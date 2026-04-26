
import { usePermissions } from './useSettings';
import { useAuth } from './useAuth';
import { useCompany } from './useCompany';
import { useStoryboard } from './useStoryboard';

export const useModulePermissions = () => {
    const { canEditReports } = usePermissions();
    const { user } = useAuth();
    const { impersonatedUserId } = useCompany();
    // We access useStoryboard safely assuming this hook is used within a Storyboard context
    const { mode, activeSnapshotId } = useStoryboard();

    // A user is acting as a Service Provider if they have the role AND are not impersonating a client
    const isServiceProvider = user?.role === 'Service Provider' && !impersonatedUserId;
    
    // Snapshots are immutable history records
    const isSnapshot = !!activeSnapshotId;

    // Data editing is allowed if:
    // 1. We are NOT viewing a snapshot
    // 2. The user has the base permission to edit reports (e.g. not a Viewer)
    // 3. AND (We are in Editor Mode OR The user is a Service Provider acting in Meeting Mode)
    const canEditModuleData = !isSnapshot && canEditReports && (mode === 'editor' || isServiceProvider);

    return { canEditModuleData, isServiceProvider, isSnapshot };
};
