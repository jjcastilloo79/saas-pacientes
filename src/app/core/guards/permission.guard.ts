import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthState } from '../../state/auth.state';
import { Permission, UserRole } from '../models/auth.model';

// TODO: remove bypass — restore permission checks when auth is re-enabled
export const permissionGuard = (_permissions: Permission[]): CanActivateFn => () => true;

export const roleGuard = (roles: UserRole[]): CanActivateFn => {
  return () => {
    const authState = inject(AuthState);
    const router    = inject(Router);

    if (!authState.isAuthenticated()) {
      return router.createUrlTree(['/auth/login']);
    }

    if (authState.hasAnyRole(roles)) {
      return true;
    }

    return router.createUrlTree(['/403']);
  };
};
