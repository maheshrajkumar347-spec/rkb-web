import { gmailComposeUrl, SITE_CONFIG } from '../data/site';

export function PrivacyPage() {
  const updated = new Date().toLocaleDateString('en-GB', {
    year: 'numeric',
    month: 'long',
  });

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <h1 className="text-4xl font-bold text-ink">Privacy Policy</h1>
        <p className="mt-3 text-sm font-medium text-slate-600">Last updated: {updated}</p>

        <div className="mt-8 space-y-6 text-base leading-relaxed text-slate-700">
          <p>
            RK Brush Works collects only the details you choose to send us through the enquiry,
            quote and contact forms on this website — your name, company, email, phone number,
            industry, quantity and requirements.
          </p>
          <p>
            We use these details solely to respond to your enquiry, prepare a quotation and follow
            up on the order or samples you asked about. We do not sell or rent your information to
            third parties.
          </p>
          <p>
            Enquiries are stored in our business systems and are available only to the RK Brush
            Works team handling your requirement. If you would like your enquiry details removed,
            write to{' '}
            <a
              href={gmailComposeUrl('Privacy / Data Removal Request')}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-brand hover:underline"
            >
              {SITE_CONFIG.email}
            </a>{' '}
            and we will delete them.
          </p>
          <p>
            This website does not run advertising trackers. Standard technical logs may be kept
            by our hosting provider for security and performance.
          </p>
          <p>
            Questions about this policy can be sent to{' '}
            <a
              href={gmailComposeUrl('Privacy Policy Question')}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-brand hover:underline"
            >
              {SITE_CONFIG.email}
            </a>{' '}
            or{' '}
            <a href={SITE_CONFIG.phoneHref} className="font-medium text-ink hover:text-brand">
              {SITE_CONFIG.phone}
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
