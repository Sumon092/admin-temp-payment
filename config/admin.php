<?php

/**
 * Admin access for the dashboard template.
 *
 * `ADMIN_EMAILS`: comma-separated addresses that always receive admin UI and routes
 * (in addition to users with `users.role = admin`). Default includes the seeded admin.
 */
$raw = env('ADMIN_EMAILS');

return [
    'emails' => array_values(array_filter(array_map(
        static fn (string $e): string => strtolower(trim($e)),
        explode(',', is_string($raw) && trim($raw) !== '' ? $raw : 'admin@admin.com')
    ))),
];
