import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { INFRACTIONS_DATA } from "@/data/infractions";
import { getAllProvinces, getAllRadars, getRoadInfo } from "@/lib/radarsData";
import { INFRACTION_SHORT_NAMES } from "@/data/infractionShortNames";
import { SITE_NAME } from "@/lib/site";
import {
  SEO_DESCRIPTION_MAX_LENGTH,
  SEO_DESCRIPTION_MIN_LENGTH,
  SEO_TITLE_MAX_LENGTH,
  TITLE_BRAND_SEPARATOR,
  infractionSeoDescription,
  infractionSeoTitle,
  provinceRadarsSeoDescription,
  roadRadarsSeoDescription,
  roadRadarsSeoTitle,
} from "@/lib/seoTitles";

const SUFFIX = `${TITLE_BRAND_SEPARATOR}${SITE_NAME}`;
const MULTAS_SLUG_INHIBITOR = "utilizar-inhibidor-de-radares";
const LONGEST_PROVINCE_ROAD = ["TF-13", "Santa Cruz de Tenerife"];

function fullTitle(body) {
  return `${body}${SUFFIX}`;
}

function assertDescriptionLength(description) {
  assert.ok(
    description.length >= SEO_DESCRIPTION_MIN_LENGTH && description.length <= SEO_DESCRIPTION_MAX_LENGTH,
    `Descripción de ${description.length} caracteres: ${description}`
  );
}

function allRoads() {
  const roads = new Map();
  for (const radar of getAllRadars()) roads.set(`${radar.provinciaSlug}/${radar.carreteraSlug}`, radar);
  return [...roads.values()];
}

describe("Longitud de títulos y descripciones SEO", () => {
  test("Todas las infracciones: título con marca <= 65 y descripción 120-160", () => {
    for (const infraction of INFRACTIONS_DATA) {
      const title = fullTitle(infractionSeoTitle(infraction));
      assert.ok(title.length <= SEO_TITLE_MAX_LENGTH, `${title.length}: ${title}`);
      assert.match(title, /^Multa por ([a-záéíóúñ]|[A-Z]{2,})/);
      assertDescriptionLength(infractionSeoDescription(infraction));
    }
  });

  test("Todas las carreteras reales: título con marca <= 65 y descripción 120-160", () => {
    const roads = allRoads();
    assert.ok(roads.length > 300);
    for (const radar of roads) {
      const info = getRoadInfo(radar.provinciaSlug, radar.carreteraSlug);
      const title = fullTitle(roadRadarsSeoTitle(info.roadName, info.provinceName));
      assert.ok(title.length <= SEO_TITLE_MAX_LENGTH, `${title.length}: ${title}`);
      assert.ok(title.startsWith("Radares "));
      assertDescriptionLength(roadRadarsSeoDescription(info.roadName, info.provinceName, info.totalRadars));
    }
  });

  test("Cada infracción tiene un nombre corto en los datos y no sobran", () => {
    const slugs = INFRACTIONS_DATA.map((item) => item.slug).sort();
    assert.deepEqual(Object.keys(INFRACTION_SHORT_NAMES).sort(), slugs);
  });

  test("Caso concreto: inhibidor de radar", () => {
    const infraction = INFRACTIONS_DATA.find((item) => item.slug === MULTAS_SLUG_INHIBITOR);
    assert.equal(infractionSeoTitle(infraction), "Multa por inhibidor de radar: 6000 € y 6 puntos");
  });

  test("Caso concreto: infracción sin puntos", () => {
    const infraction = INFRACTIONS_DATA.find((item) => item.slug === "circular-con-itv-caducada");
    assert.equal(infractionSeoTitle(infraction), "Multa por ITV caducada: 200 €, sin puntos");
  });

  test("Caso concreto: carretera con título completo", () => {
    assert.equal(roadRadarsSeoTitle("A-436", "Sevilla"), "Radares DGT en la A-436 (Sevilla): ubicación y PK");
  });

  test("Caso concreto: nombre largo recorta el sufijo descriptivo", () => {
    const [road, province] = LONGEST_PROVINCE_ROAD;
    assert.equal(roadRadarsSeoTitle(road, province), "Radares DGT en la TF-13 (Santa Cruz de Tenerife)");
  });

  test("Home y /radares: título <= 65 y descripción 120-160", () => {
    const home = fs.readFileSync("src/app/page.tsx", "utf-8");
    const index = fs.readFileSync("src/app/radares/page.tsx", "utf-8");
    const homeTitle = home.match(/absolute:\s*"([^"]+)"/)[1];
    const indexTitle = index.match(/title:\s*"([^"]+)"/)[1];
    assert.ok(homeTitle.length <= SEO_TITLE_MAX_LENGTH, homeTitle);
    assert.ok(fullTitle(indexTitle).length <= SEO_TITLE_MAX_LENGTH, indexTitle);
    for (const source of [home, index]) {
      assertDescriptionLength(source.match(/description:\s*\n?\s*"([^"]+)"/)[1]);
    }
  });

  test("Singular: una carretera de 1 radar no dice 'los 1 radares'", () => {
    const description = roadRadarsSeoDescription("A-4", "Jaén", 1);
    assert.ok(description.includes("del radar fijo o de tramo"), description);
    assert.ok(!/\b1 radares/.test(description), description);
    assertDescriptionLength(description);
    assert.ok(roadRadarsSeoDescription("A-4", "Jaén", 5).includes("de los 5 radares fijos y de tramo"));
  });

  test("Descripciones de todas las provincias: 120-160 y sin plural erróneo", () => {
    for (const province of getAllProvinces()) {
      const description = provinceRadarsSeoDescription(province.name, province.totalRadars);
      assertDescriptionLength(description);
      assert.ok(!/\b1 radares/.test(description), description);
    }
  });

  test("Sin títulos repetidos entre infracciones ni entre carreteras", () => {
    const infractionTitles = INFRACTIONS_DATA.map((item) => infractionSeoTitle(item));
    assert.equal(new Set(infractionTitles).size, infractionTitles.length);
    const roadTitles = allRoads().map((radar) => roadRadarsSeoTitle(radar.carretera, radar.provincia));
    assert.equal(new Set(roadTitles).size, roadTitles.length);
  });
});
