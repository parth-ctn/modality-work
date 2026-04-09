import { useCallback } from 'react'
import { useSelector } from 'react-redux';
import { selectPermissions } from '../store/selectors/selectPermission';

export function usePermissions() {
    const userPermissions = useSelector(selectPermissions)

    const hasPermission = useCallback((permission: string) => {
        return userPermissions?.includes(permission) || false;
    }, [userPermissions])

    const canAccess = useCallback((resource: string) => {
        const permission = `${resource}`
        return hasPermission(permission);
    }, [hasPermission])

    return {
        hasPermission,
        canAccess
    }
}
