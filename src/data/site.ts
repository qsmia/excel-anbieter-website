// ============================================================================
// Company facts — single source of truth for the whole site.
// Edit text and prices here, rebuild, upload. Items marked EDITABLE are
// placeholders agreed with Excel Anbieter, to be refined after launch.
// ============================================================================

export const company = {
  name: 'Excel Anbieter (Pvt.) Ltd',
  short: 'Excel Anbieter',
  domain: 'www.excelanbieter.com',
  url: 'https://www.excelanbieter.com',
  // All enquiries (sales and support) go to this one address.
  email: 'sales@excelanbieter.com',
  phone: '+92 332 3923062',
  phoneHref: '+923323923062',
  whatsapp: '923323923062',
  // EDITABLE: full street address and Google Maps link when available.
  address: { line1: '', city: 'Karachi', country: 'Pakistan' },
  mapUrl: '',
  hours: 'Mon–Fri, 9:00 AM – 6:00 PM (PKT)',
  founded: 2014,
  // EDITABLE: update with the exact designation / Partner ID when confirmed.
  partnerLine: 'Microsoft Cloud Solution Provider (CSP) partner',
  tagline: 'Microsoft cloud, enterprise hardware and security — licensed, deployed and supported.',
  responseTime: 'within 24 hours',
  linkedin: '',
};

const years = new Date().getFullYear() - company.founded;

// Facts only — no invented client or project counts.
export const stats = [
  { value: String(company.founded), label: 'Serving businesses since' },
  { value: `${years}+`, label: 'Years of Microsoft expertise' },
  { value: '4', label: 'Global technology brands' },
  { value: '24 hrs', label: 'Response to every enquiry' },
];

// Real client feedback only — leave empty until approved quotes are supplied.
// Shape: { quote: '...', name: 'Full name', role: 'Title', company: 'Company' }
export const testimonials: { quote: string; name: string; role: string; company: string }[] = [];

export const whatsappLink = (text = 'Hello Excel Anbieter, I would like to discuss a requirement.') =>
  `https://wa.me/${company.whatsapp}?text=${encodeURIComponent(text)}`;

// ----------------------------------------------------------------------------
// Brands (Products menu)
// ----------------------------------------------------------------------------
export type ProductLine = { title: string; text: string; items?: string[] };
export type Brand = {
  slug: string;
  name: string;
  menuLabel: string;
  tagline: string;
  accent: string;
  icon: string;
  intro: string;
  heroTitle: string;
  lines: ProductLine[];
  services: string[];
  note?: string;
};

