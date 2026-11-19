import React from 'react';
import { getNetworkLinks, getNetworkSections } from '@/lib/network';
import { BASE_PATH } from '@/lib/site';

const NETWORK_LINKS_HEADING = 'En Ododex también';
const NETWORK_FOOTER_LABEL = 'Otras webs de Ododex';
const NETWORK_FOOTER_ROW_CLASS = 'flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs text-muted mt-2';
const NETWORK_FOOTER_LINK_CLASS = 'text-muted hover:text-accent transition-colors';

/** Clave de red de las páginas de radares de una provincia: `/es/multas/radares/{provincia}`. */
export function provinceNetworkKey(provinceSlug: string): string {
  return `${BASE_PATH}/radares/${provinceSlug}`;
}

/** Bloque « En Ododex también » con los enlaces a otras webs de la red para la página `pageKey`. No pinta nada si no hay red o no hay enlaces. */
export function NetworkLinks({ pageKey }: { pageKey: string }) {
  const links = getNetworkLinks(pageKey);
  if (!links || links.length === 0) return null;
  return (
    <section className="space-y-4" aria-labelledby="network-links">
      <h2 id="network-links" className="text-xl font-extrabold">
        {NETWORK_LINKS_HEADING}
      </h2>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {links.map((link) => (
          <a key={link.href} href={link.href} className="link-card">
            <span className="link-card-name">{link.texto}</span>
          </a>
        ))}
      </div>
    </section>
  );
}

/** Fila del pie « Otras webs de Ododex » con las demás secciones de la red. No pinta nada si no hay red. */
export function NetworkFooterLinks() {
  const sections = getNetworkSections(BASE_PATH);
  if (!sections || sections.length === 0) return null;
  return (
    <nav aria-label={NETWORK_FOOTER_LABEL} className={NETWORK_FOOTER_ROW_CLASS}>
      <span>{NETWORK_FOOTER_LABEL}:</span>
      {sections.map((section) => (
        <a key={section.ruta} href={section.ruta} className={NETWORK_FOOTER_LINK_CLASS}>
          {section.nombre}
        </a>
      ))}
    </nav>
  );
}
