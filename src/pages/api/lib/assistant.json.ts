// What the website's chat assistant knows (api/chat.php reads this file on the server;
// api/lib/.htaccess keeps it off the web). Edited in the portal: Website → Pages →
// Chat assistant knowledge. Company details always come from Company settings.
import type { APIRoute } from 'astro';
import { company, pages, addressLine } from '../../../data/site';

type Answer = { keys: string; reply: string; lead: boolean };

export const GET: APIRoute = () => {
  const a = pages.assistant ?? {};
  const details = [
    '## Company details',
    `- ${company.name}, ${addressLine}.`,
    company.email && `- Email (sales and support): ${company.email}`,
    company.phone && `- Phone: ${company.phone}`,
    company.whatsapp && `- WhatsApp (fastest for quick questions): https://wa.me/${company.whatsapp}`,
    company.hours && `- Office hours: ${company.hours}.`,
    company.responseTime && `- Every enquiry is answered ${company.responseTime}.`,
    company.url && `- Website: ${company.url}`,
  ].filter(Boolean).join('\n');

  const body = {
    company: company.name,
    email: company.email,
    phone: company.phone,
    whatsapp: company.whatsapp,
    knowledge: `${details}\n\n${a.knowledge?.text ?? ''}`.trim(),
    answers: ((a.answers?.items ?? []) as Answer[]).map((item) => ({
      keys: String(item.keys).split(',').map((k) => k.trim().toLowerCase()).filter(Boolean),
      reply: item.reply,
      lead: Boolean(item.lead),
    })),
    fallback: a.answers?.fallback ?? '',
  };

  return new Response(JSON.stringify(body, null, 2), { headers: { 'Content-Type': 'application/json' } });
};
