import type { User } from '@/types';

/** Matches Laravel `User::isAdmin()` once `is_admin` is merged in `HandleInertiaRequests`. */
export function userIsAdmin(user: Pick<User, 'role' | 'is_admin'>): boolean {
    return user.is_admin === true || user.role === 'admin';
}
