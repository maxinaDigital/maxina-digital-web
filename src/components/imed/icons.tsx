import type { SVGProps } from 'react';
import type { ServiceIcon } from '@/app/demo/imed/content';

type IconProps = SVGProps<SVGSVGElement>;

const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

export function ChatIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M4 19.5 5.3 16A8 8 0 1 1 8 18.7L4 19.5Z" />
      <path d="M9 9.5c0 2.5 2 5 5 5.5l1.2-1.2-2-1-.8.6a4 4 0 0 1-2-2l.6-.8-1-2L9 9.5Z" />
    </svg>
  );
}

export function PhoneIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M5 4h3l1.5 4-2 1.3a10 10 0 0 0 5.2 5.2L14 12.5l4 1.5v3a2 2 0 0 1-2 2A13 13 0 0 1 3 6a2 2 0 0 1 2-2Z" />
    </svg>
  );
}

export function PinIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" />
      <circle cx="12" cy="10" r="2.3" />
    </svg>
  );
}

export function ClockIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </svg>
  );
}

export function MailIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

export function LockIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="5" y="10.5" width="14" height="9.5" rx="2" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    </svg>
  );
}

export function ImageIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="3.5" y="5" width="17" height="14" rx="2" />
      <circle cx="9" cy="10" r="1.6" />
      <path d="m4 17 5-4.5 4 3.5 3-2.5 4 3.5" />
    </svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

export function ChevronIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function MenuIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

/** Marca provisional de Imed (sustituir por el logo oficial). */
export function ImedMark(props: IconProps) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden {...props}>
      <rect width="32" height="32" rx="9" fill="#0f766e" />
      <circle cx="16" cy="16" r="8.5" fill="none" stroke="#fff" strokeWidth="2" />
      <circle cx="16" cy="16" r="3.2" fill="#5eead4" />
      <path d="M16 4.5v4M16 23.5v4M4.5 16h4M23.5 16h4" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

const serviceIcons: Record<ServiceIcon, React.ReactNode> = {
  xray: (
    <>
      <rect x="4" y="3.5" width="16" height="17" rx="2" />
      <path d="M12 6.5v11M9 8.5h6M8.5 11h7M9 13.5h6M10 16h4" />
    </>
  ),
  ultrasound: (
    <>
      <path d="M9 4h6l-1 6h-4L9 4Z" />
      <path d="M8 14a5.5 5.5 0 0 0 8 0M6 17a9 9 0 0 0 12 0" />
    </>
  ),
  mammo: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5a4.5 4.5 0 1 1-4.5 4.5" />
      <circle cx="12" cy="12" r="1.3" />
    </>
  ),
  ct: (
    <>
      <circle cx="12" cy="11" r="7.5" />
      <circle cx="12" cy="11" r="3" />
      <path d="M3 20.5h18" />
    </>
  ),
  mri: (
    <>
      <path d="M6 20V10a6 6 0 0 1 12 0v10" />
      <path d="M10 20v-9a2 2 0 0 1 4 0v9" />
      <path d="M4 20h16" />
    </>
  ),
  dexa: (
    <>
      <path d="M7.5 5.5a2 2 0 1 0-2 2l11 11a2 2 0 1 0 2-2l-11-11Z" />
      <path d="M16.5 5.5a2 2 0 1 1 2 2" />
      <path d="M7.5 18.5a2 2 0 1 1-2-2" />
    </>
  ),
  report: (
    <>
      <path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10A.5.5 0 0 1 7 20V3.5Z" />
      <path d="M14 3.5v4h4M9.5 12h5M9.5 15h5M9.5 18h3" />
    </>
  ),
};

export function ServiceGlyph({ name, ...props }: IconProps & { name: ServiceIcon }) {
  return (
    <svg {...base} {...props}>
      {serviceIcons[name]}
    </svg>
  );
}
