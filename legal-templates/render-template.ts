/**
 * Deterministic Legal Template Renderer for AeroCompensa Colombia.
 *
 * Strictly escapes and injects validated Postgres/JSON fields into fixed
 * HTML legal templates. Zero LLM calls are ever performed here.
 */

export type LegalTemplateName =
  | "carta-eu261.html"
  | "pqr-rac3.html"
  | "reclamo-montreal.html"
  | "demanda-sic.html";

export interface PassengerRecord {
  nombre_completo: string;
  tipo_documento?: string;
  numero_documento: string;
  email?: string;
  whatsapp?: string;
}

export interface SegmentRecord {
  numero_vuelo: string;
  origen_iata: string;
  destino_iata: string;
  fecha_vuelo: string;
  llegada_programada: string;
  llegada_real?: string;
  diferencia_o_estado?: string;
  valor_trayecto_cop?: number;
}

export interface ReceiptRecord {
  concepto: string;
  fecha: string;
  soporte_ref: string;
  valor_formateado: string;
}

export interface LegalTemplateData {
  reclamo_id: string;
  fecha_emision: string;
  pnr: string;
  aerolinea_nombre: string;
  aerolinea_iata: string;
  aerolinea_email?: string;
  aerolinea_nit?: string;
  normativa_aplicable?: string;
  normativa_adicional?: string;
  tipo_incidencia_label: string;
  descripcion_hechos: string;
  detalle_demora_o_preaviso?: string;
  detalle_asistencia?: string;

  // Primary claimant
  nombre_cliente_principal: string;
  tipo_documento_principal: string;
  documento_cliente_principal: string;
  email_cliente_principal?: string;
  telefono_cliente_principal?: string;
  ciudad_cliente?: string;

  // Amounts & currency
  numero_pasajeros: number | string;
  monto_por_pasajero?: string;
  moneda: string;
  gastos_asistencia?: string;
  monto_total: string;
  valor_trayecto_cop?: string;
  monto_principal_cop?: string;
  gastos_asistencia_cop?: string;
  monto_total_cop?: string;

  // Bank details
  titular_cuenta?: string;
  documento_titular?: string;
  banco?: string;
  tipo_cuenta?: string;
  numero_cuenta?: string;
  iban?: string;
  bic_swift?: string;

  // Montreal specific
  numero_pir?: string;
  tipo_incidencia_equipaje?: string;
  fecha_entrega_equipaje?: string;
  fecha_protesta?: string;
  dias_transcurridos?: number | string;
  tope_deg?: string;

  // SIC specific
  fecha_compra?: string;
  fecha_radicacion_pqr?: string;
  referencia_radicacion_pqr?: string;
  dias_habiles_transcurridos?: number | string;
  resultado_pqr?: string;

  // KYC & attachments
  kyc_timestamp?: string;
  kyc_ip?: string;
  kyc_id?: string;
  lista_anexos?: string;

  // Structured arrays rendered deterministically into safe HTML table rows
  pasajeros?: PassengerRecord[];
  tramos?: SegmentRecord[];
  facturas?: ReceiptRecord[];
}

const HTML_ESCAPE_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
  "`": "&#96;",
};

/**
 * Escapes HTML special characters to prevent injection from user-supplied fields.
 */
