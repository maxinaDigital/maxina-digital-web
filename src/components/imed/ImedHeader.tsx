'use client';

import { useState } from 'react';
import { ChatIcon, CloseIcon, ImedMark, MenuIcon } from './icons';

const LINKS = [
  { href: '#servicios', label: 'Servicios' },
  { href: '#preparacion', label: 'Preparación' },
  { href: '#nosotros', label: 'Nosotros' },
  { href: '#equipo', label: 'Equipo médico' },
  { href: '#resultados', label: 'Resultados' },
  { href: '#contacto', label: 'Contacto' },
];

export function ImedHeader({ whatsappHref }: { whatsappHref: string }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <a href="#inicio" className="flex items-center gap-2.5" aria-label="Imed, ir al inicio">
          <ImedMark className="h-9 w-9" />
          <span className="leading-tight">
            <span className="block text-xl font-bold tracking-tight text-slate-900">Imed</span>
            <span className="block whitespace-nowrap text-[10px] font-medium uppercase tracking-wide text-teal-700 sm:text-[11px] sm:tracking-wider">
              Diagnóstico por imagen
            </span>
          </span>
        </a>

        <nav aria-label="Principal" className="hidden lg:block">
          <ul className="flex items-center gap-6 text-[15px] font-medium text-slate-700">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="rounded py-2 hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-teal-600">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
          >
            <ChatIcon className="h-5 w-5" />
            <span className="hidden sm:inline">WhatsApp</span>
            <span className="sm:hidden">Agendar</span>
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="imed-mobile-nav"
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100 lg:hidden"
          >
            {open ? <CloseIcon className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="imed-mobile-nav" aria-label="Principal móvil" className="border-t border-slate-200 bg-white lg:hidden">
          <ul className="mx-auto max-w-6xl px-4 py-2">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-3 text-base font-medium text-slate-800 hover:bg-teal-50"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
