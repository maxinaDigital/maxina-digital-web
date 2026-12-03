import type { Metadata } from 'next';
import Portal from './Portal';

// Private demo meant to be embedded in Infor OS / Mingle (Web Page widget or app menu).
// Mock data lives in data.ts. Not linked from the public site.
export const metadata: Metadata = {
  title: 'PAS Integrations · SUN / EPM',
  description: 'Status of the source files feeding the SUN and EPM integrations.',
  robots: { index: false, follow: false },
};

export default function PASIntegrationsPage() {
  return (
    <div lang="en" className="flex flex-1 flex-col">
      <Portal />
    </div>
  );
}