export function escapeHtml(value: unknown): string {
  if (value === null || value === undefined) {
    return "";
  }
  return String(value).replace(/[&<>"'`]/g, (char) => HTML_ESCAPE_MAP[char] ?? char);
}

/**
 * Formats COP currency deterministically without locale variance.
 */
export function formatCop(amount: number | undefined): string {
  if (amount === undefined || Number.isNaN(amount)) {
    return "0";
  }
  return Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function buildPassengersRows(pasajeros: PassengerRecord[]): string {
  if (!pasajeros.length) {
    return '<tr><td colspan="4">Sin pasajeros registrados</td></tr>';
  }
  return pasajeros
    .map((p) => {
      const docLabel = p.tipo_documento
        ? `${escapeHtml(p.tipo_documento)} ${escapeHtml(p.numero_documento)}`
        : escapeHtml(p.numero_documento);
      return [
        "<tr>",
        `<td>${escapeHtml(p.nombre_completo)}</td>`,
        `<td>${docLabel}</td>`,
        `<td>${escapeHtml(p.email ?? "N/A")}</td>`,
        `<td>${escapeHtml(p.whatsapp ?? "N/A")}</td>`,
        "</tr>",
      ].join("");
    })
    .join("\n");
}

function buildMontrealPassengersRows(
  pasajeros: PassengerRecord[],
  tramos: SegmentRecord[],
): string {
  if (!pasajeros.length) {
    return '<tr><td colspan="5">Sin pasajeros registrados</td></tr>';
  }
  const vuelos = tramos.map((t) => escapeHtml(t.numero_vuelo)).join(", ") || "N/A";
  const ruta =
    tramos.length > 0
      ? `${escapeHtml(tramos[0].origen_iata)} - ${escapeHtml(tramos[tramos.length - 1].destino_iata)}`
      : "N/A";
  const fecha = tramos[0]?.fecha_vuelo ? escapeHtml(tramos[0].fecha_vuelo) : "N/A";

  return pasajeros
    .map((p) => {
      const docLabel = p.tipo_documento
        ? `${escapeHtml(p.tipo_documento)} ${escapeHtml(p.numero_documento)}`
        : escapeHtml(p.numero_documento);
      return [
        "<tr>",
        `<td>${escapeHtml(p.nombre_completo)}</td>`,
        `<td>${docLabel}</td>`,
        `<td>${vuelos}</td>`,
        `<td>${ruta}</td>`,
        `<td>${fecha}</td>`,
        "</tr>",
      ].join("");
    })
    .join("\n");
}

function buildSegmentsRows(
  tramos: SegmentRecord[],
  templateName?: LegalTemplateName,
): string {
  if (!tramos.length) {
    const cols = templateName === "demanda-sic.html" ? 5 : 6;
    return `<tr><td colspan="${cols}">Sin tramos registrados</td></tr>`;
  }
  return tramos
    .map((t) => {
      const ruta = `${escapeHtml(t.origen_iata)} &rarr; ${escapeHtml(t.destino_iata)}`;
      if (templateName === "demanda-sic.html") {
        return [
          "<tr>",
          `<td>${escapeHtml(t.numero_vuelo)}</td>`,
          `<td>${ruta}</td>`,
          `<td>${escapeHtml(t.fecha_vuelo)}</td>`,
          `<td>${escapeHtml(t.llegada_programada)}</td>`,
          `<td>${escapeHtml(t.llegada_real ?? "No registrada")}</td>`,
          "</tr>",
        ].join("");
      }
      const lastCol =
        templateName === "pqr-rac3.html"
          ? `$${formatCop(t.valor_trayecto_cop)} COP`
          : escapeHtml(t.diferencia_o_estado ?? "Afectado");
      return [
        "<tr>",
        `<td>${escapeHtml(t.numero_vuelo)}</td>`,
        `<td>${ruta}</td>`,
        `<td>${escapeHtml(t.fecha_vuelo)}</td>`,
        `<td>${escapeHtml(t.llegada_programada)}</td>`,
        `<td>${escapeHtml(t.llegada_real ?? "No registrada")}</td>`,
        `<td>${lastCol}</td>`,
        "</tr>",
      ].join("");
    })
    .join("\n");
}

function buildReceiptsRows(facturas: ReceiptRecord[]): string {
  if (!facturas.length) {
    return '<tr><td colspan="4">Sin facturas de gastos adicionales adjuntas</td></tr>';
  }
  return facturas
    .map((f) =>
      [
        "<tr>",
        `<td>${escapeHtml(f.concepto)}</td>`,
        `<td>${escapeHtml(f.fecha)}</td>`,
        `<td>${escapeHtml(f.soporte_ref)}</td>`,
        `<td>${escapeHtml(f.valor_formateado)}</td>`,
        "</tr>",
      ].join(""),
    )
    .join("\n");
}

/**
 * Renders a fixed HTML template string using validated, HTML-escaped data.
 * Only known `{{placeholders}}` are substituted; any missing optional field
 * resolves to a safe fallback string ("N/A" or "").
 */
export function renderTemplateHtml(
  templateHtml: string,
  data: LegalTemplateData,
  templateName?: LegalTemplateName,
): string {
  const pasajeros = data.pasajeros ?? [];
  const tramos = data.tramos ?? [];
  const facturas = data.facturas ?? [];

  const prebuiltHtmlBlocks: Record<string, string> = {
    tabla_pasajeros_html:
      templateName === "reclamo-montreal.html"
        ? buildMontrealPassengersRows(pasajeros, tramos)
        : buildPassengersRows(pasajeros),
    tabla_tramos_html: buildSegmentsRows(tramos, templateName),
    detalle_facturas_html: buildReceiptsRows(facturas),
  };

  const scalarDefaults: Record<string, string> = {
    aerolinea_email: "Notificaciones judiciales / Atención al cliente",
    aerolinea_nit: "Por verificar en RUES",
    normativa_aplicable: "Reglamento (CE) n.º 261/2004",
    normativa_adicional: "No aplica normativa extranjera adicional",
    detalle_demora_o_preaviso: "Ver tabla de tramos",
    detalle_asistencia: "No suministrada oportunamente por la aerolínea",
    gastos_asistencia: "0",
    iban: "N/A",
    bic_swift: "N/A",
    tipo_cuenta: "Ahorros",
    numero_cuenta: "Pendiente de suministro",
    titular_cuenta: data.nombre_cliente_principal,
    documento_titular: data.documento_cliente_principal,
    banco: "Pendiente",
    tope_deg: "1.519 DEG",
    kyc_timestamp: "Pendiente",
    kyc_ip: "N/A",
    kyc_id: "N/A",
    lista_anexos: "Tiquete aéreo, pase de abordar y documento de identidad",
    resultado_pqr: "Sin respuesta de fondo dentro de los 15 días hábiles",
    ciudad_cliente: "Bogotá D.C.",
  };

  return templateHtml.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_match, key: string) => {
    if (key in prebuiltHtmlBlocks) {
      return prebuiltHtmlBlocks[key];
    }
    const rawValue = (data as unknown as Record<string, unknown>)[key];
    if (rawValue !== undefined && rawValue !== null && String(rawValue).trim() !== "") {
      return escapeHtml(rawValue);
    }
    if (key in scalarDefaults) {
      return escapeHtml(scalarDefaults[key]);
    }
    return "N/A";
  });
}

/**
 * Validates that mandatory fields are present before rendering a legal document.
 * Throws a descriptive error if any required field is missing.
 */
export function assertTemplateDataValid(data: LegalTemplateData): void {
  const required: (keyof LegalTemplateData)[] = [
    "reclamo_id",
    "fecha_emision",
    "pnr",
    "aerolinea_nombre",
    "aerolinea_iata",
    "tipo_incidencia_label",
    "descripcion_hechos",
    "nombre_cliente_principal",
    "tipo_documento_principal",
    "documento_cliente_principal",
    "monto_total",
    "moneda",
  ];

  const missing = required.filter((field) => {
    const val = data[field];
    return val === undefined || val === null || String(val).trim() === "";
  });

  if (missing.length > 0) {
    throw new Error(
      `Faltan campos obligatorios para renderizar la plantilla legal: ${missing.join(", ")}`,
    );
  }
}
