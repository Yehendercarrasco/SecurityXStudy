# Cheatsheet -- IAM y control de acceso (CAS-005)

Dominios 2.4 y 3.1. Sirve para elegir modelo de acceso, protocolo y diagnóstico.

## Modelos de acceso

La tabla compara quién decide el acceso en cada modelo.

| Modelo | Regla | Ejemplo | Error típico |
|--------|-------|---------|--------------|
| DAC | Decide el dueño | NTFS owner | Confundir con RBAC |
| MAC | Etiquetas del sistema | Militar/clasificado | "El admin elige" -> NO |
| RBAC | Rol -> permisos | Grupos de Active Directory | Rol mal diseñado |
| ABAC | Política por atributos | Cloud IAM policy | Más flexible, pero más complejo |

**Heurística:** si el cloud aplica condiciones (IP, tags, hora), la respuesta es **ABAC**; si hay clasificación obligatoria, es **MAC**.

## Federación y protocolos {#federacion-y-protocolos}

Cada protocolo resuelve un problema distinto; la columna final es el artefacto que aparece en los logs.

| Protocolo | Uso | Token / artefacto |
|-----------|-----|---------------------|
| SAML | SSO enterprise, XML | Assertion |
| OAuth 2.0 | Delegación de API | Access token |
| OIDC | Identidad sobre OAuth | ID token + access |
| LDAP | Consulta de directorio | Bind, DN |
| Kerberos | Autenticación en dominio AD | TGT, service ticket |

## MFA y passwordless

- Los factores son algo que **sabes**, algo que **tienes** y algo que **eres**.
- FIDO2/WebAuthn resiste el phishing porque usa una llave criptográfica.
- **Distractor:** el SMS como único segundo factor en alto riesgo es débil frente al SIM swap.

## PAM / JIT

La tabla dice qué problema resuelve cada control de privilegios.

| Control | Beneficio |
|---------|-----------|
| Vault | Evita compartir el password de admin |
| Session record | Auditoría forense |
| JIT | Ventana mínima de privilegio |
| LAPS | Password local único y rotado |

## Troubleshooting (3.1)

Parte del síntoma, piensa en la causa probable y haz primero el chequeo de la última columna.

| Síntoma | Causa probable | Primer chequeo |
|---------|----------------|----------------|
| Falla el login de todos | IdP caído / clock skew | NTP, estado del IdP |
| Falla solo un usuario | MFA desincronizado | Re-enroll del token |
| Falla la federación en una app | Cert de metadata expirado | Renovar la firma SAML |
| La política de grupo no se aplica | Replication lag en AD | gpupdate / sync |
| Token de API inválido | Scope o expiración | Revisar el OAuth client |

## PKI mini

- La cadena es leaf, intermediate y root, y cada una firma a la anterior.
- Para revocar, **OCSP** responde rápido y online, y **CRL** es una lista descargable.
- El pinning fija la clave esperada, así que cuidado con la rotación.

## Escenarios examen

| Escenario | Mejor acción |
|-----------|--------------|
| Cuenta admin comprometida | Revocar sesiones, rotar y auditar con PAM |
| Proveedor SaaS nuevo | SSO con SAML/OIDC y provisión con SCIM |
| Un ex empleado aún accede | Desprovisionar y revocar los refresh tokens |
