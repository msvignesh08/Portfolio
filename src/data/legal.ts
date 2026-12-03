export type LegalTabId = 'privacy' | 'terms' | 'cookies' | 'licenses';

export interface LegalSection {
  heading: string;
  body: string[];
}

export const LEGAL_LAST_UPDATED = 'December 3, 2026';

export const PRIVACY_POLICY_SECTIONS: LegalSection[] = [
  {
    heading: '1. Notice under the DPDP Act, 2023 (India)',
    body: [
      'This notice is issued in accordance with Section 5 of the Digital Personal Data Protection Act, 2023 ("DPDP Act") of India and the rules framed thereunder. For the purposes of the DPDP Act, M S Vignesh (Moodabidri, Karnataka, India) acts as the Data Fiduciary, and visitors or prospective clients interacting with this website are Data Principals.',
    ],
  },
  {
    heading: '2. Personal Data Collected & Specified Purpose',
    body: [
      'Voluntary Inquiry Data: When you submit the Contact / Project Inquiry form, we process your name, email address, selected project category, and project brief strictly for the specified purpose of evaluating and responding to your freelance, UI/UX, mobile, or backend engineering inquiry.',
      'We adhere strictly to data minimisation: no sensitive personal financial data, Aadhaar/government identifiers, or behavioural advertising profiles are collected on this portfolio.',
    ],
  },
  {
    heading: '3. Consent & Lawful Processing (Section 6)',
    body: [
      'Your personal data is processed only upon your free, specific, informed, unconditional, and unambiguous consent given via clear affirmative action when submitting an inquiry or selecting browser storage preferences.',
      'You may withdraw consent at any time with ease equal to giving it—either via "Consent Settings" in the footer for browser storage or by writing to msvignesh5193@gmail.com to withdraw inquiry processing consent.',
    ],
  },
  {
    heading: '4. Third-Party Processors & Technical Transfers',
    body: [
      'To display live repository metadata, your browser makes read-only requests to the GitHub REST API (api.github.com). Typography (Inter and JetBrains Mono) is loaded from Google Fonts. Inquiry submissions are routed over HTTPS/TLS via FormSubmit.',
      'Before transmission, inquiry payloads are sealed with a client-side Web Crypto AES-256-GCM integrity digest as a reasonable security safeguard under Section 8(5) of the DPDP Act.',
    ],
  },
  {
    heading: '5. Retention & Erasure (Section 8(7))',
    body: [
      'Personal inquiry data is retained only for as long as required to fulfil the stated communication purpose or comply with applicable Indian law, and is erased upon withdrawal of consent or completion of purpose.',
    ],
  },
  {
    heading: '6. Rights of the Data Principal (Sections 11–14)',
    body: [
      'Right to Access (Section 11): Request a summary of personal data processed and processing activities.',
      'Right to Correction & Erasure (Section 12): Request correction, completion, updating, or erasure of your personal data.',
      'Right of Grievance Redressal (Section 13): Contact our Grievance Officer at msvignesh5193@gmail.com. If a grievance remains unresolved, you have the right to lodge a complaint with the Data Protection Board of India.',
      'Right to Nominate (Section 14): Nominate another individual to exercise your rights in the event of death or incapacity.',
    ],
  },
];

export const TERMS_OF_USE_SECTIONS: LegalSection[] = [
  {
    heading: '1. Acceptance & Governing Law (India)',
    body: [
      'By accessing or browsing this portfolio website, you agree to these Terms of Use. These terms are governed by and construed in accordance with the laws of India—including the Digital Personal Data Protection Act, 2023 and the Information Technology Act, 2000—with courts in Karnataka, India having jurisdiction.',
    ],
  },
  {
    heading: '2. Intellectual Property & Content Protection',
    body: [
      'All visual compositions, custom interactive dot-matrix shaders, Liquid Glass styling, photographic portraits, copywriting, and original brand elements are the intellectual property of M S Vignesh unless attributed under open-source licenses.',
      'Automated scraping, unauthorized reproduction, redistribution, or commercial mirroring of portfolio assets and likenesses is prohibited without prior written consent.',
    ],
  },
  {
    heading: '3. Freelance Services & Project Demos',
    body: [
      'Live demos and case studies shown here showcase engineering, UI/UX, mobile, and backend capabilities. Any commercial freelance engagement, scope, timeline, deliverables, and payment terms are governed exclusively by a separate written client agreement.',
    ],
  },
  {
    heading: '4. Disclaimer & Limitation of Liability',
    body: [
      'This website is provided on an "as is" and "as available" basis. External links (such as GitHub repositories and deployed demos) are governed by their respective platforms, and M S Vignesh is not liable for indirect or consequential damages arising from site usage.',
    ],
  },
];

export const COOKIE_POLICY_SECTIONS: LegalSection[] = [
  {
    heading: '1. Browser Storage & DPDP Transparency',
    body: [
      'In line with the data-minimisation and clear-notice principles of the DPDP Act, 2023 (India), this portfolio uses zero third-party advertising cookies or cross-site trackers. Local browser storage (localStorage) is used strictly according to your consent selection.',
    ],
  },
  {
    heading: '2. Categories of Local Storage',
    body: [
      'Essential Storage (Always Active): Records your DPDP consent decision and enforces HTTPS/TLS transport checks required for secure site operation.',
      'Experience State (Consent-Based): Saves optional UI preferences such as selected project filter categories locally on your device.',
      'Diagnostics (Consent-Based): Reserved strictly for non-identifying performance measurements only when explicitly opted in by you.',
    ],
  },
  {
    heading: '3. How to Modify or Withdraw Consent',
    body: [
      'Under Section 6(4) of the DPDP Act, you may withdraw or modify your browser storage consent at any time using "Consent Settings" in the footer, or by clearing browser site storage.',
    ],
  },
];
