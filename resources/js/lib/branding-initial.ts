/** First letter for branding placeholder when no logo image is set. */
export function brandingInitialLetter(appName: string): string {
    const t = appName.trim();
    if (!t) {
        return '?';
    }
    return t.charAt(0).toLocaleUpperCase();
}
