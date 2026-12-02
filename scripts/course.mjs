/**
 * course.mjs — Estructura del curso: el orden de actividades de cada semana.
 * build.mjs la convierte en shared/course-data.js (lecciones, minutos, preguntas de repaso).
 *
 * Tipos de item:
 *  { type: "theory", page }                     → se divide en lecciones de ~30-45 min por secciones (h2)
 *  { type: "lab", lab }                         → carpeta en labs/
 *  { type: "practice", objs: [...] }            → práctica en inglés de esos objetivos (sin preguntas de simulacro)
 *  { type: "flash", glossary: [...] }           → vocabulario de la semana (repaso: 3 términos)
 *  { type: "eval" | "sim" | "drill" | "page", title, url, minutes } → páginas fijas
 *  check: { pool: "w01" } | { drill: true } | { vocab: [...] } | { none: true }  → repaso al pulsar Completar
 *  label: "Network+ exprés"                     → (theory) nombre del módulo en el título de sus lecciones
 */
export default [
  {
    week: "00", dir: "semana-00-nivelacion", title: "Nivelación: lo que SecurityX da por sabido",
    items: [
      { type: "eval", id: "diag-niv", title: "Diagnóstico de nivelación (5 certificaciones previas)", url: "evaluaciones/nivelacion-diagnostico.html", minutes: 40, diag: true, note: "< 70 % en un bloque: estudia ese módulo. ≥ 70 %: repásalo en diagonal y pulsa Completar." },
      { type: "theory", page: "semana-00-nivelacion/teoria-network-plus.html", label: "Network+ exprés", check: { pool: "net" } },
      { type: "theory", page: "semana-00-nivelacion/teoria-security-plus.html", label: "Security+ exprés", check: { pool: "sec" } },
      { type: "theory", page: "semana-00-nivelacion/teoria-cloud-plus.html", label: "Cloud+ exprés", check: { pool: "cloud" } },
      { type: "theory", page: "semana-00-nivelacion/teoria-cysa-plus.html", label: "CySA+ exprés", check: { pool: "cysa" } },
      { type: "theory", page: "semana-00-nivelacion/teoria-pentest-plus.html", label: "PenTest+ exprés (visión defensiva)", check: { pool: "pentest" } },
      { type: "flash", glossary: ["p-net", "p-sec", "p-cloud", "p-cysa", "p-pt"], title: "Vocabulario de nivelación (EN ↔ ES)" },
    ],
  },
  {
    week: "01", dir: "semana-01-fundamentos", title: "Fundamentos y diagnóstico",
    items: [
      { type: "eval", id: "diag", title: "Diagnóstico inicial", url: "evaluaciones/diagnostico-inicial.html", minutes: 80, diag: true, note: "Hazlo antes de estudiar: te dice dónde estás." },
      { type: "theory", page: "semana-01-fundamentos/teoria-cripto-pki.html", check: { pool: "w01" } },
      { type: "page", id: "estrategia", title: "Estrategia de examen y calendario", url: "semana-01-fundamentos/dia-02-estrategia.html", minutes: 40, check: { drill: true } },
      { type: "page", id: "cs-english", title: "Cheatsheet: Exam English", url: "cheatsheets/cs-exam-english.html", minutes: 30, check: { drill: true } },
      { type: "drill", id: "drill", title: "Drill: leer enunciados en inglés", url: "evaluaciones/drill-exam-english.html", minutes: 45 },
      { type: "flash", glossary: ["w01"], title: "Vocabulario: criptografía y PKI" },
    ],
  },
  {
    week: "02", dir: "semana-02-grc", title: "Governance, Risk & Compliance",
    items: [
      { type: "theory", page: "semana-02-grc/teoria.html" },
      { type: "lab", lab: "lab-16-risk-bia" },
      { type: "practice", objs: ["1.1", "1.2", "1.3"] },
      { type: "flash", glossary: ["w02"] },
    ],
  },
  {
    week: "03", dir: "semana-03-grc-threat", title: "Threat modeling + IA",
    items: [
      { type: "theory", page: "semana-03-grc-threat/teoria.html" },
      { type: "lab", lab: "lab-01-threat-model" },
      { type: "lab", lab: "lab-13-ai-security" },
      { type: "practice", objs: ["1.4", "1.5"] },
      { type: "flash", glossary: ["w03"] },
      { type: "eval", id: "eval-d1", title: "Evaluación Dominio 1: GRC", url: "evaluaciones/eval-dominio-1.html", note: "Umbral del kit: ≥ 75 %." },
    ],
  },
  {
    week: "04", dir: "semana-04-arch-resilient", title: "Arquitectura resiliente y SDLC",
    items: [
      { type: "theory", page: "semana-04-arch-resilient/teoria.html" },
      { type: "lab", lab: "lab-19-architecture-placement" },
      { type: "practice", objs: ["2.1", "2.2", "2.3"] },
      { type: "flash", glossary: ["w04"] },
    ],
  },
  {
    week: "05", dir: "semana-05-arch-access", title: "Identidad, acceso y PKI",
    items: [
      { type: "theory", page: "semana-05-arch-access/teoria.html" },
      { type: "lab", lab: "lab-02-iam-policy" },
      { type: "lab", lab: "lab-03-pki-chain" },
      { type: "practice", objs: ["2.4"] },
      { type: "flash", glossary: ["w05"] },
    ],
  },
  {
    week: "06", dir: "semana-06-arch-cloud-zt", title: "Cloud + Zero Trust",
    items: [
      { type: "theory", page: "semana-06-arch-cloud-zt/teoria.html" },
      { type: "lab", lab: "lab-09-cloud-security" },
      { type: "lab", lab: "lab-20-zero-trust" },
      { type: "practice", objs: ["2.5", "2.6"] },
      { type: "flash", glossary: ["w06"] },
      { type: "eval", id: "eval-d2", title: "Evaluación Dominio 2: Arquitectura", url: "evaluaciones/eval-dominio-2.html", note: "Umbral del kit: ≥ 75 %." },
    ],
  },
  {
    week: "07", dir: "semana-07-eng-iam", title: "IAM troubleshooting + endpoints",
    items: [
      { type: "theory", page: "semana-07-eng-iam/teoria.html" },
      { type: "lab", lab: "lab-17-iam-troubleshooting" },
      { type: "practice", objs: ["3.1", "3.2"] },
      { type: "flash", glossary: ["w07"] },
    ],
  },
  {
    week: "08", dir: "semana-08-eng-network-hw", title: "Red, hardware y OT",
    items: [
      { type: "theory", page: "semana-08-eng-network-hw/teoria.html", part: "Parte A · Red" },
      { type: "lab", lab: "lab-08-network-troubleshoot" },
      { type: "lab", lab: "lab-11-email-security" },
      { type: "theory", page: "semana-08-eng-network-hw/teoria-hardware-ot.html", part: "Parte B · Hardware y OT" },
      { type: "lab", lab: "lab-18-hardware-root-of-trust" },
      { type: "lab", lab: "lab-12-ot-ics" },
      { type: "practice", objs: ["3.3", "3.4", "3.5"] },
      { type: "flash", glossary: ["w08", "w08b"] },
    ],
  },
  {
    week: "09", dir: "semana-09-eng-automation", title: "Automatización",
    items: [
      { type: "theory", page: "semana-09-eng-automation/teoria.html" },
      { type: "lab", lab: "lab-10-automation-scripts" },
      { type: "practice", objs: ["3.6"] },
      { type: "flash", glossary: ["w09"] },
    ],
  },
  {
    week: "10", dir: "semana-10-eng-crypto", title: "Criptografía avanzada",
    items: [
      { type: "theory", page: "semana-10-eng-crypto/teoria.html" },
      { type: "lab", lab: "lab-07-crypto-analysis" },
      { type: "practice", objs: ["3.7", "3.8"] },
      { type: "flash", glossary: ["w10"] },
      { type: "eval", id: "eval-d3", title: "Evaluación Dominio 3: Ingeniería", url: "evaluaciones/eval-dominio-3.html", note: "Umbral del kit: ≥ 75 %." },
    ],
  },
  {
    week: "11", dir: "semana-11-ops-siem", title: "SIEM + vulnerabilidades",
    items: [
      { type: "theory", page: "semana-11-ops-siem/teoria.html", part: "Parte A · SIEM" },
      { type: "lab", lab: "lab-04-siem-correlation" },
      { type: "theory", page: "semana-11-ops-siem/teoria-vulnerabilidades.html", part: "Parte B · Secure code" },
      { type: "lab", lab: "lab-14-secure-code" },
      { type: "practice", objs: ["4.1", "4.2"] },
      { type: "flash", glossary: ["w11", "w11b"] },
    ],
  },
  {
    week: "12", dir: "semana-12-ops-hunting-ir", title: "Hunting + respuesta a incidentes",
    items: [
      { type: "theory", page: "semana-12-ops-hunting-ir/teoria.html" },
      { type: "lab", lab: "lab-05-sigma-rules" },
      { type: "lab", lab: "lab-06-incident-response" },
      { type: "lab", lab: "lab-15-forensics" },
      { type: "practice", objs: ["4.3", "4.4"] },
      { type: "flash", glossary: ["w12"] },
      { type: "eval", id: "eval-d4", title: "Evaluación Dominio 4: Operaciones", url: "evaluaciones/eval-dominio-4.html", note: "Umbral del kit: ≥ 75 %." },
    ],
  },
  {
    week: "13", dir: "semana-13-simulacro", title: "Simulacro 1",
    items: [
      { type: "sim", id: "sim1", title: "Simulacro final 1 (90 preguntas, 165 min)", url: "evaluaciones/simulacro-final-1.html", minutes: 165, note: "Condiciones de examen: de un tirón." },
      { type: "drill", id: "repaso13", title: "Repaso de mis errores", url: "evaluaciones/repaso.html", minutes: 60 },
    ],
  },
  {
    week: "14", dir: "semana-14-calibracion", title: "Simulacro 2 + go/no-go",
    items: [
      { type: "sim", id: "sim2", title: "Simulacro final 2 (90 preguntas distintas)", url: "evaluaciones/simulacro-final-2.html", minutes: 165, note: "Comparar con el simulacro 1." },
      { type: "page", id: "repaso-en", title: "Repaso final: Exam English", url: "cheatsheets/cs-exam-english.html", minutes: 30, check: { drill: true } },
      { type: "flash", glossary: [], title: "Repaso final de vocabulario (todas las semanas)", minutes: 30 },
    ],
  },
];
