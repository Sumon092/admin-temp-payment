/**
 * Current UTC offset label for an IANA zone (DST-aware for `date`).
 * Example: `UTC+1`, `UTC-05:00`, `UTC+05:30`.
 */
export function formatUtcOffsetLabel(
    timeZone: string,
    date: Date = new Date(),
): string {
    /** IANA `UTC` often formats as plain "GMT"/"UTC" — show explicit offset so it never duplicates the zone id in UI. */
    if (timeZone === 'UTC') {
        return 'UTC+00:00';
    }
    try {
        const raw =
            new Intl.DateTimeFormat('en-US', {
                timeZone,
                timeZoneName: 'longOffset',
            })
                .formatToParts(date)
                .find((part) => part.type === 'timeZoneName')?.value ?? '';
        if (!raw) return '';
        const normalized = raw
            .replace(/^GMT/i, 'UTC')
            .replace(/\u2212/g, '-');
        /** Lone "UTC" with no offset (some engines) — treat as +00:00. */
        if (/^utc$/i.test(normalized.trim())) {
            return 'UTC+00:00';
        }
        return normalized;
    } catch {
        return '';
    }
}

/** Offset line for compact triggers: omit when it would repeat the zone name (e.g. two lines both "UTC"). */
export function timezoneOffsetSubtitle(
    timeZone: string,
    date: Date = new Date(),
): string | null {
    const label = formatUtcOffsetLabel(timeZone, date);
    if (!label) return null;
    const id = timeZone.trim();
    if (label.trim().toLowerCase() === id.toLowerCase()) {
        return null;
    }
    return label;
}

/** Minutes east of UTC for sorting (uses same offset string as display). */
export function utcOffsetMinutesEast(
    timeZone: string,
    date: Date = new Date(),
): number {
    const label = formatUtcOffsetLabel(timeZone, date);
    const m = label.match(/UTC([+-])(\d{1,2})(?::(\d{2}))?/);
    if (!m) return 0;
    const sign = m[1] === '-' ? -1 : 1;
    const hours = Number(m[2]);
    const mins = Number(m[3] ?? 0);
    return sign * (hours * 60 + mins);
}
