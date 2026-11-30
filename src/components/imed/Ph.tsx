import { Fragment } from 'react';

/**
 * Renderiza texto resaltando cada fragmento entre [corchetes] como
 * placeholder, para que no se confunda con información real.
 */
export function Ph({ children }: { children: string }) {
  const parts = children.split(/(\[[^\]]+\])/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith('[') && part.endsWith(']') ? (
          <mark
            key={i}
            className="rounded bg-amber-100 px-1 text-amber-900 [box-decoration-break:clone]"
            title="Dato pendiente de reemplazar"
          >
            {part}
          </mark>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

/** Bloque de imagen provisional, accesible y claramente marcado. */
export function PhImage({
  label,
  className = '',
}: {
  label: string;
  className?: string;
}) {
  return (
    <div
      role="img"
      aria-label={`Imagen provisional: ${label.replace(/[[\]]/g, '')}`}
      className={`flex items-center justify-center rounded-2xl border-2 border-dashed border-teal-300 bg-gradient-to-br from-teal-50 to-sky-50 p-4 text-center text-sm font-medium text-teal-800 ${className}`}
    >
      {label}
    </div>
  );
}
