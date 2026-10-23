<?php
/**
 * Built-in answers for the website assistant — no external service needed.
 * Used when no AI provider is configured, when the free tier's daily limit is
 * reached, or when the provider is down, so visitors always get a useful reply.
 * Keywords cover English and Roman Urdu.
 */
declare(strict_types=1);

function ea_faq_intents(): array
{
    return [
        [
            'keys' => ['renew', 'renewal', 'cancel', 'refund', 'auto-renew', 'autorenew', 'annual', 'monthly term', 'commitment', 'reduce', 'kam kar', 'wapas', 'nce'],
            'reply' => "Here’s how Microsoft subscriptions work:\n- **Annual term:** best value; add licences any time, reduce at renewal.\n- **Monthly term:** about 20% more, but you can change quantities each month.\n- **Cancellation:** within 7 days of purchase or renewal for a prorated refund; after that the term runs to its end.\n- Subscriptions auto-renew, and we remind you at least 30 days before annual renewals.\n\nFull details: [Licensing & renewals](/licensing-renewals/).",
            'lead' => false,
        ],
        [
            'keys' => ['price', 'pricing', 'cost', 'rate', 'qeemat', 'kitne', 'kitna', 'charges', 'price list', 'quote', 'quotation'],
            'reply' => "Our Microsoft licence prices are listed in USD on the [price list](/pricing/) (taxes such as GST and withholding are extra). For hardware, bundles or volume pricing, we’ll send you a written quote within 24 hours — share your requirement and contact details below.",
            'lead' => true,
        ],
        [
            'keys' => ['microsoft 365', 'm365', 'office 365', 'o365', 'outlook', 'exchange', 'teams', 'sharepoint', 'onedrive', 'email migration', 'business premium', 'business standard', 'business basic', 'e3', 'e5'],
            'reply' => "We supply Microsoft 365 licences (Business Basic, Standard, Premium, E3/E5) and handle setup, email migration, Teams, SharePoint and security. Services start from **$12.50 per user per month**. See [Microsoft 365 & Copilot](/solutions/microsoft-365/). How many users do you have?",
            'lead' => true,
        ],
        [
            'keys' => ['copilot', 'ai assistant', 'chatgpt'],
            'reply' => "We help businesses get ready for **Microsoft 365 Copilot** — licence checks, data and permission review, and adoption support. See [Microsoft 365 & Copilot](/solutions/microsoft-365/).",
            'lead' => true,
        ],
        [
            'keys' => ['azure', 'cloud migration', 'vm', 'virtual machine', 'server migration', 'backup', 'disaster recovery', 'dr '],
            'reply' => "We design, migrate and manage Azure environments — including backup, disaster recovery and cost optimisation. Pricing depends on usage, so we start with a free assessment. See [Azure cloud](/solutions/azure/).",
            'lead' => true,
        ],
        [
            'keys' => ['dynamics', 'erp', 'crm', 'business central', 'accounting'],
            'reply' => "We implement **Dynamics 365** — Business Central (ERP), Sales (CRM) and Customer Service — with data migration and training. See [Dynamics 365](/solutions/dynamics-365/).",
            'lead' => true,
        ],
        [
            'keys' => ['power bi', 'powerbi', 'dashboard', 'report', 'analytics', 'data'],
            'reply' => "We build Power BI dashboards, data warehouses and automated reporting. Services start from **$10 per user per month**. See [Data & AI](/solutions/data-ai/).",
            'lead' => true,
        ],
        [
            'keys' => ['dell', 'emc', 'poweredge', 'powerstore', 'powervault', 'powerscale', 'server', 'storage', 'latitude', 'optiplex', 'precision'],
            'reply' => "We supply and deploy **Dell Technologies** servers (PowerEdge), storage (PowerStore, PowerVault, PowerScale), data protection and Dell Pro business PCs. See [Dell Technologies](/products/dell-technologies/). Share your workload or quantities and we’ll prepare a quote.",
            'lead' => true,
        ],
        [
            'keys' => ['hp', 'elitebook', 'probook', 'laptop', 'desktop', 'printer', 'laserjet', 'workstation'],
            'reply' => "We supply **HP** EliteBook and ProBook laptops, Elite and Pro desktops, HP Z workstations and LaserJet printers — delivered ready for Microsoft 365. See [HP products](/products/hp/). How many devices do you need?",
            'lead' => true,
        ],
        [
            'keys' => ['kaspersky', 'antivirus', 'anti virus', 'endpoint', 'edr', 'xdr'],
            'reply' => "We supply and manage **Kaspersky** business security — Kaspersky Next (EDR Foundations, EDR Optimum, XDR Expert) and Small Office Security — including renewals. See [Kaspersky](/products/kaspersky/). How many devices should be protected?",
            'lead' => true,
        ],
        [
            'keys' => ['security', 'defender', 'sentinel', 'entra', 'mfa', 'hack', 'phishing', 'compliance', 'purview'],
            'reply' => "We secure users, devices and data with Microsoft Defender, Sentinel, Entra ID, Purview and Kaspersky, plus security assessments. Services start from **$5 per user per month**. See [Security & compliance](/solutions/security/).",
            'lead' => true,
        ],
        [
            'keys' => ['support plan', 'support', 'maintenance', 'help desk', 'helpdesk', 'amc'],
            'reply' => "Our managed support plans: **Basic $99/month** (business hours), **Premium $199/month** (extended hours, priority) and **Enterprise $399/month** (24/7, dedicated manager). See [Support plans](/solutions/support/).",
            'lead' => false,
        ],
        [
            'keys' => ['human', 'person', 'agent', 'call', 'contact', 'whatsapp', 'phone', 'number', 'baat', 'rabta', 'email'],
            'reply' => "You can reach our team on **WhatsApp or phone: +92 332 3923062**, or email **sales@excelanbieter.com**. Or leave your details here and we’ll contact you within 24 hours.",
            'lead' => true,
        ],
        [
            'keys' => ['address', 'office', 'location', 'where', 'kahan', 'karachi'],
            'reply' => "We’re based in **Karachi, Pakistan** and serve businesses across the country. Office hours are Monday–Friday, 9:00 AM – 6:00 PM. Visits are by appointment — message us on WhatsApp at +92 332 3923062.",
            'lead' => false,
        ],
        [
            'keys' => ['profile', 'company profile', 'brochure', 'about'],
            'reply' => "You can view or download our [company profile](/company-profile/) as a PDF. Excel Anbieter has been serving businesses since 2014.",
            'lead' => false,
        ],
        [
            'keys' => ['hello', 'hi', 'hey', 'salam', 'assalam', 'aoa', 'good morning', 'good evening'],
            'reply' => "Hello, and welcome to Excel Anbieter! I can help with Microsoft 365, Azure, Dynamics 365, Dell, HP and Kaspersky products, pricing and renewals. What are you looking for today?",
            'lead' => false,
        ],
    ];
}

/** @return array{0: string, 1: bool} [reply, askLead] */
function ea_faq_reply(string $question): array
{
    $q = mb_strtolower($question);
    $best = null;
    $bestScore = 0;
    foreach (ea_faq_intents() as $intent) {
        $score = 0;
        foreach ($intent['keys'] as $k) {
            // Whole-word match so "hi" doesn't match "this".
            if (preg_match('/(?<![a-z0-9])' . preg_quote(trim($k), '/') . '(?![a-z0-9])/u', $q)) {
                $score += mb_strlen($k) > 4 ? 2 : 1;
            }
        }
        if ($score > $bestScore) {
            $bestScore = $score;
            $best = $intent;
        }
    }
    if ($best === null) {
        return [
            "Thanks for your question. I’ll make sure the right person answers it — please share your name and email or phone below, or WhatsApp us at **+92 332 3923062**. We reply within 24 hours.",
            true,
        ];
    }
    return [$best['reply'], (bool) $best['lead']];
}
