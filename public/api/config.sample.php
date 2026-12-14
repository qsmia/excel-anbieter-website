<?php
/**
 * Copy this file to config.php on the server and fill in the values.
 * config.php is blocked from web access by .htaccess and is NOT in version control.
 * Paste secrets yourself (hPanel → File Manager → edit config.php).
 */
return [
    // Sites allowed to call the API from a browser.
    'allowed_origins' => [
        'https://www.excelanbieter.com',
        'https://excelanbieter.com',
    ],

    // Any long random string — used to anonymise visitor IPs in logs.
    'hash_salt' => 'CHANGE-ME-to-a-long-random-string',

    // One Microsoft Entra app registration ("Excel Anbieter Website") is used for both:
    //  - sending email (Microsoft Graph → Application permission Mail.Send)
    //  - reading the Microsoft price list (Microsoft Partner Center → Delegated user_impersonation)
    // Steps: docs/DEPLOY-HOSTINGER.md §5 and §7.
    'graph' => [
        'tenant_id' => '',        // Directory (tenant) ID
        'client_id' => '',        // Application (client) ID
        'client_secret' => '',    // Client secret VALUE
        'sender' => 'noreply@excelanbieter.com', // Mailbox the website sends from
    ],

    // Excel Anbieter portal: every form and chat enquiry is also saved there as a lead.
    // token = the same long random value as WEBSITE_LEADS_TOKEN in the portal's .env.
    // Leave empty to only email sales@ (as before).
    'portal' => [
        'leads_url' => 'https://portal.excelanbieter.com/api/website/leads',
        'token' => '',
    ],

    'mail' => [
        'to' => ['sales@excelanbieter.com'], // All form and chat leads go here
        'auto_reply' => true,                // English confirmation to the visitor
        'signature' => 'sales@excelanbieter.com · +92 332 3923062',
    ],

    // Microsoft price list from Partner Center (/pricing/ page).
    'partner_center' => [
        // Leave empty to reuse the 'graph' app registration above.
        'tenant_id' => '',
        'client_id' => '',
        'client_secret' => '',
        'market' => 'PK',                     // Price-sheet market (country code)
        'view' => 'updatedlicensebased',      // New commerce license-based price sheet
        'price_column' => 'ERP Price',        // Publish retail (ERP) prices only — never partner cost
        'segment' => 'Commercial',
        'refresh_hours' => 24,
        // Long random string; needed once to open /api/partner-center/connect.php?key=...
        'admin_key' => 'CHANGE-ME-to-a-long-random-string',
    ],

    // AI assistant. Without a key the assistant still answers from built-in FAQs.
    'ai' => [
        // Free option (default): Groq — create a free key at https://console.groq.com/keys
        'provider' => 'openai_compatible',
        'base_url' => 'https://api.groq.com/openai/v1',
        'api_key' => '',
        'model' => 'openai/gpt-oss-120b',
        'max_tokens' => 1024,

        // Alternative free option: Google Gemini (AI Studio key; free-tier prompts may be used by Google)
        // 'base_url' => 'https://generativelanguage.googleapis.com/v1beta/openai',
        // 'model' => '<gemini flash model name from AI Studio>',

        // Paid option: Claude (Anthropic)
        // 'provider' => 'anthropic',
        // 'model' => 'claude-opus-5-5',     // lower cost: 'claude-haiku-5-5'
        // 'effort' => 'low',
        // 'max_tokens' => 2048,

        'log_conversations' => true,    // Daily chat logs in api/storage/chats for quality review
    ],
];
