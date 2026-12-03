# Cheatsheet -- Incident response (CAS-005)

Dominio 4.4. Sirve para saber qué hacer primero, en qué orden y qué evitar durante un incidente.

## Fases NIST IR

La tabla ordena las seis fases con su objetivo y los artefactos que se manejan en cada una.

| Fase | Objetivo | Artefactos |
|------|----------|------------|
| Preparation | Estar listo antes del incidente | Playbooks, contactos, herramientas |
| Detection & Analysis | Confirmar el incidente y su scope | SIEM, EDR, timeline |
| Containment | Limitar el daño | Segmentar, bloquear IOC |
| Eradication | Quitar la amenaza | Parche, reimage, reset de creds |
| Recovery | Volver a operar | Restore de un backup validado |
| Post-incident | Mejorar | RCA, lecciones, métricas |

## Primera acción (viñetas) {#primera-accion-vinetas}

Según el tipo de incidente, esta tabla dice qué contener primero y qué error evitar.

| Tipo incidente | Contener primero | Evitar |
|----------------|------------------|--------|
| Ransomware activo | Aislar el host; no pagar por defecto | Reiniciar a ciegas sin preservar evidencia |
| Data breach confirmado | Cortar la exfil y preservar logs | Borrar logs "para limpiar" |
| DDoS | Scrubbing y rate limit upstream | Cambiar passwords de forma masiva |
| Insider | Revocar acceso e implicar a legal/HR | Confrontar sin evidencia |
| Compromiso de domain admin | Reset planificado de KRBTGT y PAM | Quedarse solo con un scan antivirus |

**Regla:** preserva la **evidencia** y la **cadena de custodia** antes de cualquier borrado agresivo.

## Malware analysis niveles

El análisis sube de nivel según lo que necesites averiguar.

| Nivel | Qué es |
|-------|--------|
| Static | Strings, hashes, PE headers |
| Dynamic | Ejecución en sandbox |
| Manual | Debugger avanzado (en lab aislado) |

## Comunicación {#comunicacion}

- Avisa a legal, a los reguladores, a PR y a los clientes según el sector.
- **Distractor:** anunciar en público antes de contener el incidente.

## Playbooks y SOAR

- Automatiza el enriquecimiento (WHOIS, VT), pero no automatices el wipe en producción sin aprobación.

## BCP vs IR

Son tres planes distintos que el examen mezcla a propósito.

- BCP es la continuidad del negocio, en sentido amplio.
- IR responde a un evento de seguridad específico.
- DR es el subconjunto que recupera la IT.

## Escenarios

| Pregunta | Mejor |
|----------|-------|
| IOC en 3 hosts | Contener los hosts, buscar movimiento lateral y parchear el vector |
| Phishing reportado | Poner el correo en cuarentena, buscar quién hizo clic y resetear si hubo creds |
| After action | Documentar el timeline y actualizar los controles |