export const brands: Brand[] = [
  {
    slug: 'microsoft',
    name: 'Microsoft',
    menuLabel: 'Microsoft',
    tagline: 'Cloud licences, business apps & security',
    accent: '#4c8dff',
    icon: 'cloud',
    heroTitle: 'Microsoft licences and cloud, from a partner who also deploys them.',
    intro:
      'We supply Microsoft licences through the Cloud Solution Provider (CSP) programme and stay with you after the sale: setup, migration, security and renewals handled by one team.',
    lines: [
      {
        title: 'Microsoft 365 & Copilot',
        text: 'Business and Enterprise plans for email, Teams, Office apps and OneDrive, plus Microsoft 365 Copilot.',
        items: ['Microsoft 365 Business Basic, Standard & Premium', 'Office 365 & Microsoft 365 E3 / E5', 'Microsoft 365 Copilot', 'Exchange Online & Teams add-ons'],
      },
      {
        title: 'Azure',
        text: 'Pay-as-you-go and reserved Azure capacity, with cost governance built in.',
        items: ['Azure subscriptions under CSP', 'Reserved instances & savings plans', 'Azure Backup & Site Recovery', 'Azure Virtual Desktop'],
      },
      {
        title: 'Dynamics 365',
        text: 'ERP and CRM applications for finance, sales, service and operations.',
        items: ['Dynamics 365 Business Central', 'Dynamics 365 Sales', 'Dynamics 365 Customer Service', 'Power Platform licences'],
      },
      {
        title: 'Security & identity',
        text: 'Protection for users, devices and data across Microsoft 365 and Azure.',
        items: ['Microsoft Defender for Business & Endpoint', 'Microsoft Entra ID P1 / P2', 'Microsoft Intune', 'Microsoft Purview'],
      },
      {
        title: 'Windows & server licensing',
        text: 'Perpetual and subscription licensing for on-premises and hybrid estates.',
        items: ['Windows 11 Pro & Enterprise', 'Windows Server', 'SQL Server', 'Remote Desktop Services CALs'],
      },
    ],
    services: ['Licence advice and right-sizing', 'Tenant setup and migration', 'Security baseline configuration', 'Renewal tracking and seat changes', 'Local billing and support'],
  },
  {
    slug: 'dell-technologies',
    name: 'Dell Technologies',
    menuLabel: 'Dell Technologies (EMC)',
    tagline: 'Servers, storage, data protection & PCs',
    accent: '#3fa9f5',
    icon: 'server',
    heroTitle: 'Dell Technologies infrastructure, sized for your workload.',
    intro:
      'Dell EMC is now part of Dell Technologies. We help you choose, supply and deploy its servers, storage, data protection and business PCs, then support them alongside your Microsoft environment.',
    lines: [
      {
        title: 'PowerEdge servers',
        text: 'Rack, tower and modular servers for virtualisation, databases, file services and AI workloads.',
        items: ['Rack servers', 'Tower servers for branch offices', 'GPU-ready servers for AI', 'iDRAC remote management'],
      },
      {
        title: 'Storage',
        text: 'From entry-level arrays to all-flash and scale-out file storage.',
        items: ['PowerStore all-flash storage', 'PowerVault entry storage', 'PowerScale scale-out file storage', 'Storage sizing and migration'],
      },
      {
        title: 'Data protection',
        text: 'Backup, recovery and cyber-recovery for on-premises and cloud workloads.',
        items: ['PowerProtect appliances', 'Backup software and policies', 'Immutable and isolated copies', 'Recovery testing'],
      },
      {
        title: 'Hyperconverged & hybrid cloud',
        text: 'Integrated compute and storage that runs Microsoft Azure Local and other hybrid platforms.',
        items: ['Hyperconverged clusters', 'Hybrid connection to Azure', 'Lifecycle management'],
      },
      {
        title: 'Business PCs & monitors',
        text: 'Dell Pro and Dell Pro Max devices (formerly Latitude, OptiPlex and Precision) for every role.',
        items: ['Dell Pro laptops & desktops', 'Dell Pro Max workstations', 'Monitors and docking stations', 'Warranty and support upgrades'],
      },
    ],
    services: ['Workload sizing and solution design', 'Supply, rack and stack', 'Virtualisation and migration', 'Warranty and support coordination', 'Integration with Microsoft and Azure'],
  },
  {
    slug: 'hp',
    name: 'HP',
    menuLabel: 'HP',
    tagline: 'Business laptops, desktops & printing',
    accent: '#2cc7b0',
    icon: 'laptop',
    heroTitle: 'HP business devices and printing, deployed ready to work.',
    intro:
      'We supply HP laptops, desktops, workstations and printers for teams of every size, and deliver them configured, enrolled and ready for Microsoft 365.',
    lines: [
      {
        title: 'Business laptops',
        text: 'Secure, durable laptops for mobile and hybrid teams.',
        items: ['HP EliteBook series', 'HP ProBook series', 'Rugged and convertible options'],
      },
      {
        title: 'Business desktops',
        text: 'Tower, mini and all-in-one desktops for offices and front desks.',
        items: ['HP Elite desktops', 'HP Pro desktops', 'All-in-one and mini PCs'],
      },
      {
        title: 'Workstations',
        text: 'High-performance machines for design, engineering and data work.',
        items: ['HP Z desktop workstations', 'HP Z mobile workstations'],
      },
      {
        title: 'Printing',
        text: 'Printers and multifunction devices with managed supplies.',
        items: ['LaserJet printers', 'Multifunction printers', 'Managed print services'],
      },
      {
        title: 'Displays & accessories',
        text: 'Monitors, docks and peripherals that match your fleet.',
        items: ['Business monitors', 'Docking stations', 'Warranty extensions'],
      },
    ],
    services: ['Device standardisation and quotes', 'Windows Autopilot and Intune enrolment', 'Imaging, asset tagging and delivery', 'Warranty claims coordination'],
  },
  {
    slug: 'kaspersky',
    name: 'Kaspersky',
    menuLabel: 'Kaspersky',
    tagline: 'Endpoint & business security',
    accent: '#2bd18f',
    icon: 'shield-check',
    heroTitle: 'Kaspersky business security, licensed and managed for you.',
    intro:
      'We supply Kaspersky endpoint protection for offices and enterprises, set it up centrally and keep renewals on time so protection never lapses.',
    lines: [
      {
        title: 'Kaspersky Next',
        text: 'Tiered protection, detection and response for growing security needs.',
        items: ['Kaspersky Next EDR Foundations', 'Kaspersky Next EDR Optimum', 'Kaspersky Next XDR Expert'],
      },
      {
        title: 'Small office protection',
        text: 'Simple, set-and-forget security for small teams.',
        items: ['Kaspersky Small Office Security', 'PCs, Macs, mobiles and file servers'],
      },
      {
        title: 'Endpoint Security for Business',
        text: 'Renewals for existing customers, and migration to Kaspersky Next when you are ready.',
        items: ['Renewals and licence top-ups', 'Upgrade path to Kaspersky Next'],
      },
      {
        title: 'Central management',
        text: 'One console for policies, updates and reports across all devices.',
        items: ['Kaspersky Security Center setup', 'Policy and update configuration', 'Monthly protection reports'],
      },
    ],
    services: ['Licence sizing and renewals', 'Deployment to every endpoint', 'Policy hardening', 'Incident assistance'],
  },
];

