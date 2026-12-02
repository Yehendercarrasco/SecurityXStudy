// Mazo migrado del kit original. Formato: { front, back, sub?, def?, ex?, tag? }
export const meta = {"id":"exam-english","title":"Exam English: stems y frases","subtitle":"Cómo se formula una pregunta de CompTIA y qué te está pidiendo"};
export default [
 {
  "front": "MOST appropriate / BEST",
  "back": "Elige la opcion que mejor encaja con el escenario (no la 'ideal' abstracta)."
 },
 {
  "front": "FIRST / NEXT / IMMEDIATE action",
  "back": "Prioridad u orden. En IR: safety/containment suele ir antes que analisis profundo."
 },
 {
  "front": "LEAST / LEAST likely",
  "back": "Busca la peor, inutil o improbable. Lee dos veces: es facil invertir la logica."
 },
 {
  "front": "Given a scenario",
  "back": "Juicio aplicado. Constraints del caso mandan sobre definiciones de libro."
 },
 {
  "front": "Given a set of requirements",
  "back": "Disena o selecciona arquitectura/controles que cumplan requisitos explicitos."
 },
 {
  "front": "Compensating control",
  "back": "Control alterno cuando el ideal no es viable (OT, legacy, SaaS limitado)."
 },
 {
  "front": "Residual risk",
  "back": "Riesgo que queda despues de aplicar controles; aceptar o escalar."
 },
 {
  "front": "Risk appetite / tolerance",
  "back": "Limites de riesgo que el negocio esta dispuesto a asumir."
 },
 {
  "front": "Due care",
  "back": "Hacer lo razonable de forma continua (operar con diligencia)."
 },
 {
  "front": "Due diligence",
  "back": "Investigar / evaluar antes de decidir (ej. vendor assessment)."
 },
 {
  "front": "Legal hold",
  "back": "Congelar borrado/alteracion de evidencia por requerimiento legal."
 },
 {
  "front": "Data residency / sovereignty",
  "back": "Donde deben residir los datos y bajo que jurisdiccion."
 },
 {
  "front": "Least privilege",
  "back": "Minimos permisos necesarios para la funcion."
 },
 {
  "front": "Separation of duties (SoD)",
  "back": "Partir tareas criticas para evitar fraude o error unilateral."
 },
 {
  "front": "Defense in depth",
  "back": "Capas de controles; un fallo no debe ser fallo total."
 },
 {
  "front": "Zero Trust",
  "back": "Nunca confiar por ubicacion de red; verificar continuo identidad/contexto."
 },
 {
  "front": "Trust boundary",
  "back": "Limite donde cambia el nivel de confianza; foco de threat modeling."
 },
 {
  "front": "Attack surface",
  "back": "Todo lo que un atacante puede alcanzar o abusar."
 },
 {
  "front": "Hardening",
  "back": "Reducir superficie: baselines, deshabilitar servicios, patch, configs seguras."
 },
 {
  "front": "Federation / SSO",
  "back": "Confianza entre IdP y SP; un login para varias apps."
 },
 {
  "front": "Attestation",
  "back": "Prueba criptografica o de postura (device healthy, TPM, compliance)."
 },
 {
  "front": "Non-repudiation",
  "back": "No poder negar una accion; firmas + auditoria."
 },
 {
  "front": "Forward secrecy",
  "back": "Claves de sesion efimeras; robar clave larga no abre sesiones pasadas."
 },
 {
  "front": "Envelope encryption",
  "back": "DEK cifra datos; KEK envuelve la DEK (comun en cloud KMS)."
 },
 {
  "front": "Data at rest / in transit / in use",
  "back": "Estados del dato: almacenamiento, red, procesamiento en memoria."
 },
 {
  "front": "False positive / false negative",
  "back": "FP: alerta incorrecta. FN: amenaza no detectada. Tuning SIEM."
 },
 {
  "front": "IoC vs IoA",
  "back": "IoC = artefacto (hash/IP). IoA = comportamiento/TTP en curso."
 },
 {
  "front": "Contain / eradicate / recover",
  "back": "Fases IR: limitar dano -> quitar causa -> restaurar servicio."
 },
 {
  "front": "Order of volatility",
  "back": "Capturar primero lo mas volatil (memoria) antes que disco."
 },
 {
  "front": "Shift left",
  "back": "Meter seguridad temprano en SDLC (requisitos, SAST, threat model)."
 },
 {
  "front": "Supply chain risk",
  "back": "Riesgo en vendors, librerias, imagenes, hardware, subprocesadores."
 },
 {
  "front": "Shadow IT",
  "back": "Servicios no sancionados; CASB/discovery suelen aparecer en stems."
 },
 {
  "front": "Shared responsibility model",
  "back": "Que controla el CSP vs el cliente segun IaaS/PaaS/SaaS."
 },
 {
  "front": "Blast radius",
  "back": "Alcance del dano si un control o cuenta falla."
 },
 {
  "front": "Mean time to detect / respond (MTTD/MTTR)",
  "back": "Metricas de operacion SOC/IR."
 },
 {
  "front": "Playbook / runbook",
  "back": "Playbook: decisiones SOAR. Runbook: pasos operativos detallados."
 },
 {
  "front": "Policy vs standard vs procedure",
  "back": "Policy=mandato. Standard=requisito tecnico. Procedure=como hacerlo."
 },
 {
  "front": "PRIMARY purpose",
  "back": "Motivo principal; ignora beneficios secundarios atractivos."
 },
 {
  "front": "MOST effective at reducing risk",
  "back": "Maximiza reduccion de riesgo residual bajo el constraint."
 },
 {
  "front": "Security architect (role in stem)",
  "back": "Diseno, trade-offs, controles a nivel empresa."
 }
];
