// Mazo migrado del kit original. Formato: { front, back, sub?, def?, ex?, tag? }
export const meta = {"id":"frameworks","title":"Frameworks y estándares","subtitle":"NIST, ISO, CIS, COBIT, ITIL y compañía"};
export default [
 {
  "front": "NIST CSF -- funcion Identify",
  "back": "Inventario de activos, negocio, riesgo y gobierno; base del programa."
 },
 {
  "front": "NIST CSF -- Protect",
  "back": "Controles preventivos: IAM, concienciacion, datos, mantenimiento, segmentacion."
 },
 {
  "front": "NIST CSF -- Detect",
  "back": "Monitoreo continuo, deteccion de anomalias y eventos de seguridad."
 },
 {
  "front": "NIST CSF -- Respond",
  "back": "Planificacion de respuesta, comunicaciones, analisis, mitigacion, mejoras."
 },
 {
  "front": "NIST CSF -- Recover",
  "back": "Planes de recuperacion, mejoras y lecciones aprendidas post-incidente."
 },
 {
  "front": "ISO 27001",
  "back": "SMS con riesgo; certificacion con controles del Anexo A (ISO 27002)."
 },
 {
  "front": "ISO 27002",
  "back": "Catalogo de controles de seguridad; guia para implementar 27001."
 },
 {
  "front": "COBIT",
  "back": "Gobierno de TI: objetivos de control, metricas, alineacion negocio-IT."
 },
 {
  "front": "ITIL",
  "back": "Gestion de servicios IT: incidente, cambio, problema; complementa seguridad ops."
 },
 {
  "front": "CIS Controls v8",
  "back": "Controles priorizados por impacto; madurez implementacion 1-3."
 },
 {
  "front": "CSA CCM",
  "back": "Cloud Security Alliance Cloud Controls Matrix: dominios para cloud."
 },
 {
  "front": "CSA STAR",
  "back": "Transparency y assurance de proveedores cloud (auto-evaluacion / audit)."
 },
 {
  "front": "PCI DSS -- segmentacion",
  "back": "CDE aislada; minimizar scope; controles fuertes en entorno de tarjetas."
 },
 {
  "front": "SOC 2",
  "back": "Informe sobre controles (Trust Services Criteria): seguridad, disponibilidad, etc."
 },
 {
  "front": "SOC 2 Type I vs II",
  "back": "Type I: diseno en un punto; Type II: eficacia operativa en periodo."
 },
 {
  "front": "MITRE ATT&CK",
  "back": "Matrices tacticas/tecnicas reales; detection, mitigation, datos de grupo."
 },
 {
  "front": "STRIDE -- Spoofing",
  "back": "Suplantacion de identidad -> control: autenticacion fuerte."
 },
 {
  "front": "STRIDE -- Tampering",
  "back": "Alteracion de datos -> integridad, firmas, hashes."
 },
 {
  "front": "STRIDE -- Repudiation",
  "back": "Negar accion -> logging, auditoria, no repudio."
 },
 {
  "front": "STRIDE -- Info disclosure",
  "back": "Fuga de datos -> cifrado, ACL, minimizacion."
 },
 {
  "front": "STRIDE -- DoS",
  "back": "Denegacion de servicio -> rate limit, HA, capacidad."
 },
 {
  "front": "STRIDE -- Elevation",
  "back": "Escalada de privilegio -> least privilege, separacion de funciones."
 },
 {
  "front": "CAPEC",
  "back": "Patrones de ataque abstractos; enlaza con CWE y ayuda en threat modeling."
 },
 {
  "front": "Cyber Kill Chain",
  "back": "Recon, weaponize, delivery, exploit, install, C2, actions on objectives."
 },
 {
  "front": "Diamond Model",
  "back": "Adversario, capacidad, infraestructura, victima; analisis de campanas."
 },
 {
  "front": "OWASP Top 10",
  "back": "Riesgos web priorizados (broken access, injection, misconfig, etc.)."
 },
 {
  "front": "OWASP ASVS",
  "back": "Verification Standard: niveles de madurez de controles en aplicaciones."
 },
 {
  "front": "OWASP SAMM",
  "back": "Software Assurance Maturity Model: madurez de practicas de seguridad en SDLC."
 },
 {
  "front": "PASTA",
  "back": "Process for Attack Simulation and Threat Analysis: riesgo centrado en negocio."
 },
 {
  "front": "FAIR",
  "back": "Factor Analysis of Information Risk: cuantificar riesgo en terminos de perdida."
 }
];
