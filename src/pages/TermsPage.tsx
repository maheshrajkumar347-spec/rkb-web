import { gmailComposeUrl, SITE_CONFIG } from '../data/site';

export function TermsPage() {
  const updated = new Date().toLocaleDateString('en-GB', {
    year: 'numeric',
    month: 'long',
  });

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <h1 className="text-4xl font-bold text-ink">Terms of Use</h1>
        <p className="mt-3 text-sm font-medium text-slate-600">Last updated: {updated}</p>

        <div className="mt-8 space-y-6 text-base leading-relaxed text-slate-700">
          <p>
            Catalogue dimensions, materials and images on this website are indicative. Final
            specifications are confirmed in the written quotation issued for your requirement.
          </p>
          <p>
            Custom and made-to-order brushes are manufactured against the drawing, sample or
            specification approved by the buyer. Once production begins, such orders cannot be
            cancelled.
          </p>
          <p>
            Prices quoted are ex-factory unless stated otherwise. Taxes, freight and delivery
            timelines are confirmed in the quotation or order acknowledgement.
          </p>
          <p>
            Products are warranted against manufacturing defects under normal use. Worn brushes
            may be returned to us for a re-bristling quote where the construction allows it.
          </p>
          <p>
            For any clarification before ordering, contact{' '}
            <a
              href={gmailComposeUrl('Terms Clarification')}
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
