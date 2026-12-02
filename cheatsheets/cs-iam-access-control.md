# Cheatsheet -- IAM y control de acceso (CAS-005)

Dominios 2.4 y 3.1.

## Modelos de acceso

| Modelo | Regla | Ejemplo | Error tipico |
|--------|-------|---------|--------------|
| DAC | Dueno decide | NTFS owner | Confundir con RBAC |
| MAC | Etiquetas sistema | Militar/clasificado | "Admin elige" -> NO |
| RBAC | Rol -> permisos | Active Directory groups | Rol mal disenado |
| ABAC | Politica atributos | Cloud IAM policy | Mas flexible, complejo |

**Heuristica:** Cloud con condiciones (IP, tags, hora) -> **ABAC**. Clasificacion obligatoria -> **MAC**.

## Federacion y protocolos

| Protocolo | Uso | Token / artefacto |
|-----------|-----|---------------------|
| SAML | SSO enterprise, XML | Assertion |
| OAuth 2.0 | Delegacion API | Access token |
| OIDC | Identidad sobre OAuth | ID token + access |
| LDAP | Directorio consulta | Bind, DN |
| Kerberos | AD domain auth | TGT, service ticket |

## MFA y passwordless

- Factores: algo que **sabes / tienes / eres**.
- FIDO2/WebAuthn: resistente phishing, llave cripto.
- **Distractor:** SMS como unico segundo factor en alto riesgo (debil vs SIM swap).

## PAM / JIT

| Control | Beneficio |
|---------|-----------|
| Vault | Sin password admin compartido |
| Session record | Auditoria forense |
| JIT | Ventana minima privilegio |
| LAPS | Password local unico rotado |

## Troubleshooting (3.1)

| Sintoma | Causa probable | Primer chequeo |
|---------|----------------|----------------|
| Login falla todos | IdP caido / clock skew | NTP, status IdP |
| Solo un usuario | MFA desincronizado | Re-enroll token |
| Federacion 1 app | Cert metadata expirado | Renovar firma SAML |
| Grupo no aplica | Replication lag AD | gpupdate / sync |
| Token API invalido | Scope o expiracion | Revisar OAuth client |

## PKI mini

- Cadena: leaf <- intermediate <- root.
- Revocacion: **OCSP** rapido online; **CRL** lista descargable.
- Pinning: fija clave esperada; cuidado con rotacion.

## Escenarios examen

| Escenario | Mejor accion |
|-----------|--------------|
| Cuenta admin comprometida | Revocar sesiones, rotar, PAM audit |
| Proveedor SaaS nuevo | SSO SAML/OIDC, SCIM provision |
| Ex empleado aun accede | Desprovision + revocar tokens refresh |
