import { MessageCircle } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useCatalog } from '../context/CatalogContext';

export function buildWhatsAppSafariUrl(params: {
  whatsappNumber?: string;
  packageName?: string;
  travelDate?: string;
  travellers?: string | number;
  enquiry?: string;
}): string {
  const num = (params.whatsappNumber || '256779026325').replace(/[^0-9]/g, '');
  const lines = [
    'Hello Trek Uganda Wildlife Safaris,',
    params.packageName ? `Safari Package: ${params.packageName}` : 'I would like to plan a Uganda safari.',
    params.travelDate ? `Preferred Travel Date: ${params.travelDate}` : '',
    params.travellers ? `Number of Travellers: ${params.travellers}` : '',
    params.enquiry ? `Enquiry: ${params.enquiry}` : '',
  ].filter(Boolean);

  return `https://wa.me/${num}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function WhatsAppFloatingButton() {
  const { settings } = useCatalog();
  const location = useLocation();

  if (location.pathname.startsWith('/admin')) {
    return null;
  }

  const href = buildWhatsAppSafariUrl({
    whatsappNumber: settings.whatsapp_number,
    enquiry: 'Please share available safari dates and bespoke guidance.',
  });

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Trek Uganda Wildlife Safaris on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#102D22] text-[#F5F2E9] border border-[#D6A84E]/60 shadow-lg hover:bg-[#183D2E] hover:border-[#D6A84E] transition-colors focus-visible:outline-2 focus-visible:outline-[#D6A84E]"
    >
      <MessageCircle className="w-5 h-5 text-[#D6A84E]" />
      <span className="hidden sm:inline text-xs font-semibold tracking-wide whitespace-nowrap">
        WhatsApp Us
      </span>
    </a>
  );
}
