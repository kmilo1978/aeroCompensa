# AeroCompensa Colombia

Plataforma LegalTech colombiana para evaluar, documentar y radicar reclamaciones de pasajeros aéreos por retrasos, cancelaciones, sobreventa/denegación de embarque, conexiones perdidas y problemas de equipaje, operando por WhatsApp (Lety.ai + Composio) y web.

---

## 1. Estructura de Carpetas (¿Qué hay en cada lugar?)

```text
aerocompensa/
├── .env.example                          # Plantilla de claves y accesos (copiar a .env)
├── README.md                             # Esta guía de instalación y uso
├── web/                                  # Página web, calculadora interactiva y rutas SEO (Vite + React)
├── supabase/                             # Base de datos y lógica legal automática
│   ├── migrations/001_initial_schema.sql # Tablas, permisos y carpetas de archivos
│   └── functions/                        # Funciones en la nube (OCR, motor legal, KYC, webhooks)
│       └── _shared/legal-engine.ts       # Motor legal determinístico (EU261, RAC 3, DOT, Montreal)
├── legal-templates/                      # Cartas y demandas legales fijas en HTML
│   ├── carta-eu261.html                  # Carta formal Europa / Reino Unido (600 € / £520)
│   ├── pqr-rac3.html                     # Reclamación Directa Colombia (30% RAC 3 + Art. 58.5 Ley 1480)
│   ├── reclamo-montreal.html             # Reclamo de equipaje (Convenio de Montreal / Ley 701)
│   ├── demanda-sic.html                  # Borrador Demanda de Mínima Cuantía ante la SIC
│   └── render-template.ts                # Ensamblador seguro (sin IA) que llena las plantillas
└── integrations/                         # Configuración del agente WhatsApp y del CRM
    ├── lety-ai/system-prompt.md          # Instrucciones de Sofía (agente de WhatsApp)
    ├── lety-ai/custom-tools.json         # Esquema de las 4 herramientas que usa WhatsApp
    └── ghl/pipeline-and-automations.json # Embudo de 6 etapas y relojes legales en GoHighLevel
```

---

## 2. Configurar Variables de Entorno (`.env.example`)

1. Abre la carpeta `aerocompensa/`.
2. Haz una copia del archivo `.env.example` y cámbiale el nombre a `.env`.
3. Llena cada campo con tus credenciales:
   - **Supabase**: URL del proyecto, `anon key` y `service_role key` (las ves en *Project Settings > API* dentro de Supabase).
   - **OCR**: `GEMINI_API_KEY` (y opcionalmente `OPENAI_API_KEY` como respaldo para leer fotos de tiquetes).
   - **Vuelos**: `FLIGHTAWARE_API_KEY` o `AVIATIONSTACK_API_KEY`.
   - **Pagos**: Llaves de **Wompi** (o **Bold**) para cobrar el pago fijo de $69.000 COP en casos de Américas/equipaje.
   - **Firma KYC**: Llave de **Truora** o **ZapSign** para verificar la identidad y mandato del pasajero.
   - **Correos**: `RESEND_API_KEY` para enviar automáticamente las cartas PDF/HTML a la aerolínea.
   - **GoHighLevel**: `GHL_API_KEY`, `GHL_LOCATION_ID` y `GHL_PIPELINE_ID`.

---

## 3. Configurar Supabase (Base de Datos y Funciones)

1. Crea un proyecto nuevo en [supabase.com](https://supabase.com).
2. Ve al **SQL Editor** en el menú izquierdo de Supabase, pega el contenido completo de `supabase/migrations/001_initial_schema.sql` y haz clic en **Run**. Esto creará las 5 tablas (`clientes`, `reclamos`, `tramos`, `pasajeros`, `documentos`) y los buckets de archivos (`soportes-viaje`, `kyc-firmados`, `expedientes-pdf`).
3. Para subir las funciones a la nube desde tu terminal (dentro de `aerocompensa/`):
   ```bash
   npx supabase login
   npx supabase link --project-ref TU_PROJECT_REF
   npx supabase secrets set --env-file .env
   npx supabase functions deploy validar-caso
   npx supabase functions deploy generar-link-kyc-y-pago
   npx supabase functions deploy consultar-estado-reclamo
   npx supabase functions deploy subir-documento-adicional
   npx supabase functions deploy webhook-kyc-y-radicacion
   ```

---

## 4. Conectar Lety.ai y Composio (Agente WhatsApp)

El agente de WhatsApp **nunca inventa leyes ni calcula montos**: todo pasa por nuestras 4 herramientas conectadas a Supabase.

1. En tu panel de **Lety.ai**, crea un nuevo agente de WhatsApp.
2. Copia todo el texto de `integrations/lety-ai/system-prompt.md` y pégalo en el campo **System Prompt** del agente.
3. En la sección de **Custom Tools / Composio**, importa o registra las 4 herramientas definidas en `integrations/lety-ai/custom-tools.json`:
   - `validar_caso`
   - `generar_link_kyc_y_pago`
   - `consultar_estado_reclamo`
   - `subir_documento_adicional`
4. Reemplaza `{{SUPABASE_FUNCTIONS_URL}}` por la URL real de tus funciones (ej. `https://tu-proyecto.supabase.co/functions/v1`) y configura el encabezado `Authorization: Bearer <SUPABASE_ANON_KEY>`.

---

## 5. Importar el Embudo y Relojes Legales en GoHighLevel (GHL)

Abre `integrations/ghl/pipeline-and-automations.json` como guía de configuración en tu subcuenta de GoHighLevel:

1. **Crea el Pipeline** llamado `AeroCompensa - Reclamaciones Aéreas` con estas **6 etapas exactas**:
   1. `Lead Nuevo`
   2. `Elegible - Esperando Firma/Pago`
   3. `Descartado`
   4. `Radicado Aerolínea`
   5. `Escalado (SIC / Despacho UE)`
   6. `Pagado en COP`
2. **Crea los Custom Fields** listados en `custom_fields` (ej. `reclamo_id`, `pnr`, `ley_aplicable`, `fecha_radicacion`, `fecha_limite_respuesta`, `upsell_sic_aceptado`).
3. **Activa las 5 automatizaciones** descritas en `automations`:
   - Recordatorios por WhatsApp a las **2h, 24h y 72h** si el usuario no ha firmado KYC o pagado.
   - Alerta automática **48 horas antes** de vencer los **7 días** (daño) o **21 días** (retraso) del Convenio de Montreal.
   - Reloj de **15 días hábiles** en Colombia (RAC 3 / Ley 1480) y trigger al **día 16 hábil** que genera el borrador de Demanda SIC y ofrece representación con abogado aliado al **30% sobre éxito**.
   - Reloj de **30 días** para casos EU261 / UK261.

---

## 6. Ejecutar la Página Web y las Pruebas

### Página Web (`aerocompensa/web/`)
Abre una terminal, entra a la carpeta `aerocompensa/web` y ejecuta:

```bash
npm install
npm run dev
```
Esto abrirá la web en modo local (normalmente en `http://localhost:5173`). Para generar la versión lista para subir a Vercel o Netlify:

```bash
npm run build
```

### Pruebas del Motor Legal (`aerocompensa/supabase/`)
Para comprobar que todas las reglas legales (EU261, UK261, RAC 3, DOT, Montreal, escalas y precios) funcionan al 100%, ejecuta desde `aerocompensa/`:

```bash
npx tsx --test supabase/functions/_shared/legal-engine.test.ts
```