// ----------------------------------------------------------------------------
// Solutions (services)
// ----------------------------------------------------------------------------
export type Solution = {
  slug: string;
  title: string;
  menuTitle: string;
  icon: string;
  short: string;
  heroTitle: string;
  intro: string;
  capabilities: { title: string; text: string; icon: string }[];
  outcomes: string[];
  price: string;
  priceNote?: string;
  timeline?: string;
  cta: string;
  brands: string[];
};

export const solutions: Solution[] = [
  {
    slug: 'microsoft-365',
    title: 'Microsoft 365 & Copilot',
    menuTitle: 'Microsoft 365 & Copilot',
    icon: 'mail',
    short: 'Email, Teams and files moved to Microsoft 365, secured and ready for Copilot.',
    heroTitle: 'A modern workplace on Microsoft 365, set up properly from day one.',
    intro:
      'We move your email, files and meetings to Microsoft 365 without disrupting the business, then make sure you get real value from the licences you pay for, including Microsoft 365 Copilot.',
    capabilities: [
      { title: 'Exchange Online migration', text: 'From on-premises Exchange, Google Workspace or other hosts, with mailboxes moved in planned windows.', icon: 'mail' },
      { title: 'Teams deployment', text: 'Chat, meetings and channels configured with naming and retention rules so Teams stays tidy.', icon: 'users' },
      { title: 'SharePoint & OneDrive', text: 'Document libraries, intranet sites and permissions built around how your teams work.', icon: 'folder-open' },
      { title: 'Copilot readiness', text: 'Data, permission and licence review before Copilot is switched on, then adoption support.', icon: 'sparkles' },
      { title: 'Security baseline', text: 'MFA, Conditional Access and Defender for Office 365 configured as standard.', icon: 'lock' },
      { title: 'Power Platform', text: 'Power Apps and Power Automate to replace paper forms and manual approvals.', icon: 'workflow' },
    ],
    outcomes: ['Better collaboration across offices and remote teams', 'Lower on-premises infrastructure costs', 'Stronger security and compliance', 'Licences that scale with your headcount', 'Backed by Microsoft’s 99.9% uptime SLA'],
    price: 'From $12.50',
    priceNote: 'per user / month',
    cta: 'Get a Microsoft 365 quote',
    brands: ['microsoft'],
  },
  {
    slug: 'azure',
    title: 'Azure cloud',
    menuTitle: 'Azure cloud',
    icon: 'cloud',
    short: 'Migration, infrastructure, DevOps, backup and cost control on Microsoft Azure.',
    heroTitle: 'Azure infrastructure that is designed, migrated and managed for you.',
    intro:
      'From the first workload to a full data-centre exit, we design your Azure environment, move applications safely and keep costs under control afterwards.',
    capabilities: [
      { title: 'Cloud migration', text: 'Lift-and-shift or modernise applications, with assessment, pilot and cut-over plans.', icon: 'cloud-upload' },
      { title: 'Landing zone & governance', text: 'Subscriptions, networking, policies and access designed before workloads arrive.', icon: 'layout-grid' },
      { title: 'Infrastructure as code', text: 'Repeatable deployments with Bicep or Terraform instead of manual clicks.', icon: 'code' },
      { title: 'DevOps & CI/CD', text: 'Pipelines that build, test and release your applications automatically.', icon: 'git-branch' },
      { title: 'Backup & disaster recovery', text: 'Azure Backup and Site Recovery so you can restore quickly after an outage.', icon: 'database-backup' },
      { title: 'Cost optimisation', text: 'Rightsizing, reservations and Azure Hybrid Benefit to cut your monthly bill.', icon: 'trending-down' },
    ],
    outcomes: ['Scalable, flexible infrastructure', 'Lower capital expenditure', 'Enterprise-grade security and compliance', 'Global availability and performance', 'Pay only for what you use'],
    price: 'Custom',
    priceNote: 'based on usage and requirements',
    cta: 'Book an Azure assessment',
    brands: ['microsoft', 'dell-technologies'],
  },
  {
    slug: 'dynamics-365',
    title: 'Dynamics 365',
    menuTitle: 'Dynamics 365 (ERP & CRM)',
    icon: 'briefcase',
    short: 'ERP and CRM that connect finance, sales, service and operations.',
    heroTitle: 'Run finance, sales and operations on one connected platform.',
    intro:
      'Dynamics 365 brings ERP and CRM together with Microsoft 365 and Power BI. We help you pick the right applications, configure them for your processes and train your teams.',
    capabilities: [
      { title: 'Business Central', text: 'Finance, inventory, purchasing and sales for small and mid-sized businesses.', icon: 'calculator' },
      { title: 'Sales (CRM)', text: 'Pipeline, quotes and customer history in one place, inside Outlook and Teams.', icon: 'handshake' },
      { title: 'Customer Service', text: 'Cases, SLAs and a knowledge base so every customer gets a consistent answer.', icon: 'headset' },
      { title: 'Reporting with Power BI', text: 'Live dashboards on top of your Dynamics data for management.', icon: 'chart-column' },
      { title: 'Data migration', text: 'Customers, items and opening balances moved from your old system.', icon: 'arrow-right-left' },
      { title: 'Training & adoption', text: 'Role-based training and post go-live support for your users.', icon: 'graduation-cap' },
    ],
    outcomes: ['One source of truth for customers and finances', 'Faster month-end close', 'Better sales forecasting', 'Industry-specific customisation'],
    price: 'Quoted',
    priceNote: 'per project and licence',
    cta: 'Discuss Dynamics 365',
    brands: ['microsoft'],
  },
  {
    slug: 'data-ai',
    title: 'Data & AI (Power BI)',
    menuTitle: 'Data & AI (Power BI)',
    icon: 'chart-column',
    short: 'Power BI dashboards, data platforms and AI that turn data into decisions.',
    heroTitle: 'Turn scattered data into dashboards your leadership actually uses.',
    intro:
      'We connect your systems, model the data properly and build Power BI reports that answer real business questions, then help your teams build their own.',
    capabilities: [
      { title: 'Power BI dashboards', text: 'Executive and operational reports designed around the decisions they support.', icon: 'chart-column' },
      { title: 'Data warehouse design', text: 'A central, governed store for data from ERP, CRM, spreadsheets and more.', icon: 'database' },
      { title: 'Data integration (ETL)', text: 'Automated pipelines that clean and load data on a schedule.', icon: 'workflow' },
      { title: 'Advanced analytics & AI', text: 'Forecasting, machine learning and Azure AI services for predictive insight.', icon: 'brain' },
      { title: 'Self-service BI', text: 'Training and governance so business users can build reports safely.', icon: 'users' },
      { title: 'Reporting automation', text: 'Scheduled refreshes and subscriptions replace manual spreadsheet work.', icon: 'clock' },
    ],
    outcomes: ['Data-driven decision making', 'Real-time business insight', 'Improved operational efficiency', 'A unified view of performance'],
    price: 'From $10',
    priceNote: 'per user / month',
    cta: 'Schedule a Power BI demo',
    brands: ['microsoft'],
  },
  {
    slug: 'security',
    title: 'Security & compliance',
    menuTitle: 'Security & compliance',
    icon: 'shield-check',
    short: 'Defender, Sentinel, Entra ID, Purview and Kaspersky — set up and monitored.',
    heroTitle: 'Security that protects every user, device and file.',
    intro:
      'We assess where you are exposed, close the gaps with Microsoft and Kaspersky security tools, and keep watching so threats are caught early.',
    capabilities: [
      { title: 'Microsoft Defender', text: 'Threat protection across endpoints, email, identities and cloud apps.', icon: 'shield' },
      { title: 'Microsoft Sentinel', text: 'Cloud-native SIEM and SOAR to detect and respond to attacks.', icon: 'radar' },
      { title: 'Microsoft Entra ID', text: 'Identity protection, MFA and Conditional Access for every sign-in.', icon: 'fingerprint' },
      { title: 'Microsoft Purview', text: 'Data classification, data loss prevention and compliance reporting.', icon: 'file-lock' },
      { title: 'Kaspersky endpoint security', text: 'Kaspersky Next protection deployed and managed from one console.', icon: 'shield-check' },
      { title: 'Security assessments', text: 'Vulnerability assessment and penetration testing with a clear fix plan.', icon: 'scan-search' },
    ],
    outcomes: ['Advanced threat detection and response', 'Support for GDPR, HIPAA and industry frameworks', 'Fewer security incidents', 'Centralised security management', 'Proactive threat hunting'],
    price: 'From $5',
    priceNote: 'per user / month',
    cta: 'Request a security assessment',
    brands: ['microsoft', 'kaspersky'],
  },
  {
    slug: 'custom-development',
    title: 'Power Platform & SharePoint',
    menuTitle: 'Power Platform & SharePoint',
    icon: 'workflow',
    short: 'Custom apps, automation, chatbots and SharePoint portals built on Microsoft.',
    heroTitle: 'Custom business apps, built on the Microsoft platform you already own.',
    intro:
      'Replace spreadsheets, paper forms and email approvals with apps and workflows that run on Power Platform and SharePoint, secured by your Microsoft 365 tenant.',
    capabilities: [
      { title: 'Power Apps', text: 'Custom business applications for web, tablet and mobile.', icon: 'app-window' },
      { title: 'Power Automate', text: 'Approval flows and integrations that remove repetitive work.', icon: 'workflow' },
      { title: 'Copilot Studio', text: 'Chatbots and agents for staff and customers (formerly Power Virtual Agents).', icon: 'bot' },
      { title: 'Power BI', text: 'Custom dashboards and embedded reports.', icon: 'chart-column' },
      { title: 'SharePoint portals', text: 'Intranets, document management systems and team sites.', icon: 'layout-panel-top' },
      { title: 'System integration', text: 'Connect Microsoft 365 with ERP, CRM and third-party systems.', icon: 'plug' },
    ],
    outcomes: ['Power Platform projects in 2–8 weeks', 'SharePoint solutions in 3–12 weeks', 'Built on licences you already have', 'Secured by Microsoft 365'],
    price: 'Project',
    priceNote: 'fixed quote after discovery',
    timeline: '2–12 weeks depending on scope',
    cta: 'Discuss your requirements',
    brands: ['microsoft'],
  },
  {
    slug: 'support',
    title: 'Managed support plans',
    menuTitle: 'Managed support plans',
    icon: 'headset',
    short: 'Ongoing support and health checks for your Microsoft environment.',
    heroTitle: 'Support plans that keep your Microsoft environment healthy.',
    intro:
      'Choose the level of cover that fits your business, from business-hours help to a dedicated manager and 24/7 monitoring.',
    capabilities: [
      { title: 'Help desk', text: 'Email and phone support from engineers who know your setup.', icon: 'headset' },
      { title: 'Health checks', text: 'Regular reviews of licences, security and service health.', icon: 'activity' },
      { title: 'Proactive monitoring', text: 'Alerts handled before they turn into outages.', icon: 'bell-ring' },
      { title: 'Performance tuning', text: 'Optimisation of mail flow, Teams, SharePoint and Azure resources.', icon: 'gauge' },
    ],
    outcomes: ['Predictable monthly cost', 'Faster resolution times', 'Fewer surprises at renewal'],
    price: 'From $99',
    priceNote: 'per month',
    cta: 'Choose a support plan',
    brands: ['microsoft'],
  },
];

