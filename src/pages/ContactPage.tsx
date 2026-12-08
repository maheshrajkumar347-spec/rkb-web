import type { ReactNode } from 'react';
import { Clock, Mail, MessageCircle, Phone } from 'lucide-react';
import { gmailComposeUrl, mailtoUrl, SITE_CONFIG, whatsappUrl } from '../data/site';
import { QuoteForm } from '../components/common/QuoteForm';

function ContactCard({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof Phone;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="flex gap-4 rounded-2xl border border-line bg-white p-5 shadow-sm transition hover:border-brand/50 hover:shadow-md">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <h3 className="text-sm font-semibold text-ink">{title}</h3>
        <div className="break-words text-sm text-slate-600">{children}</div>
      </div>
    </div>
  );
}

export function ContactPage() {
  return (
    <div className="bg-white">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">
            Contact
          </p>
          <h1 className="mt-3 text-4xl font-bold text-ink sm:text-5xl">
            Talk to our <span className="text-brand">brush engineers</span>
          </h1>
          <p className="mt-3 max-w-2xl text-slate-600">
            Share your drawing, sample or application. We will respond with a technical
            recommendation and quote.
          </p>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl items-start gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_1.15fr]">
        <div className="space-y-4">
          <ContactCard icon={Phone} title="Phone">
            <a
              href={SITE_CONFIG.phoneHref}
              className="font-medium text-ink transition hover:text-brand"
            >
              {SITE_CONFIG.phone}
            </a>
          </ContactCard>

          <ContactCard icon={Mail} title="Email">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <a
                href={gmailComposeUrl('Brush enquiry')}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-brand hover:underline"
              >
                {SITE_CONFIG.email}
              </a>
              <span className="text-xs text-slate-400">|</span>
              <a
                href={mailtoUrl('Brush enquiry')}
                className="text-xs font-semibold text-slate-700 hover:text-brand hover:underline"
              >
                Default mail app
              </a>
            </div>
            <p className="mt-1 text-xs font-medium text-slate-600">
              Clicking email opens Gmail compose with a ready-to-send message.
            </p>
          </ContactCard>

          <ContactCard icon={MessageCircle} title="WhatsApp">
            <a
              href={whatsappUrl('Hello RK Brush Works, I have an enquiry.')}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-brand hover:underline"
            >
              Chat on {SITE_CONFIG.phone}
            </a>
          </ContactCard>

          <ContactCard icon={Clock} title="Business hours">
            {SITE_CONFIG.hours.map(([day, time]) => (
              <div key={day}>
                {day}: {time}
              </div>
            ))}
          </ContactCard>

          <div className="rounded-2xl border border-brand-border bg-brand-soft p-5">
            <h3 className="text-sm font-semibold text-ink">Bulk, OEM or export enquiry?</h3>
            <p className="mt-1 text-sm text-slate-600">
              Send your drawing, sample or specification and we will quote factory-direct rates
              with lead times.
            </p>
          </div>
        </div>

        <QuoteForm />
      </div>
    </div>
  );
}
