import type { Metadata, Viewport } from 'next';
import { ImedHeader } from '@/components/imed/ImedHeader';
import { Ph, PhImage } from '@/components/imed/Ph';
import {
  CheckIcon,
  ChatIcon,
  ChevronIcon,
  ClockIcon,
  ImedMark,
  MailIcon,
  PhoneIcon,
  PinIcon,
  ServiceGlyph,
} from '@/components/imed/icons';
import {
  ABOUT,
  CONTACT,
  LEGAL,
  PREPARATION,
  PREPARATION_GENERAL,
  RESULTS_TODAY,
  SERVICES,
  SOCIAL,
  TEAM,
  whatsappUrl,
} from './content';

// Demo privado: Imed aún no cuenta con permiso de publicidad de COFEPRIS.
// No enlazar desde el sitio público ni agregar al sitemap.
export const metadata: Metadata = {
  title: 'Imed · Diagnóstico por imagen',
  description:
    'Centro de diagnóstico por imagen: rayos X, ultrasonido, mastografía, tomografía, resonancia magnética y densitometría ósea.',
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#0f766e',
};

const WA = whatsappUrl();

function SectionHeading({
  eyebrow,
  title,
  intro,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
}) {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center">
      <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-teal-700">{eyebrow}</p>
      <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">{title}</h2>
      {intro && <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">{intro}</p>}
    </div>
  );
}

const btnPrimary =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-teal-700 px-6 text-base font-semibold text-white shadow-sm hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600';
const btnSecondary =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-6 text-base font-semibold text-slate-800 hover:border-teal-600 hover:text-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600';

