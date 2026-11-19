import type { InfractionData } from "@/types";
import { INFRACTION_SHORT_NAMES } from "@/data/infractionShortNames";
import { SITE_NAME } from "@/lib/site";

/** Separador que añade la plantilla del layout entre el título y la marca. */
export const TITLE_BRAND_SEPARATOR = " | ";

/** Longitud máxima del título completo (con marca) que se muestra en Google. */
export const SEO_TITLE_MAX_LENGTH = 65;

/** Longitud objetivo del título completo; se prefiere el candidato que la respeta. */
export const SEO_TITLE_TARGET_LENGTH = 60;

const SEO_TITLE_BRAND_LENGTH = (TITLE_BRAND_SEPARATOR + SITE_NAME).length;

/** Longitud máxima del título sin la marca que añade la plantilla. */
export const SEO_TITLE_BODY_MAX_LENGTH = SEO_TITLE_MAX_LENGTH - SEO_TITLE_BRAND_LENGTH;

/** Rango de longitud admitido para las meta descripciones. */
export const SEO_DESCRIPTION_MIN_LENGTH = 120;
export const SEO_DESCRIPTION_MAX_LENGTH = 160;

/**
 * Devuelve el primer candidato que cabe en el objetivo (60 con marca); si ninguno, el primero que
 * cabe en el máximo (65); si ninguno, el más corto (el último).
 */
function seoTitleFirstThatFits(candidates: string[]): string {
  const targetBody = SEO_TITLE_TARGET_LENGTH - SEO_TITLE_BRAND_LENGTH;
  const withinTarget = candidates.find((candidate) => candidate.length <= targetBody);
  const withinMax = candidates.find((candidate) => candidate.length <= SEO_TITLE_BODY_MAX_LENGTH);
  return withinTarget ?? withinMax ?? candidates[candidates.length - 1];
}

function seoTitlePointsText(points: number): string {
  return `${points} ${points === 1 ? "punto" : "puntos"}`;
}

/** Nombre corto de la infracción; si falta en los datos, el título completo en minúscula inicial. */
function seoTitleInfractionName(infraction: InfractionData): string {
  const shortName = INFRACTION_SHORT_NAMES[infraction.slug];
  if (shortName) return shortName;
  return infraction.titulo.charAt(0).toLowerCase() + infraction.titulo.slice(1);
}

/** Título (sin marca) de la ficha de infracción: "Multa por <nombre corto>: <importe> € y <puntos> puntos". */
export function infractionSeoTitle(infraction: InfractionData): string {
  const name = seoTitleInfractionName(infraction);
  const amount = `${infraction.importe} €`;
  const consequence =
    infraction.puntos > 0 ? `${amount} y ${seoTitlePointsText(infraction.puntos)}` : `${amount}, sin puntos`;
  return seoTitleFirstThatFits([`Multa por ${name}: ${consequence}`, `Multa por ${name}: ${amount}`]);
}

/** Título (sin marca) de la página de una carretera: "Radares DGT en la A-436 (Sevilla): ubicación y PK". */
export function roadRadarsSeoTitle(roadName: string, provinceName: string): string {
  const base = `Radares DGT en la ${roadName} (${provinceName})`;
  const withoutDgt = `Radares en la ${roadName} (${provinceName})`;
  return seoTitleFirstThatFits([`${base}: ubicación y PK`, base, withoutDgt]);
}

/** Descripción de la ficha de infracción. */
export function infractionSeoDescription(infraction: InfractionData): string {
  const points = infraction.puntos > 0 ? `${seoTitlePointsText(infraction.puntos)} del carnet` : "sin pérdida de puntos";
  return `Multa de ${infraction.importe} € (${infraction.prontoPago} € con pronto pago) y ${points}. Plazos de alegaciones, cómo recurrir y normativa aplicable: ${infraction.articulo}.`;
}

/** Complemento "de los N radares fijos y de tramo" con plural condicional ("del radar fijo o de tramo" si es 1). */
function seoTitleRadarsCountText(totalRadars: number): string {
  return totalRadars === 1 ? "del radar fijo o de tramo" : `de los ${totalRadars} radares fijos y de tramo`;
}

/** Descripción de la página de una carretera. */
export function roadRadarsSeoDescription(roadName: string, provinceName: string, totalRadars: number): string {
  return `Consulta la ubicación ${seoTitleRadarsCountText(totalRadars)} de la DGT en la ${roadName} (${provinceName}): sentido, punto kilométrico (PK) y coordenadas.`;
}

/** Descripción de la página de una provincia. */
export function provinceRadarsSeoDescription(provinceName: string, totalRadars: number): string {
  return `Consulta la ubicación ${seoTitleRadarsCountText(totalRadars)} de la DGT en la provincia de ${provinceName}. Puntos kilométricos y carreteras.`;
}
