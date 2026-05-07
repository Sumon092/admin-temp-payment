<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Default user preferences (merged with JSON on users.preferences)
    |--------------------------------------------------------------------------
    */
    'defaults' => [
        'locale' => 'en',
        'week_starts_on' => 'monday',
        'date_format' => 'mdy',
        'email_digest' => true,
        'security_alerts' => true,
        'billing_updates' => true,
        'product_updates' => true,
        'marketing' => false,
    ],

    /*
    |--------------------------------------------------------------------------
    | Display language / locale (values stored in preferences JSON)
    |--------------------------------------------------------------------------
    */
    'locales' => [
        ['value' => 'en', 'label' => 'English (US)'],
        ['value' => 'en_GB', 'label' => 'English (UK)'],
        ['value' => 'de', 'label' => 'Deutsch'],
        ['value' => 'fr', 'label' => 'Français'],
        ['value' => 'es', 'label' => 'Español'],
        ['value' => 'ja', 'label' => '日本語'],
    ],
];
