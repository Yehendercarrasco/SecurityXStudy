# Semana 07 — IAM troubleshooting y seguridad de endpoints (IAM troubleshooting & endpoint hardening)

> [!KEY] Esta semana
> Esta semana aprendes dos cosas. La primera es **diagnosticar** fallos de identidad: Kerberos, SAML, OIDC, MFA, 802.1X, políticas IAM en la nube, secretos, acceso condicional y privilegios. La segunda es **endurecer y vigilar** endpoints y servidores, con application control, EDR, logging, LAPS, SELinux, MDM, baselines y las TTPs del temario vistas desde la defensa. Es la mayor parte del dominio 3 (31 % del examen), donde casi todo llega en forma de log o de mensaje de error, así que practicar a leerlos te da mucha ventaja. Calcula unas 9 h.

> [!TIP] Repaso exprés
> ¿Te falta base para esta semana? La tienes resumida en la [Semana 00 · Nivelación](../semana-00-nivelacion/README.md): [Security+ · identidad y acceso](../semana-00-nivelacion/teoria-security-plus.md#sp-iam) · [Security+ · malware](../semana-00-nivelacion/teoria-security-plus.md#sp-malware) · [CySA+ · análisis de endpoint](../semana-00-nivelacion/teoria-cysa-plus.md#cy-endpoint).

## Objetivos CAS-005

- **3.1** *Given a scenario, troubleshoot common issues with identity and access management (IAM) components in an enterprise environment.* — Dado un escenario, diagnostica problemas comunes de componentes IAM en un entorno empresarial.
- **3.2** *Given a scenario, analyze requirements to enhance the security of endpoints and servers.* — Dado un escenario, analiza requisitos para reforzar la seguridad de endpoints y servidores.

## Plan de estudio

| Sesión | Qué hacer | Duración |
|---|---|---|
| 1 | Teoría §1–§2: sujetos y Kerberos (diagrama de fallos, eventos 4768/4769/4771) | 90 min |
| 2 | Teoría §3–§5: SAML, OAuth/OIDC, MFA, bucles de SSO y SAE (árbol de decisión) | 90 min |
| 3 | Teoría §6–§9: 802.1X/EAP, biometría, secretos y acceso condicional | 75 min |
| 4 | Teoría §10–§12: IAM cloud, logging, PIM/PAM, identity proofing y federation | 75 min |
| 5 | [Lab 17 — IAM help desk](../labs/lab-17-iam-troubleshooting/index.html) | 60 min |
| 6 | Teoría §13–§18: capas del endpoint, application control, EDR, logging, LAPS, host firewall, HIDS y FIM | 90 min |
| 7 | Teoría §19–§21: SELinux, browser isolation, configuration management, MDM y TTPs (ficha por ficha) | 90 min |
| 8 | Teoría §22 + resumen en inglés + glosario, y práctica de 3.1 y 3.2 | 60 min |

## Materiales

- Teoría: [teoria.md](teoria.md) (6 diagramas, tablas de errores y eventos, tabla de decisiones y glosario de 55 términos)
- Labs: [Lab 17 — IAM help desk](../labs/lab-17-iam-troubleshooting/index.html)
- Preguntas: [Práctica 3.1](../evaluaciones/practica.html?obj=3.1) · [Práctica 3.2](../evaluaciones/practica.html?obj=3.2)
- Repaso previo: [semana 05 — acceso, SAML, OAuth y OIDC](../semana-05-arch-access/teoria.md) · [semana 06 — Zero Trust](../semana-06-arch-cloud-zt/teoria.md)

## Autoevaluación

> [!QUIZ] Un log de Kerberos muestra el código 0x25. ¿Qué es y qué corriges?
> Es **KRB_AP_ERR_SKEW**: el reloj del cliente se desfasa más que la tolerancia (5 minutos por defecto). Se corrige **sincronizando la hora** (NTP o la jerarquía del dominio), no ampliando la tolerancia.

> [!QUIZ] ¿Por qué un SPN duplicado hace que los usuarios caigan a NTLM?
> Porque el KDC necesita **una sola cuenta** por SPN para saber con qué clave cifrar el ticket. Con dos cuentas no puede decidir y el cliente recurre a NTLM. Se localiza el duplicado con `setspn -X` y se elimina con `setspn -D`.

> [!QUIZ] Tras renovar el certificado del IdP, todos fallan en un SaaS con SAML. ¿Qué actualizas?
> La **metadata (el certificado de firma)** del IdP en el SP. Lo ideal es consumir la metadata por URL y mantener un periodo de solapamiento en el que ambos certificados sean válidos.

> [!QUIZ] ¿Cuál es la diferencia entre una trust policy y una permissions policy en AWS?
> La **trust policy** dice **quién puede asumir** el rol (`sts:AssumeRole`), y la **permissions policy** dice **qué puede hacer** una vez que lo asume. Recuerda que un **explicit deny** en cualquier capa vence a todos los allow.

> [!QUIZ] ¿Por qué una allow-list vence a una deny-list ante malware nuevo?
> Porque la allow-list bloquea **todo lo que no está aprobado**, incluido lo desconocido. La deny-list solo bloquea lo que alguien ya identificó antes.

> [!QUIZ] Un servidor Apache con SELinux en enforcing devuelve 403 tras mover los ficheros. ¿Qué haces y qué no?
> Revisas `ls -Z` y el AVC, y corriges el **contexto** con `semanage fcontext` y `restorecon`. **No** desactivas SELinux ni usas `chmod 777`.

## Checklist

- [ ] Has leído la teoría y entiendes los diagramas
- [ ] Has completado el Lab 17 con ≥ 85 %
- [ ] Has hecho la práctica de 3.1 y 3.2 con ≥ 80 %
- [ ] Sabes interpretar de memoria los códigos 0x25, 0x7 y 0x18 de Kerberos y los eventos 4688, 4104, 1102 y Sysmon 1/10
- [ ] Has anotado en tu error log 10 términos nuevos del glosario
