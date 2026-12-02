# Cheatsheet -- Incident response (CAS-005)

Dominio 4.4.

## Fases NIST IR

| Fase | Objetivo | Artefactos |
|------|----------|------------|
| Preparation | Listo antes | Playbooks, contactos, herramientas |
| Detection & Analysis | Confirmar y scope | SIEM, EDR, timeline |
| Containment | Limitar dano | Segmentar, bloquear IOC |
| Eradication | Quitar amenaza | Parche, reimage, reset creds |
| Recovery | Volver operar | Restore backup validado |
| Post-incident | Mejorar | RCA, lecciones, metricas |

## Primera accion (vinetas)

| Tipo incidente | Contener primero | Evitar |
|----------------|------------------|--------|
| Ransomware activo | Aislar host, no pagar por defecto | Reboot ciego sin preservar |
| Data breach confirmado | Cortar exfil, preservar logs | Borrar logs "para limpiar" |
| DDoS | Scrubbing, rate limit upstream | Cambiar passwords masivo |
| Insider | Revocar acceso, legal/HR | Confrontar sin evidencia |
| Compromiso domain admin | Reset KRBTGT planificado, PAM | Solo antivirus scan |

**Regla:** Preservar **evidencia** y **cadena de custodia** antes de borrado agresivo.

## Malware analysis niveles

| Nivel | Que es |
|-------|--------|
| Static | Strings, hashes, PE headers |
| Dynamic | Sandbox ejecucion |
| Manual | Debugger avanzado (lab aislado) |

## Comunicacion

- Legal, regulatorio, PR, clientes segun sector.
- **Distractor:** Anunciar publico antes de contener.

## Playbooks y SOAR

- Automatizar enriquecimiento (WHOIS, VT), no automatizar wipe produccion sin aprobacion.

## BCP vs IR

- BCP: continuidad negocio amplia.
- IR: evento seguridad especifico.
- DR: subconjunto recuperacion IT.

## Escenarios

| Pregunta | Mejor |
|----------|-------|
| IOC en 3 hosts | Contener hosts, hunt lateral, patch vector |
| Phishing reportado | Cuarentena correo, buscar clicks, reset si creds |
| After action | Documentar timeline, actualizar controles |
