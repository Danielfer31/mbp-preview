const WHATSAPP_ORIGIN = 'https://wa.me';
const PHONE_PATH = /^\/\d{8,15}$/;

export function getSafeWhatsAppUrl(candidate) {
  try {
    const url = new URL(candidate);

    if (
      url.origin !== WHATSAPP_ORIGIN ||
      url.protocol !== 'https:' ||
      !PHONE_PATH.test(url.pathname) ||
      url.search !== '' ||
      url.hash !== ''
    ) {
      return null;
    }

    return url;
  } catch {
    return null;
  }
}
