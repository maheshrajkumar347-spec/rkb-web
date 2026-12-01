export const SITE_CONFIG = {
  name: 'RK Brush Works',
  legalName: 'R. K. Brush Works',
  tagline: 'Manufacturers of Industrial & Customized Brushes',
  email: 'rkbrush247@gmail.com',
  phone: '+91 96531 86706',
  phoneHref: 'tel:+919653186706',
  whatsappNumber: '919653186706',
  hours: [
    ['Monday – Saturday', '9:00 AM – 7:00 PM'],
    ['Sunday', 'Closed'],
  ] as const,
};

export function whatsappUrl(message: string): string {
  return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function gmailComposeUrl(subject = 'Brush enquiry', body = ''): string {
  const params = new URLSearchParams({
    view: 'cm',
    fs: '1',
    to: SITE_CONFIG.email,
    su: subject,
    body,
  });
  return `https://mail.google.com/mail/?${params.toString()}`;
}

export function mailtoUrl(subject = 'Brush enquiry', body = ''): string {
  const params = new URLSearchParams({ subject, body });
  return `mailto:${SITE_CONFIG.email}?${params.toString()}`;
}
