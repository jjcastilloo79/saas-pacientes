import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthState } from '../../state/auth.state';

// TODO: remove bypass — restore Supabase auth when users are seeded
export const authGuard: CanActivateFn = () => true;
export const publicGuard: CanActivateFn = () => true;
