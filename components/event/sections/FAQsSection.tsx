'use client';

import { useState } from 'react';
import { LandingSection, LandingPageConfig } from '@/lib/builder-types';
import { ChevronDown } from 'lucide-react';

export default function FAQsSection({ section, config }: { section: LandingSection; config: LandingPageConfig }) {
  const faqs = section.content.faqs || [];
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  
  return (
    <section className="py-20 px-6 bg-white" id="faqs">
      <div className="max-w-3xl mx-auto">
        <h2 className="text-4xl font-bold mb-12 text-center" style={{ fontFamily: `${config.theme.fontHeading}, sans-serif`, color: config.theme.primaryColor }}>
          {section.title}
        </h2>
        <div className="space-y-4">
          {faqs.map((faq: any, index: number) => (
            <div key={index} className="border-2 border-gray-200 rounded-lg overflow-hidden">
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
              >
                <span className="font-semibold text-gray-900">{faq.question}</span>
                <ChevronDown
                  size={20}
                  className={`text-gray-600 transition-transform ${
                    openIndex === index ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openIndex === index && (
                <div className="px-6 py-4 bg-gray-50 border-t-2 border-gray-200">
                  <p className="text-gray-700">{faq.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