// EDITABLE: placeholder support plan prices.
export const supportPlans = [
  {
    name: 'Basic',
    price: 99,
    blurb: 'For small teams that need a reliable helping hand.',
    features: ['Business hours support (9 AM – 6 PM)', 'Email and phone support', 'Basic troubleshooting', 'Monthly health checks'],
    featured: false,
  },
  {
    name: 'Premium',
    price: 199,
    blurb: 'For growing businesses that depend on Microsoft every day.',
    features: ['Extended hours support (7 AM – 10 PM)', 'Priority response times', 'Advanced troubleshooting', 'Weekly health checks', 'Performance optimisation'],
    featured: true,
  },
  {
    name: 'Enterprise',
    price: 399,
    blurb: 'For organisations that need round-the-clock cover.',
    features: ['24/7 support availability', 'Dedicated support manager', 'Proactive monitoring', 'Daily health checks', 'Strategic consulting'],
    featured: false,
  },
];

export const industries = [
  { name: 'Healthcare', icon: 'heart-pulse' },
  { name: 'Financial services', icon: 'landmark' },
  { name: 'Manufacturing', icon: 'factory' },
  { name: 'Education', icon: 'graduation-cap' },
  { name: 'Retail', icon: 'shopping-bag' },
  { name: 'Professional services', icon: 'briefcase' },
];

