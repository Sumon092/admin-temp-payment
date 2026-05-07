/**
 * Resolved `<img src>` for user avatars. Cache-busts app uploads under `/storage/` so the UI
 * updates after save; normalizes `storage/...` to `/storage/...`.
 */
export function avatarDisplaySrc(
    avatar: string | null | undefined,
    updatedAt?: string | null,
): string | null {
    if (avatar == null || avatar === '') {
        return null;
    }
    let src = avatar.trim();
    if (src.startsWith('storage/')) {
        src = `/${src}`;
    }
    if (src.startsWith('/storage/') && updatedAt) {
        const sep = src.includes('?') ? '&' : '?';
        return `${src}${sep}v=${encodeURIComponent(updatedAt)}`;
    }
    return src;
}