export default function ImedDemoPage() {
  return (
    <div className="flex-1 bg-white font-sans text-slate-800 selection:bg-teal-100 selection:text-teal-900">
      <a
        href="#servicios"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-teal-800 focus:shadow"
      >
        Saltar al contenido
      </a>

      <ImedHeader whatsappHref={WA} />

      <main>
        {/* ── Portada ───────────────────────────────────────── */}
        <section
          id="inicio"
          className="relative overflow-hidden bg-gradient-to-b from-teal-50/80 via-white to-white"
        >
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-12 sm:px-6 md:grid-cols-2 md:pb-24 md:pt-20">
            <div>
              <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-sm font-medium text-teal-800 ring-1 ring-teal-200">
                <span className="h-2 w-2 rounded-full bg-teal-500" aria-hidden />
                Atención con cita previa
              </p>
              <h1 className="text-4xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl">
                Imed <span className="text-teal-700">·</span> Diagnóstico por imagen
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
                Estudios de imagen con equipo digital e interpretación por médico radiólogo, en un
                entorno cómodo y con atención personalizada.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href={WA} target="_blank" rel="noopener noreferrer" className={btnPrimary}>
                  <ChatIcon className="h-5 w-5" />
                  Agendar estudio
                </a>
                <a href="#servicios" className={btnSecondary}>
                  Ver servicios
                </a>
              </div>
              <ul className="mt-8 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                <li className="flex items-center gap-2">
                  <CheckIcon className="h-4 w-4 shrink-0 text-teal-700" /> Reporte por médico radiólogo
                </li>
                <li className="flex items-center gap-2">
                  <CheckIcon className="h-4 w-4 shrink-0 text-teal-700" /> Indicaciones antes de su estudio
                </li>
              </ul>
            </div>
            <PhImage label="[Foto principal: instalaciones o equipo]" className="aspect-[4/3] w-full" />
          </div>
        </section>

        {/* ── Servicios ─────────────────────────────────────── */}
        <section id="servicios" className="scroll-mt-16 py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHeading
              eyebrow="Servicios"
              title="Estudios que realizamos"
              intro="Todos los estudios se realizan con orden médica y se entregan con reporte de un médico radiólogo."
            />
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {SERVICES.map((s) => (
                <li
                  key={s.name}
                  className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-teal-300 hover:shadow-md"
                >
                  <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                    <ServiceGlyph name={s.icon} className="h-7 w-7" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900">{s.name}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-slate-600">
                    <Ph>{s.desc}</Ph>
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Preparación ───────────────────────────────────── */}
        <section id="preparacion" className="scroll-mt-16 bg-slate-50 py-16 sm:py-24">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <SectionHeading
              eyebrow="Antes de su cita"
              title="Preparación para estudios"
              intro="Indicaciones generales. Al agendar le confirmaremos la preparación específica para su estudio."
            />
            <p className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              <strong>[Pendiente de validación médica]</strong> Los textos de esta sección son
              genéricos y deben ser revisados por la Dra. antes de publicarse.
            </p>

            <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="mb-3 font-semibold text-slate-900">Para todos los estudios</h3>
              <ul className="space-y-2 text-[15px] text-slate-700">
                {PREPARATION_GENERAL.map((t) => (
                  <li key={t} className="flex gap-2">
                    <CheckIcon className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" />
                    <span>
                      <Ph>{t}</Ph>
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              {PREPARATION.map((p) => (
                <details
                  key={p.study}
                  className="group rounded-2xl border border-slate-200 bg-white open:border-teal-300"
                >
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 text-base font-semibold text-slate-900 [&::-webkit-details-marker]:hidden">
                    {p.study}
                    <ChevronIcon className="h-5 w-5 shrink-0 text-teal-700 transition group-open:rotate-180" />
                  </summary>
                  <ul className="space-y-2 px-6 pb-5 text-[15px] leading-relaxed text-slate-700">
                    {p.items.map((t) => (
                      <li key={t} className="flex gap-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-600" aria-hidden />
                        <span>
                          <Ph>{t}</Ph>
                        </span>
                      </li>
                    ))}
                  </ul>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ── Nosotros ──────────────────────────────────────── */}
        <section id="nosotros" className="scroll-mt-16 py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid gap-10 md:grid-cols-2 md:items-center">
              <div>
                <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-teal-700">Nosotros</p>
                <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                  Un centro de imagen cercano al paciente
                </h2>
                {ABOUT.paragraphs.map((t) => (
                  <p key={t} className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
                    <Ph>{t}</Ph>
                  </p>
                ))}
                <dl className="mt-8 grid grid-cols-3 gap-3">
                  {ABOUT.highlights.map((h) => (
                    <div key={h.label} className="rounded-xl bg-teal-50 p-3 text-center">
                      <dt className="text-xs font-medium uppercase tracking-wide text-teal-800">{h.label}</dt>
                      <dd className="mt-1 text-sm font-semibold text-slate-900">
                        <Ph>{h.value}</Ph>
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {ABOUT.gallery.map((g) => (
                  <PhImage key={g} label={g} className="aspect-square text-xs sm:text-sm" />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── Equipo médico ─────────────────────────────────── */}
        <section id="equipo" className="scroll-mt-16 bg-slate-50 py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHeading
              eyebrow="Equipo médico"
              title="Médicos especialistas"
              intro="Los reportes de cada estudio son elaborados por médicos con especialidad en radiología e imagen."
            />
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {TEAM.map((m, i) => (
                <li key={i} className="rounded-2xl border border-slate-200 bg-white p-6 text-center">
                  <PhImage label="[Foto]" className="mx-auto mb-4 h-28 w-28 rounded-full" />
                  <h3 className="text-lg font-semibold text-slate-900">
                    <Ph>{m.name}</Ph>
                  </h3>
                  <p className="mt-1 text-[15px] text-teal-800">
                    <Ph>{m.role}</Ph>
                  </p>
                  <dl className="mt-4 space-y-1 text-sm text-slate-600">
                    <div>
                      <dt className="inline">Cédula profesional: </dt>
                      <dd className="inline">
                        <Ph>{m.license}</Ph>
                      </dd>
                    </div>
                    <div>
                      <dt className="inline">Cédula de especialidad: </dt>
                      <dd className="inline">
                        <Ph>{m.specialtyLicense}</Ph>
                      </dd>
                    </div>
                  </dl>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Resultados ────────────────────────────────────── */}
        <section id="resultados" className="scroll-mt-16 py-16 sm:py-24">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <SectionHeading
              eyebrow="Entrega de resultados"
              title="Consulta tus resultados"
              intro="Al finalizar su estudio le indicaremos cuándo y cómo recibir su reporte."
            />
            <ul className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 text-[15px] text-slate-700 sm:p-8">
              {RESULTS_TODAY.map((t) => (
                <li key={t} className="flex gap-2">
                  <CheckIcon className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" />
                  <span>
                    <Ph>{t}</Ph>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Ubicación y contacto ──────────────────────────── */}
        <section id="contacto" className="scroll-mt-16 bg-slate-50 py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHeading eyebrow="Contacto" title="Ubicación y horarios" />
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
                <div className="flex gap-3">
                  <PinIcon className="mt-0.5 h-6 w-6 shrink-0 text-teal-700" />
                  <div>
                    <h3 className="font-semibold text-slate-900">Dirección</h3>
                    <p className="font-medium text-teal-800">{CONTACT.locationNote}</p>
                    <p className="text-slate-600">
                      <Ph>{CONTACT.address}</Ph>
                    </p>
                    <a
                      href={CONTACT.mapLinkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-block text-sm font-semibold text-teal-800 underline underline-offset-2"
                    >
                      Cómo llegar
                    </a>
                  </div>
                </div>
                <div className="flex gap-3">
                  <ClockIcon className="mt-0.5 h-6 w-6 shrink-0 text-teal-700" />
                  <div className="flex-1">
                    <h3 className="font-semibold text-slate-900">Horarios</h3>
                    <dl className="mt-1 space-y-1 text-slate-600">
                      {CONTACT.hours.map((h) => (
                        <div key={h.days} className="flex justify-between gap-4">
                          <dt>{h.days}</dt>
                          <dd>
                            <Ph>{h.time}</Ph>
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
                <div className="flex gap-3">
                  <PhoneIcon className="mt-0.5 h-6 w-6 shrink-0 text-teal-700" />
                  <div>
                    <h3 className="font-semibold text-slate-900">Teléfono</h3>
                    {CONTACT.phoneHref ? (
                      <a
                        href={CONTACT.phoneHref}
                        className="inline-block py-1 text-lg font-semibold text-teal-800 underline underline-offset-2"
                      >
                        {CONTACT.phone}
                      </a>
                    ) : (
                      <p className="text-slate-600">
                        <Ph>{CONTACT.phone}</Ph>
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex gap-3">
                  <MailIcon className="mt-0.5 h-6 w-6 shrink-0 text-teal-700" />
                  <div>
                    <h3 className="font-semibold text-slate-900">Correo</h3>
                    <p className="text-slate-600">
                      <Ph>{CONTACT.email}</Ph>
                    </p>
                  </div>
                </div>
                <a href={WA} target="_blank" rel="noopener noreferrer" className={`${btnPrimary} w-full`}>
                  <ChatIcon className="h-5 w-5" />
                  Escríbenos por WhatsApp
                </a>
              </div>
              <div className="min-h-80 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                <iframe
                  src={CONTACT.mapEmbedUrl}
                  title="Mapa: Imed, dentro del Hospital San Marcos, Aguascalientes"
                  className="h-full min-h-80 w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ── Pie de página ───────────────────────────────────── */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 pb-28 text-sm text-slate-600 sm:px-6 md:grid-cols-3 md:pb-12">
          <div>
            <div className="flex items-center gap-2.5">
              <ImedMark className="h-8 w-8" />
              <span className="text-lg font-bold text-slate-900">Imed</span>
            </div>
            <p className="mt-3">Diagnóstico por imagen.</p>
            {SOCIAL.length > 0 && (
              <ul className="mt-4 flex gap-4">
                {SOCIAL.map((s) => (
                  <li key={s.name}>
                    <a href={s.href} className="font-medium text-teal-800 hover:underline">
                      {s.name}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="space-y-1">
            <p className="font-semibold text-slate-900">Información sanitaria</p>
            <p>
              Responsable sanitario: <Ph>{LEGAL.sanitaryResponsible}</Ph>
            </p>
            <p>
              Cédula profesional: <Ph>{LEGAL.sanitaryResponsibleId}</Ph>
            </p>
            <p>
              Licencia sanitaria: <Ph>{LEGAL.sanitaryLicense}</Ph>
            </p>
            <p>
              Permiso de publicidad: <Ph>{LEGAL.advertisingPermit}</Ph>
            </p>
          </div>
          <div className="space-y-2">
            <p className="font-semibold text-slate-900">Legal</p>
            <a href={LEGAL.privacyUrl} className="block font-medium text-teal-800 hover:underline">
              Aviso de privacidad
            </a>
            <p>© {new Date().getFullYear()} Imed. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>

      {/* ── WhatsApp flotante ───────────────────────────────── */}
      <a
        href={WA}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Agendar por WhatsApp"
        className="fixed bottom-5 right-5 z-50 inline-flex h-14 w-14 items-center justify-center rounded-full bg-green-700 text-white shadow-lg shadow-green-900/20 hover:bg-green-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
      >
        <ChatIcon className="h-7 w-7" />
      </a>
    </div>
  );
}
