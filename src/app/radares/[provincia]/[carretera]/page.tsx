import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getAllRadars,
  getRadarsByRoad,
  getRoadInfo,
  getProvinceBySlug,
} from "@/lib/radarsData";
import { absoluteUrl, SITE_NAME, DEFAULT_OG_IMAGE } from "@/lib/site";
import { roadRadarsSeoDescription, roadRadarsSeoTitle } from "@/lib/seoTitles";
import { RoadSpeedLimit, SPEED_FINE_TABLE } from "@/lib/speedFine";
import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DgtRadarsMap } from "@/components/DgtRadarsMap";
import { NetworkLinks, provinceNetworkKey } from "@/components/NetworkLinks";
import { Navigation, ChevronRight, Gauge, ArrowLeft } from "lucide-react";

interface PageProps {
  params: Promise<{ provincia: string; carretera: string }>;
}

export async function generateStaticParams() {
  const all = getAllRadars();
  const combinations = new Map<string, { provincia: string; carretera: string }>();

  for (const r of all) {
    const key = `${r.provinciaSlug}___${r.carreteraSlug}`;
    if (!combinations.has(key)) {
      combinations.set(key, {
        provincia: r.provinciaSlug,
        carretera: r.carreteraSlug,
      });
    }
  }

  return Array.from(combinations.values());
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { provincia: provSlug, carretera: roadSlug } = await params;
  const info = getRoadInfo(provSlug, roadSlug);

  if (!info) {
    return {
      title: "Carretera no encontrada",
      description: "No se encontraron cinemómetros en la vía indicada.",
    };
  }

  const canonicalUrl = absoluteUrl(`/radares/${provSlug}/${roadSlug}`);
  const seoTitle = roadRadarsSeoTitle(info.roadName, info.provinceName);
  return {
    title: seoTitle,
    description: roadRadarsSeoDescription(info.roadName, info.provinceName, info.totalRadars),
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${seoTitle} | ${SITE_NAME}`,
      description: `Ubicación de cinemómetros en ${info.roadName} (${info.provinceName}) y baremo de sanciones.`,
      url: canonicalUrl,
      images: [DEFAULT_OG_IMAGE],
    },
  };
}

export default async function RadaresCarreteraPage({ params }: PageProps) {
  const { provincia: provSlug, carretera: roadSlug } = await params;
  const province = getProvinceBySlug(provSlug);
  const radars = getRadarsByRoad(provSlug, roadSlug);

  if (!province || radars.length === 0) {
    notFound();
  }

  const roadName = radars[0].carretera;
  const fijos = radars.filter((r) => r.tipo === "Fijo").length;
  const tramos = radars.filter((r) => r.tipo === "Tramo").length;

  const speeds = radars
    .map((r) => r.velocidadEstimada)
    .filter((s): s is number => typeof s === "number" && s > 0);
  const uniqueSpeeds = Array.from(new Set(speeds)).sort((a, b) => a - b);
  const uniqueDirections = Array.from(new Set(radars.map((r) => r.sentido).filter(Boolean)));
  const numericPks = radars
    .map((r) => Number.parseFloat(String(r.pk).replace(",", ".")))
    .filter((n) => Number.isFinite(n));
  const pkRange =
    numericPks.length >= 2
      ? { min: Math.min(...numericPks), max: Math.max(...numericPks) }
      : null;
  const provinceSharePct = Math.round((radars.length / province.totalRadars) * 100);

  let primaryLimit: RoadSpeedLimit = 90;
  if (speeds.length > 0) {
    const freq = new Map<number, number>();
    for (const s of speeds) {
      freq.set(s, (freq.get(s) || 0) + 1);
    }
    let maxCount = 0;
    for (const [s, count] of freq.entries()) {
      if (count > maxCount && s in SPEED_FINE_TABLE) {
        maxCount = count;
        primaryLimit = s as RoadSpeedLimit;
      }
    }
  } else if (/^(A|AP|R)-\d|^(M|B|V|SE|CA|TO)-\d\d/i.test(roadName)) {
    primaryLimit = 120;
  }

  const brackets = SPEED_FINE_TABLE[primaryLimit];

  const breadcrumbs = [
    { name: "Inicio", url: "/" },
    { name: "Radares", url: "/radares" },
    { name: province.name, url: `/radares/${province.slug}` },
    { name: roadName, url: `/radares/${province.slug}/${roadSlug}` },
  ];

  return (
    <main className="main-wrapper space-y-8">
      <Breadcrumbs items={breadcrumbs} />

      <header className="card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="tag inline-flex items-center gap-2 whitespace-normal text-accent">
            <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
            Vía {roadName} &bull; {province.name}
          </div>
          <Link
            href={`/radares/${province.slug}`}
            className="inline-flex min-h-11 items-center gap-1 text-xs font-bold text-muted hover:text-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Ver todos los radares de {province.name}
          </Link>
        </div>

        <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">
          Radares DGT en {roadName} ({province.name})
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-muted sm:text-base">
          Ubicación de los {radars.length} cinemómetros situados a lo largo de la {roadName} a su paso por{" "}
          {province.name} ({provinceSharePct}% de los {province.totalRadars} radares de la provincia).
          {pkRange !== null && pkRange.max > pkRange.min
            ? ` El tramo vigilado abarca desde el PK ${pkRange.min.toFixed(1).replace(".", ",")} hasta el PK ${pkRange.max.toFixed(1).replace(".", ",")}.`
            : ""}
          {uniqueSpeeds.length > 0
            ? ` Límites registrados en estos puntos: ${uniqueSpeeds.map((s) => `${s} km/h`).join(", ")}.`
            : ""}
          {uniqueDirections.length > 0 ? ` Sentidos: ${uniqueDirections.join(" · ")}.` : ""}
        </p>

        <div className="grid grid-cols-2 gap-3 border-t border-line pt-4 sm:grid-cols-3">
          <div className="stat-tile">
            <span className="stat-label">Total en esta vía</span>
            <span className="stat-value">{radars.length}</span>
          </div>
          <div className="stat-tile">
            <span className="stat-label">Radares fijos</span>
            <span className="stat-value text-accent">{fijos}</span>
          </div>
          <div className="stat-tile">
            <span className="stat-label">Radares de tramo</span>
            <span className="stat-value text-accent">{tramos}</span>
          </div>
        </div>
      </header>

      <section className="space-y-3">
        <h2 className="text-xl font-extrabold">Mapa de radares en la {roadName}</h2>
        <DgtRadarsMap radars={radars} className="h-[400px] w-full rounded-2xl" />
      </section>

      <AdSlot />

      <section className="space-y-4">
        <h2 className="text-xl font-extrabold">Puntos kilométricos y cinemómetros en la {roadName}</h2>
        <div className="space-y-3">
          {radars.map((radar) => (
            <div key={radar.id} className="card card-compact flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-lg font-bold">PK {radar.pk}</span>
                  <span className={`tag ${radar.tipo === "Fijo" ? "tag-accent" : ""}`}>Radar de {radar.tipo}</span>
                  <span className="tag text-muted">{radar.singularity}</span>
                </div>
                <p className="text-xs text-muted">
                  Sentido: <strong className="text-fg">{radar.sentido}</strong> &bull; Coordenadas: {radar.lat.toFixed(5)}, {radar.lng.toFixed(5)}
                </p>
              </div>

              <Link href={`/radares/radar/${radar.id}`} className="btn btn-primary shrink-0">
                <span>Ficha del radar</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-extrabold">
            Baremo oficial de sanciones por velocidad en la {roadName} (tramo de {primaryLimit} km/h)
          </h2>
          <p className="mt-1 text-sm text-muted leading-relaxed">
            Las sanciones por exceso de velocidad detectadas por cinemómetro en la {roadName} a su paso por {province.name} se regulan
            por el baremo del Anexo IV de la Ley sobre Tráfico, Circulación de Vehículos a Motor y Seguridad Vial (RDL 6/2015).
            A continuación se detallan los importes oficiales, los puntos detraídos del carnet y el importe con el 50% de pronto pago:
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-line">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-line bg-surface font-semibold text-fg">
              <tr>
                <th className="px-3 py-2.5 sm:px-4 sm:py-3">Velocidad real medida</th>
                <th className="px-3 py-2.5 sm:px-4 sm:py-3">Multa oficial</th>
                <th className="px-3 py-2.5 sm:px-4 sm:py-3 text-[var(--positive)]">Pronto pago (50%)</th>
                <th className="px-3 py-2.5 sm:px-4 sm:py-3">Puntos</th>
                <th className="px-3 py-2.5 sm:px-4 sm:py-3">Calificación</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {brackets.map((b, idx) => (
                <tr key={idx} className="hover:bg-surface/50">
                  <td className="px-3 py-2.5 sm:px-4 sm:py-3 font-mono font-medium">
                    {b.max === 999 ? `Desde ${b.min} km/h` : `${b.min} - ${b.max} km/h`}
                  </td>
                  <td className="px-3 py-2.5 sm:px-4 sm:py-3 font-semibold">{b.importe} €</td>
                  <td className="px-3 py-2.5 sm:px-4 sm:py-3 font-semibold text-[var(--positive)]">
                    {Math.round(b.importe * 0.5)} €
                  </td>
                  <td className="px-3 py-2.5 sm:px-4 sm:py-3 font-semibold">
                    {b.puntos > 0 ? (
                      <span className="text-[var(--alert)] font-bold">-{b.puntos} puntos</span>
                    ) : (
                      <span className="text-muted">0 puntos</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 sm:px-4 sm:py-3">
                    <span className="tag text-xs">{b.gravedad}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-xl border border-line bg-surface/30 p-4 text-xs text-muted space-y-2">
          <p>
            <strong className="text-fg">Margen de error legal (Orden ICT/155/2020):</strong> Sobre la velocidad que registra el radar
            debe aplicarse obligatoriamente el margen metrológico antes de dictar la sanción: 3 km/h (o 3% si la velocidad es superior a 100 km/h)
            en radares fijos y de tramo; y 5 km/h (o 5%) en radares móviles instalados sobre vehículo o trípode.
          </p>
          <p>
            <strong className="text-fg">Delito contra la seguridad vial (Art. 379.1 Código Penal):</strong> Rebasar la velocidad máxima permitida en
            más de {primaryLimit <= 50 ? "60 km/h en vía urbana" : "80 km/h en vía interurbana"} está tipificado como delito penal y conlleva
            penas de prisión de 3 a 6 meses, multa económica o trabajos en beneficio de la comunidad, así como la retirada del permiso de conducir
            entre 1 y 4 años.
          </p>
        </div>
      </section>

      <div className="card flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-base font-bold">¿Te han multado por velocidad en la {roadName}?</h3>
          <p className="mt-1 max-w-xl text-xs text-muted">
            Calcula al instante la sanción exacta aplicando el margen legal del 3% o 5% (Orden ICT/155/2020),
            los puntos que pierdes y el importe con el 50% de descuento por pronto pago.
          </p>
        </div>
        <Link href={`/?limite=${primaryLimit}#calculadora`} className="btn btn-primary shrink-0">
          <Gauge className="h-4 w-4" aria-hidden="true" />
          <span>Calcular multa en la {roadName}</span>
        </Link>
      </div>

      <NetworkLinks pageKey={provinceNetworkKey(province.slug)} />

      <AdSlot />
    </main>
  );
}
