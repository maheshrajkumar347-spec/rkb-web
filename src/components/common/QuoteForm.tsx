import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, LoaderCircle, Mail, MessageCircle, Send } from 'lucide-react';
import { INDUSTRIES } from '../../data/catalog';
import { gmailComposeUrl, SITE_CONFIG, whatsappUrl } from '../../data/site';
import { submitInquiry } from '../../services/inquiryService';
import { useShop } from '../../context/ShopContext';
import type { InquiryPayload, InquiryResult } from '../../types';

interface QuoteFormProps {
  product?: string;
  defaultMessage?: string;
  id?: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
}

const INPUT_CLASS =
  'w-full h-11 px-4 rounded-xl border border-slate-300 bg-white text-[15px] font-medium text-ink placeholder:font-normal placeholder:text-slate-500 outline-none focus:border-brand focus:ring-2 focus:ring-brand/15 transition';

export function QuoteForm({ product = '', defaultMessage = '', id }: QuoteFormProps) {
  const { showToast } = useShop();
  const [form, setForm] = useState<InquiryPayload>({
    name: '',
    company: '',
    email: '',
    phone: '',
    industry: '',
    quantity: '',
    product,
    message: defaultMessage,
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<InquiryResult | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    setForm((prev) => ({ ...prev, product }));
  }, [product]);

  useEffect(() => {
    if (defaultMessage) {
      setForm((prev) => ({ ...prev, message: defaultMessage }));
    }
  }, [defaultMessage]);

  function validate(): FormErrors {
    const next: FormErrors = {};
    if (!form.name.trim()) next.name = 'Please enter your name.';
    if (!form.email.trim()) {
      next.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (form.phone.trim() && !/^[+\d\s()-]{7,20}$/.test(form.phone.trim())) {
      next.phone = 'Please enter a valid phone or WhatsApp number.';
    }
    if (!form.message.trim()) {
      next.message = 'Please describe your brush size, material or requirement.';
    }
    return next;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitError(null);
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const result = await submitInquiry(form);
      setReceipt(result);
      showToast('Inquiry received. Our team will respond shortly.', 'success');
    } catch {
      setSubmitError('Could not submit right now. Please try WhatsApp or Gmail below.');
      showToast('Could not submit inquiry. Please try WhatsApp or Gmail.', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  if (receipt) {
    const summaryText = `Reference: ${receipt.referenceId}\nName: ${form.name}${form.company ? `\nCompany: ${form.company}` : ''}${form.product ? `\nProduct: ${form.product}` : ''}${form.quantity ? `\nQuantity: ${form.quantity}` : ''}\nDetails: ${form.message}`;

    return (
      <div
        id={id}
        className="scroll-mt-28 rounded-2xl border border-success/30 bg-success/5 p-8 text-center"
      >
        <CheckCircle2 className="mx-auto h-10 w-10 text-success" />
        <h3 className="mt-3 text-xl font-bold text-ink">Thank you — Inquiry Received</h3>
        <p className="mt-2 text-sm text-slate-600">
          Reference <span className="font-semibold text-ink">{receipt.referenceId}</span> has been
          logged. Our engineering &amp; sales team will review your specification and reach out
          with a quote.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a
            href={whatsappUrl(`Hello RK Brush Works,\n${summaryText}`)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand px-4 text-xs font-semibold text-white transition hover:bg-brand-hover"
          >
            <MessageCircle className="h-4 w-4" /> Send copy on WhatsApp
          </a>
          <a
            href={gmailComposeUrl(
              `Quote Request ${receipt.referenceId}${form.product ? ` - ${form.product}` : ''}`,
              summaryText,
            )}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-white px-4 text-xs font-semibold text-ink transition hover:border-brand hover:text-brand"
          >
            <Mail className="h-4 w-4 text-brand" /> Open in Gmail
          </a>
          <button
            type="button"
            onClick={() => {
              setReceipt(null);
              setForm({
                name: '',
                company: '',
                email: '',
                phone: '',
                industry: '',
                quantity: '',
                product,
                message: '',
              });
            }}
            className="inline-flex h-10 items-center rounded-xl px-4 text-xs font-semibold text-slate-600 hover:text-brand"
          >
            Submit another inquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      id={id}
      noValidate
      onSubmit={handleSubmit}
      className="scroll-mt-28 space-y-4 rounded-2xl border border-line bg-white p-6 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xl font-bold text-ink">
          {product ? `Request a quote: ${product}` : 'Send an inquiry'}
        </h3>
        <span className="text-xs font-medium text-slate-600">Response within 1 business day</span>
      </div>

      {submitError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {submitError}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <input
            name="name"
            required
            value={form.name}
            onChange={(e) => {
              setForm({ ...form, name: e.target.value });
              if (errors.name) setErrors({ ...errors, name: undefined });
            }}
            placeholder="Your name *"
            aria-label="Your name"
            aria-invalid={Boolean(errors.name)}
            className={INPUT_CLASS}
          />
          {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
        </div>

        <div>
          <input
            name="company"
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
            placeholder="Company"
            aria-label="Company"
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <input
            name="email"
            type="email"
            required
            value={form.email}
            onChange={(e) => {
              setForm({ ...form, email: e.target.value });
              if (errors.email) setErrors({ ...errors, email: undefined });
            }}
            placeholder="Email *"
            aria-label="Email"
            aria-invalid={Boolean(errors.email)}
            className={INPUT_CLASS}
          />
          {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
        </div>

        <div>
          <input
            name="phone"
            value={form.phone}
            onChange={(e) => {
              setForm({ ...form, phone: e.target.value });
              if (errors.phone) setErrors({ ...errors, phone: undefined });
            }}
            placeholder="Phone / WhatsApp"
            aria-label="Phone or WhatsApp"
            aria-invalid={Boolean(errors.phone)}
            className={INPUT_CLASS}
          />
          {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
        </div>

        <div>
          <select
            name="industry"
            aria-label="Industry"
            value={form.industry}
            onChange={(e) => setForm({ ...form, industry: e.target.value })}
            className={INPUT_CLASS}
          >
            <option value="">Select Industry</option>
            {INDUSTRIES.map((ind) => (
              <option key={ind.name} value={ind.name}>
                {ind.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <input
            name="quantity"
            value={form.quantity}
            onChange={(e) => setForm({ ...form, quantity: e.target.value })}
            placeholder="Required quantity"
            aria-label="Required quantity"
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div>
        <textarea
          name="message"
          rows={4}
          value={form.message}
          onChange={(e) => {
            setForm({ ...form, message: e.target.value });
            if (errors.message) setErrors({ ...errors, message: undefined });
          }}
          placeholder="Size, material, shaft bore details, trim length, quantity…"
          aria-label="Requirements"
          aria-invalid={Boolean(errors.message)}
          className={`${INPUT_CLASS} h-auto py-3`}
        />
        {errors.message && <p className="mt-1 text-xs text-red-600">{errors.message}</p>}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand px-7 text-sm font-semibold text-white shadow-sm shadow-brand/20 transition hover:bg-brand-hover disabled:opacity-60"
        >
          {submitting ? (
            <LoaderCircle className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          Send inquiry
        </button>

        <p className="text-sm font-medium text-slate-700">
          Direct WhatsApp:{' '}
          <a
            href={whatsappUrl('Hello RK Brush Works, I would like to request a quote.')}
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-brand hover:underline"
          >
            {SITE_CONFIG.phone}
          </a>
        </p>
      </div>
    </form>
  );
}
