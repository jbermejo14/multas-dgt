/**
 * Nombre corto de cada infracción, tal como se busca en Google, para los títulos SEO.
 * Se indexa por slug; "Multa por " + nombre debe sonar natural. No sustituye al H1.
 */
export const INFRACTION_SHORT_NAMES: Record<string, string> = {
  "utilizar-movil-conduciendo-mano": "móvil al volante",
  "no-llevar-cinturon-seguridad-sri": "no llevar cinturón",
  "tasa-alcohol-positiva-general": "alcohol 0,25-0,50 mg/l",
  "tasa-alcohol-positiva-alta-reincidencia": "alcohol más de 0,50 mg/l",
  "conducir-con-presencia-de-drogas": "conducir con drogas",
  "circular-con-itv-caducada": "ITV caducada",
  "circular-con-itv-desfavorable-o-negativa": "ITV desfavorable",
  "circular-sin-seguro-obligatorio-soa": "circular sin seguro",
  "llevar-detector-de-radares": "detector de radar",
  "utilizar-inhibidor-de-radares": "inhibidor de radar",
  "saltarse-un-semaforo-en-rojo": "saltarse un semáforo en rojo",
  "no-respetar-senal-stop-o-ceda": "saltarse un stop",
  "conduccion-temeraria-seguridad-vial": "conducción temeraria",
  "conducir-con-auriculares-o-cascos": "auriculares al volante",
  "entrar-en-zona-bajas-emisiones-zbe": "entrar en una ZBE",
  "no-identificar-al-conductor": "no identificar al conductor",
  "arrojar-objetos-a-la-via-colillas": "tirar objetos a la vía",
  "adelantar-ciclistas-sin-separacion": "adelantar a ciclistas",
  "estacionar-o-parar-en-carril-bus-bici": "aparcar en carril bus",
  "circular-en-sentido-contrario": "ir en sentido contrario",
  "no-mantener-distancia-de-seguridad": "no guardar la distancia de seguridad",
  "conducir-con-permiso-caducado": "carnet caducado",
  "conducir-sin-puntos-o-con-perdida-de-vigencia": "conducir sin puntos",
  "matricula-ilegible-o-manipulada": "matrícula ilegible",
  "no-respetar-ordenes-agentes-trafico": "desobedecer a un agente",
  "dar-marcha-atras-en-autopista-o-autovia": "dar marcha atrás en autovía",
  "no-utilizar-alumbrado-reglamentario": "circular sin luces",
  "conducir-con-neumaticos-desgastados": "neumáticos desgastados",
};
