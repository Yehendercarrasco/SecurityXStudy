// Mazo migrado del kit original. Formato: { front, back, sub?, def?, ex?, tag? }
export const meta = {"id":"attacks","title":"Ataques y amenazas","subtitle":"Qué es, cómo se reconoce y qué lo mitiga"};
export default [
 {
  "front": "SQL injection",
  "back": "Entrada no validada altera consultas; prevenir: parametrizacion, ORM seguro."
 },
 {
  "front": "Command injection",
  "back": "Entrada ejecutada como comando OS; sanitizar y allowlist."
 },
 {
  "front": "LDAP injection",
  "back": "Manipula filtros LDAP; validar entrada y escapar."
 },
 {
  "front": "XSS (stored)",
  "back": "Script malicioso persistido; impacto a todos los que ven el recurso."
 },
 {
  "front": "XSS (reflected)",
  "back": "Script en respuesta inmediata; requiere enganar al usuario con URL."
 },
 {
  "front": "XSS (DOM)",
  "back": "Manipulacion solo en cliente; sin reflejo server-side."
 },
 {
  "front": "CSRF",
  "back": "Request autenticado forzado; mitigar: tokens, SameSite, re-auth sensible."
 },
 {
  "front": "SSRF",
  "back": "Servidor llama URL interna elegida por atacante; bloquear metadata y rangos."
 },
 {
  "front": "Horizontal priv esc",
  "back": "Mismo nivel de rol accede a datos de otro par (IDOR)."
 },
 {
  "front": "Vertical priv esc",
  "back": "Usuario obtiene rol/privilegios superiores no autorizados."
 },
 {
  "front": "Credential dumping",
  "back": "Extraer hashes/tokens (LSASS, SAM); detectar con EDR y proteccion."
 },
 {
  "front": "Pass-the-hash",
  "back": "Reutilizar hash NTLM sin plaintext; limitar admin local y LSA."
 },
 {
  "front": "Lateral movement",
  "back": "Saltar entre hosts internos post-compromiso; segmentacion y PAM."
 },
 {
  "front": "ARP poisoning",
  "back": "MITM en LAN falsificando MAC-IP; mitigar: DAI, segmentacion."
 },
 {
  "front": "DNS poisoning",
  "back": "Respuestas DNS falsas; DNSSEC, DoH/DoT, validacion resolver."
 },
 {
  "front": "TOCTOU",
  "back": "Time-of-check vs time-of-use race; bloquear atomico o revalidar."
 },
 {
  "front": "Prompt injection",
  "back": "Entrada manipula LLM para ignorar politicas; capas y validacion salida."
 },
 {
  "front": "Data poisoning (ML)",
  "back": "Datos de entrenamiento corruptos degradan modelo; integridad de datasets."
 },
 {
  "front": "Model inversion",
  "back": "Inferir datos de entrenamiento desde salidas del modelo."
 },
 {
  "front": "Membership inference",
  "back": "Deducir si registro estuvo en entrenamiento; riesgo privacidad."
 },
 {
  "front": "DDoS volumetric",
  "back": "Saturacion ancho de banda; mitigar con CDN, scrubbing, rate limits."
 },
 {
  "front": "DDoS protocol",
  "back": "SYN flood, amplification; SYN cookies, filtros, ACL."
 },
 {
  "front": "DDoS application",
  "back": "Ataque capa 7 costoso; WAF, comportamiento, captcha/challenge."
 },
 {
  "front": "BEC",
  "back": "Business Email Compromise: fraude por suplantacion ejecutiva en correo."
 },
 {
  "front": "Watering hole",
  "back": "Comprometer sitio que visita la victima objetivo."
 },
 {
  "front": "Supply chain",
  "back": "Comprometer proveedor/software upstream para llegar a victimas."
 },
 {
  "front": "Ransomware",
  "back": "Cifrado + extorsion; backups inmutables, segmentacion, IR playbook."
 },
 {
  "front": "MITM TLS",
  "back": "Interceptar TLS con CA confiada rogue o proxy corporativo mal usado."
 }
];
