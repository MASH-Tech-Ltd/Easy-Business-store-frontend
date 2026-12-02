import React from 'react';
import { FaWhatsapp, FaFacebookMessenger } from 'react-icons/fa';

export default function FloatingButtons() {
  return (
    <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 flex flex-col items-end gap-3 z-[9990]">
      <a
        href="#"
        className="w-12 h-12 sm:w-14 sm:h-14 bg-[#25D366] hover:bg-[#20bd5a] text-white rounded-full flex items-center justify-center shadow-[0_8px_24px_rgba(37,211,102,0.38)] transition-transform hover:scale-105"
        title="WhatsApp"
        aria-label="WhatsApp"
      >
        <FaWhatsapp className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
      </a>
      <a
        href="#"
        className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-tr from-[#006AFF] via-[#0084FF] to-[#00B2FF] text-white rounded-full flex items-center justify-center shadow-[0_8px_24px_rgba(0,132,255,0.38)] transition-transform hover:scale-105"
        title="Messenger"
        aria-label="Messenger"
      >
        <FaFacebookMessenger className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
      </a>
    </div>
  );
}