export const faqs = [
  {
    q: 'How quickly can you start a project?',
    a: 'We can usually begin within one to two weeks of contract signing, depending on scope and current capacity.',
  },
  {
    q: 'Do you provide ongoing support?',
    a: 'Yes. Our support plans cover monitoring, maintenance and technical support, up to 24/7 cover with a dedicated manager.',
  },
  {
    q: 'Can you supply hardware as well as Microsoft licences?',
    a: 'Yes. Alongside Microsoft cloud licences we supply Dell Technologies, HP and Kaspersky products, so one partner can quote, deliver and support the whole solution.',
  },
  {
    q: 'What industries do you serve?',
    a: 'Businesses of every kind, including healthcare, finance, manufacturing, education, retail and professional services.',
  },
  {
    q: 'Do you offer training for our team?',
    a: 'Yes. Every implementation includes training so your team can use and manage the solution with confidence.',
  },
  {
    q: 'Can you work with our existing systems?',
    a: 'Yes. We integrate Microsoft solutions with what you already run and modernise your infrastructure step by step.',
  },
];

// ----------------------------------------------------------------------------
// Navigation
// ----------------------------------------------------------------------------
export const nav = {
  solutionsPromo: {
    title: 'Managed support plans',
    text: 'Help desk, health checks and 24/7 cover for your Microsoft environment.',
    href: '/solutions/support/',
  },
  pricing: [
    { label: 'Microsoft price list', text: 'Current licence prices, refreshed from Partner Center.', href: '/pricing/', icon: 'receipt' },
    { label: 'Licensing & renewals', text: 'Monthly and annual terms, renewals and seat changes.', href: '/licensing-renewals/', icon: 'refresh-cw' },
    { label: 'Support plans', text: 'Basic, Premium and Enterprise cover from $99 a month.', href: '/solutions/support/', icon: 'life-buoy' },
  ],
  company: [
    { label: 'About us', text: 'Our story, team and values.', href: '/about/', icon: 'building-2' },
    { label: 'Partnerships', text: 'Microsoft, Dell Technologies, HP and Kaspersky.', href: '/partners/', icon: 'award' },
    { label: 'Company profile', text: 'View or download our profile as a PDF.', href: '/company-profile/', icon: 'file-text' },
    { label: 'Customer stories', text: 'How businesses work better with us.', href: '/customers/', icon: 'message-square-quote' },
    { label: 'Contact', text: 'Talk to sales or support.', href: '/contact/', icon: 'phone' },
  ],
};

// ----------------------------------------------------------------------------
// Partner status shown on the Partnerships page, brand pages and company profile.
// EDITABLE: add the official programme tier (e.g. "Gold", "Platinum") once confirmed
// with each vendor; while `tier` is empty only the label is shown.
// ----------------------------------------------------------------------------
export const partnerStatus: Record<string, { label: string; tier: string }> = {
  microsoft: { label: 'Microsoft Cloud Solution Provider (CSP) partner', tier: '' },
  'dell-technologies': { label: 'Dell Technologies partner', tier: '' },
  hp: { label: 'HP business partner', tier: '' },
  kaspersky: { label: 'Kaspersky business partner', tier: '' },
};
export const partnerBadge = (slug: string) => {
  const p = partnerStatus[slug];
  return p ? (p.tier ? `${p.label} · ${p.tier}` : p.label) : '';
};
