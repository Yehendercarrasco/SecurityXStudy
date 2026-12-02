// Mazo migrado del kit original. Formato: { front, back, sub?, def?, ex?, tag? }
export const meta = {"id":"tools","title":"Herramientas","subtitle":"Para qué sirve cada herramienta del día a día de seguridad"};
export default [
 {
  "front": "SIEM",
  "back": "Agrega logs, correlaciona, alerta; base SOC; requiere tuning y FTE."
 },
 {
  "front": "SOAR",
  "back": "Orquesta playbooks sobre SIEM/ticketing; reduce tiempo de respuesta."
 },
 {
  "front": "EDR",
  "back": "Telemetria comportamiento endpoint; contiene y investiga hosts."
 },
 {
  "front": "CASB",
  "back": "Visibilidad y politicas sobre SaaS: DLP, shadow IT, acceso."
 },
 {
  "front": "CSPM",
  "back": "Postura y misconfig en cloud; comparacion con benchmarks."
 },
 {
  "front": "CWPP / CNAPP",
  "back": "Proteccion cargas cloud-native; workloads y APIs."
 },
 {
  "front": "SAST",
  "back": "Analisis estatico en pipeline; encuentra patrones en codigo fuente."
 },
 {
  "front": "DAST",
  "back": "Pruebas dinamicas contra app desplegada; black-box HTTP."
 },
 {
  "front": "IAST",
  "back": "Agente en runtime combina aspectos static/dynamic."
 },
 {
  "front": "RASP",
  "back": "Proteccion embebida en app que bloquea explotacion en vivo."
 },
 {
  "front": "SCA",
  "back": "Escanea dependencias OSS por CVEs y licencias."
 },
 {
  "front": "Sigma",
  "back": "Reglas deteccion en YAML vendor-neutral; convertir a SIEM/EDR."
 },
 {
  "front": "YARA",
  "back": "Coincidencia de patrones en archivos/memoria malware."
 },
 {
  "front": "Snort / Suricata",
  "back": "IDS/IPS basado en firmas y reglas de red."
 },
 {
  "front": "STIX",
  "back": "Objetos JSON para indicadores, campanas, TTPs compartibles."
 },
 {
  "front": "TAXII",
  "back": "Servicios para intercambiar colecciones STIX entre organizaciones."
 },
 {
  "front": "SCAP -- XCCDF",
  "back": "Checklist de benchmarks (CIS/STIG) para compliance scan."
 },
 {
  "front": "SCAP -- OVAL",
  "back": "Lenguaje para expresar condiciones de vulnerabilidad/config."
 },
 {
  "front": "SCAP -- CVE",
  "back": "Identificador comun de vulnerabilidad publica."
 },
 {
  "front": "SCAP -- CPE",
  "back": "Nombre estandar de producto/version para matching."
 },
 {
  "front": "Terraform",
  "back": "IaC declarativo multi-cloud; estado y plan; securizar secrets."
 },
 {
  "front": "Ansible",
  "back": "Automatizacion config agentless; playbooks idempotentes."
 },
 {
  "front": "PAM",
  "back": "Vault credenciales, sesion grabada, aprobacion JIT privilegiada."
 },
 {
  "front": "IdP",
  "back": "SAML/OIDC issuer; federacion con SPs y apps SaaS."
 },
 {
  "front": "UEBA",
  "back": "ML/analytics sobre conducta usuario-entidad para anomalias."
 },
 {
  "front": "WAF",
  "back": "Filtra trafico HTTP malicioso hacia aplicaciones web."
 },
 {
  "front": "NGFW",
  "back": "Firewall con app-ID, IPS, SSL inspection integrados."
 },
 {
  "front": "Vulnerability scanner",
  "back": "Descubre CVEs y configs; diferente de pentest manual."
 }
];
