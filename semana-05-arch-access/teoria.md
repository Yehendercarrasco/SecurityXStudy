# Semana 05 — Diseño de acceso, autenticación y autorización + arquitectura PKI (Access, authentication & authorization design + PKI architecture)

> [!KEY] Qué vas a dominar
> Vas a aprender cómo se diseña la identidad de una empresa de punta a punta. Primero, cómo nace, cambia y muere una cuenta (**provisioning/deprovisioning**). Después, cómo un usuario entra una sola vez y usa cien aplicaciones (**federation** y **SSO** con SAML, OAuth 2.0 y OIDC). Luego, cómo se decide en tiempo real si se le deja pasar (**conditional access**, **attestations**, **PDP/PEP** y los modelos de control de acceso). Y por último, cómo se construye y se opera la PKI empresarial que sostiene todo lo anterior. CompTIA lo pregunta casi siempre como escenario: *"Which of the following designs BEST meets the requirements?"*.
> **Objetivos CAS-005:** 2.4 (Given a scenario, apply security concepts to the design of access, authentication, and authorization systems)

:::toc

## 0. Fundamentos previos {#fundamentos}

> [!TIP] Repaso exprés
> Si algo de esta sección te suena nuevo, repásalo en la Semana 00: [Security+ · identidad y acceso](../semana-00-nivelacion/teoria-security-plus.md#sp-iam) · [Network+ · puertos y protocolos](../semana-00-nivelacion/teoria-network-plus.md#np-puertos) · [Network+ · DNS, DHCP, NTP y syslog](../semana-00-nivelacion/teoria-network-plus.md#np-servicios).

El examen mezcla a propósito cuatro preguntas que parecen la misma y no lo son. **Identification** responde a *¿quién dices ser?* (escribes `lucia.ortega`). **Authentication** responde a *¿lo puedes demostrar?* (contraseña más llave FIDO2). **Authorization** responde a *¿qué puedes hacer?* (leer nóminas, pero no aprobarlas). Y **accounting** responde a *¿qué hiciste?*, es decir, el *audit trail* o rastro de auditoría.

Antes de entrar en materia, fija tres ideas que vas a usar en todas las secciones:

- **Factores.** Hay tres categorías: algo que sabes, algo que tienes y algo que eres. La ubicación y el comportamiento no son factores, son **señales de contexto**. **MFA** (*multi-factor authentication*) exige categorías distintas: contraseña más pregunta secreta sigue siendo un solo factor, porque las dos son "algo que sabes".
- **Sesión y token.** Cuando te autenticas, el servidor te entrega una cookie o un token, y a partir de ese momento lo que hay que proteger es ese artefacto. Un **bearer token** funciona para quien lo tenga en la mano, igual que un billete: el comercio no pregunta de quién es.
- **Criptografía y PKI básicas** (semana 01). Repasa lo que te suene difuso: [clave pública/privada](../semana-01-fundamentos/teoria-cripto-pki.md#asimetrica) (el buzón: todos meten cartas, solo la llave privada las saca), [firma digital](../semana-01-fundamentos/teoria-cripto-pki.md#firma-digital), [certificados](../semana-01-fundamentos/teoria-cripto-pki.md#certificados) y [cadena de confianza](../semana-01-fundamentos/teoria-cripto-pki.md#cadena-de-confianza), [CSR](../semana-01-fundamentos/teoria-cripto-pki.md#csr), [TLS 1.3](../semana-01-fundamentos/teoria-cripto-pki.md#tls), [CRL y OCSP](../semana-01-fundamentos/teoria-cripto-pki.md#revocacion), [tipos de certificado](../semana-01-fundamentos/teoria-cripto-pki.md#tipos-de-certificado) y [dónde viven las claves](../semana-01-fundamentos/teoria-cripto-pki.md#donde-viven-las-claves).

> [!REMEMBER] Los principios que deciden casi todas las respuestas de esta semana
> Cuando dudes entre dos opciones, elige la que cumpla más de estos cinco principios: **least privilege** (también en el tiempo, no solo en el alcance), **separation of duties**, decisión centralizada (IdP, PDP, CA) con aplicación distribuida (PEP), ciclo de vida automatizado y credenciales cortas y ligadas a hardware.

## 1. Ciclo de vida de la identidad: provisioning y deprovisioning {#provisioning}

Piensa en la última vez que alguien dejó tu empresa. ¿Cuánto tardó su cuenta del CRM en desaparecer? Si la respuesta es "no lo sé", ya tienes el problema que resuelve esta sección.

**La idea en una frase:** una identidad nace, cambia y muere, y cada una de esas transiciones debe ejecutarse sola a partir de una **authoritative source** (*fuente autoritativa*), porque las fugas de acceso no aparecen en el estado estable sino en los cambios.

> [!ANALOGY] La tarjeta-llave del hotel
> En el **check-in**, recepción comprueba tu documento (eso es el *identity proofing*) y programa una tarjeta para tu habitación y el gimnasio. Si **cambias de habitación**, te reprograman la tarjeta: no te dan una segunda que abra las dos. En el **check-out**, la tarjeta deja de funcionar a la hora prevista, la devuelvas o no.
> *Dónde se rompe:* en el hotel todas las puertas consultan un único sistema. En una empresa hay cientos de aplicaciones, cada una con su propia base de usuarios; por eso hacen falta la federación (una sola autenticación) y **SCIM** (un solo canal de altas y bajas).

### 1.1 Joiner-mover-leaver (JML) {#jml}

Antes de automatizar, hay que entender qué le pasa a una cuenta a lo largo de su vida. El modelo **joiner-mover-leaver** la divide en tres momentos: alguien entra, alguien cambia de puesto y alguien se va. La figura muestra quién manda en cada paso: RR. HH. es la fuente de la verdad, el IdP o la plataforma de gobierno calcula qué acceso corresponde y SCIM lo reparte a cada aplicación.

![Ciclo joiner-mover-leaver: RR. HH. como fuente autoritativa, el IdP/IGA calcula el acceso y SCIM lo propaga a cada aplicación](../shared/img/w05-jml-scim.svg)

> [!HOW] Qué ocurre en cada transición
> 1. **Fuente autoritativa.** Es el HRIS (el sistema de recursos humanos) para los empleados y el sistema de proveedores para los contractors, siempre con **fecha de fin**. El IdP no inventa personas: las recibe de ahí, así que si RR. HH. no registra una baja, nadie más se entera.
> 2. **Joiner.** El IdP o la plataforma de **identity governance and administration (IGA)**, que es el software que decide y audita quién tiene qué acceso, crea la identidad. Después se hace el proofing, se entrega una credencial inicial de un solo uso para que la persona registre su MFA y se asigna el **birthright access**, el acceso básico que trae cualquier puesto (correo, intranet).
> 3. **Mover.** Se **añade** lo que necesita el puesto nuevo y se **retira** lo del anterior. Si solo se añade, aparece el **privilege creep**: permisos que se acumulan con los años. Por eso el nuevo manager certifica el acceso en una **access review**.
> 4. **Leaver.** Se **deshabilita** la cuenta (se borra solo cuando termina la retención), se **revocan sesiones y refresh tokens** (un token ya emitido sigue funcionando hasta que caduca), se desactiva la cuenta en cada aplicación, se rotan los secretos compartidos que la persona conocía y se recuperan el badge y los equipos.

> [!WHY] ¿Por qué tanto énfasis en las transiciones?
> Porque las **orphaned accounts** (cuentas de personas que ya no están) y el privilege creep son hallazgos de auditoría constantes y, además, vectores reales de ataque. Piensa en el ex-empleado que sigue entrando al CRM, o en el veterano con permisos de tres puestos distintos cuya cuenta termina en manos de un atacante: cuantos más permisos acumulados, más daño puede hacer quien la robe.

### 1.2 SCIM {#scim}

El problema de fondo es cómo avisar a cien aplicaciones de que Marta ya no trabaja aquí. Hacerlo a mano no escala, y cada fabricante tenía su propia API. **SCIM 2.0** (*System for Cross-domain Identity Management*: RFC 7643 para el esquema, RFC 7644 para el protocolo) estandariza ese canal. Es una API REST con JSON para crear, modificar y borrar usuarios y grupos en otro dominio. El IdP actúa como **SCIM client** y cada aplicación expone las rutas `/Users` y `/Groups`. En la jerga de SCIM, la aplicación es el *service provider*; no lo confundas con el SP de SAML.

El ejemplo siguiente es lo que viaja por la red cuando se da de baja a un leaver: una petición HTTP `PATCH` que cambia el atributo `active` a `false`. No borra al usuario, lo desactiva.

```http SCIM: desactivar a un leaver (RFC 7644 §3.5.2)
PATCH /scim/v2/Users/2819c223-7f76-453a-919d-413861904646 HTTP/1.1
Host: crm.saas.example
Authorization: Bearer eyJhbGciOi...
Content-Type: application/scim+json

{
  "schemas": ["urn:ietf:params:scim:api:messages:2.0:PatchOp"],
  "Operations": [{ "op": "replace", "path": "active", "value": false }]
}
```

> [!EXAM] Cómo lo verás en inglés
> - *"...automatically **provision and deprovision** accounts in SaaS applications when HR records change"* → **SCIM** desde el HRIS.
> - *"...a former employee still had CRM access two months after leaving"* → falta **automated deprovisioning** (y una **access review**).
> - Colocaciones que conviene reconocer: *provision an account*, *revoke access*, *orphaned account*, *privilege creep*, *access recertification*.

> [!TRAP] Distractores típicos
> - **JIT provisioning** (la aplicación crea la cuenta en el primer login con los atributos de la assertion) **no da de baja a nadie**. Para el deprovisioning hace falta SCIM o la API de la aplicación.
> - *JIT provisioning* (crear la cuenta) no es lo mismo que *JIT access* (elevar privilegios durante un rato, §5.6). Comparten las siglas, no el significado.

### 1.3 Credential management {#credential-management}

Una credencial pasa por cinco momentos, y en cada uno puede fallar: su **emisión** (solo tras el proofing), su **almacenamiento**, su **rotación**, su **recuperación** y su **revocación**. Gestionarlas es controlar esos cinco puntos. Según el tipo de credencial, cambia cómo se hace:

- **Contraseñas.** Se guardan con un hash lento y con salt (bcrypt, Argon2, PBKDF2), de modo que robar la base de datos no entregue las contraseñas. NIST SP 800-63B pide longitud, comprobar las contraseñas contra listas filtradas y **no forzar cambios periódicos** salvo compromiso, porque la rotación por calendario produce `Verano2026!` → `Otoño2026!`.
- **Cuentas privilegiadas.** Necesitan **phishing-resistant MFA** (FIDO2/WebAuthn, smart card). El OTP por SMS y las notificaciones push caen ante los proxies de phishing y ante el *MFA fatigue* (bombardear al usuario con avisos hasta que acepta uno).
- **Secretos de máquina.** Van en un **vault** con rotación o con *dynamic secrets* (secretos que se crean al pedirlos y caducan solos). Los privilegiados van en **PAM** (*privileged access management*), con *check-out*, grabación de la sesión y rotación tras el uso.
- **Recuperación de cuenta.** Es el eslabón débil. Quien llama al help desk haciéndose pasar por un directivo para "resetear el MFA" se salta toda la criptografía, así que la recuperación exige re-proofing o una verificación fuera de banda.

### 1.4 Identity proofing {#identity-proofing}

¿Cómo sabes que la persona que acaba de aceptar un empleo remoto es quien dice ser? Esa pregunta se responde una vez, antes de dar ninguna credencial.

**La idea en una frase:** el *identity proofing* demuestra que la persona es quien dice ser antes de entregarle una credencial. Ocurre **una vez en el alta** (y en la recuperación de cuenta); la autenticación, en cambio, ocurre en cada login. Tiene tres pasos:

1. **Resolution:** identificar a un individuo único.
2. **Validation:** comprobar que la evidencia es auténtica, por ejemplo leyendo el chip NFC del pasaporte.
3. **Verification:** confirmar que quien está delante es su dueño, comparando su cara con la foto y aplicando **liveness detection** (comprobar que es una persona viva y no una foto).

NIST **SP 800-63A-4** (final, julio de 2025) define los **identity assurance levels**. La tabla te ayuda a elegir el nivel según cuánto riesgo asume el servicio si se equivoca de persona:

| Nivel | Qué exige (resumen) |
|---|---|
| "No IAL" | El servicio no necesita saber quién eres: sin proofing |
| IAL1 | Valida los atributos básicos contra fuentes fiables; remoto o presencial |
| IAL2 | Más evidencia y validación/verificación más rigurosas; remoto o presencial |
| IAL3 | Sesión presencial supervisada por un agente entrenado (o kiosco controlado) y captura biométrica |

> [!NOTE] Ojo con el material antiguo
> En la revisión 3, IAL1 significaba "sin proofing"; en la 4 ya exige un proofing básico. Sus hermanas son **AAL** (el nivel del autenticador, SP 800-63B) y **FAL** (el nivel de la assertion federada, SP 800-63C).

> [!EXAM] Pistas del enunciado
> *"...verify remote contractors' identity **before issuing credentials**"* → **identity proofing** remoto IAL2 (documento más biometría con liveness). Las preguntas de conocimiento ("¿cómo se llamaba tu primera mascota?") son débiles, porque esos datos se compran.

### 1.5 Service accounts y workload identities {#service-accounts}

Cuando alguien necesita que un script se conecte a una base de datos, lo más rápido es crear un usuario, ponerle una contraseña y pegarla en el script. Así nacen las **service accounts**, y por eso suelen ser la identidad peor gestionada de la empresa. Las identidades no humanas (servicios, scripts, pipelines, contenedores) ya superan en número a las personas, y el patrón de fallo se repite: contraseña eterna escrita en un script, pertenencia a *Domain Admins*, inicio de sesión interactivo permitido y ningún dueño asignado.

La solución es subir poco a poco por una escalera, hasta llegar a no tener ningún secreto que robar.

> [!HOW] De peor a mejor: cómo se autentica un servicio
> 1. **Contraseña estática en un archivo.** Se copia, no rota y nadie sabe quién la conoce.
> 2. **Secreto en un vault con rotación.** Es mejor, pero sigue habiendo un secreto que proteger.
> 3. **Cuenta gestionada por la plataforma.** La **group Managed Service Account (gMSA)** de Active Directory tiene una contraseña aleatoria de 240 bytes que AD rota sola (cada 30 días por defecto); solo los equipos autorizados pueden recuperarla y requiere una **KDS root key**. En la nube, las **managed identities** (Azure) o los **IAM roles** de una instancia o función (AWS) entregan credenciales temporales sin secretos en el código.
> 4. **Workload identity federation.** Un workload externo (por ejemplo, un pipeline de GitHub Actions) presenta un token OIDC firmado por su emisor. La nube confía en ese emisor, comprueba claims como el repositorio y el entorno, y devuelve credenciales que duran minutos. No queda ninguna clave de larga duración en el CI.

Así se crea una gMSA en Active Directory. Fíjate en que el administrador nunca escribe una contraseña: la cuenta la genera y la rota AD.

```powershell gMSA en Active Directory
Add-KdsRootKey -EffectiveImmediately   # una sola vez; espera a que replique entre los DCs
New-ADServiceAccount -Name svc-reports -DNSHostName svc-reports.corp.altamira.example `
  -PrincipalsAllowedToRetrieveManagedPassword "SG-Reports-Servers"
Install-ADServiceAccount -Identity svc-reports   # en cada servidor autorizado
Test-ADServiceAccount -Identity svc-reports
```

Y esta es la política de confianza que permite a un pipeline de GitHub Actions asumir un rol de AWS sin ninguna clave guardada. La política es un documento JSON que vive en el rol de AWS.

```json Trust policy de AWS para GitHub Actions (workload identity federation)
{
  "Effect": "Allow",
  "Principal": { "Federated": "arn:aws:iam::111122223333:oidc-provider/token.actions.githubusercontent.com" },
  "Action": "sts:AssumeRoleWithWebIdentity",
  "Condition": {
    "StringEquals": {
      "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
      "token.actions.githubusercontent.com:sub": "repo:altamira/billing-api:environment:production"
    }
  }
}
```

> [!WHY] ¿Por qué la condición sobre `sub` es lo más importante del JSON?
> Porque el emisor es el mismo para **todos** los repositorios de GitHub: sin esa condición, cualquier repositorio del mundo podría asumir el rol. La condición `sub` lo limita a un repositorio y un entorno concretos. A esto súmale la higiene mínima de toda service account: una por servicio, con dueño, sin login interactivo, fuera de los grupos privilegiados y con alertas si se usa desde un host inesperado.

> [!EXAM] Pistas del enunciado → respuesta
> - *"...the service account password is in scripts on several Windows servers and never changes"* → **gMSA**.
> - *"...a cloud application must access storage **without storing credentials**"* → **managed identity / IAM role**.
> - *"...eliminate **long-lived access keys** in the CI/CD pipeline"* → **workload identity federation**.

> [!TRAP] Distractores típicos
> "Cifrar el archivo de configuración", "usar una variable de entorno" o "rotar a mano cada 90 días" mejoran algo, pero la respuesta MEJOR **elimina el secreto**. Y una cuenta de administrador compartida por todos los servicios rompe *least privilege* y la trazabilidad, porque en el log todas las acciones parecen del mismo actor.

> [!QUIZ] Un empleado pasa de Finanzas a Logística y seis meses después sigue aprobando pagos. ¿Qué falló?
> El **mover**: se añadió el acceso nuevo sin retirar el antiguo (**privilege creep**). Lo evitan un JML automatizado que recalcule el acceso en cada traslado, una **access review** del nuevo manager y una regla de **separation of duties**.

## 2. Federation y SSO: IdP, SP y la relación de confianza {#federacion}

Imagina que cada aplicación de tu empresa guarda su propia lista de usuarios y contraseñas. Un empleado acaba con veinte contraseñas, el help desk con veinte tipos de reseteo, y el equipo de seguridad con veinte sitios donde activar el MFA y revisar los logs. La salida lógica es que las aplicaciones dejen de autenticar y deleguen esa tarea en un solo sistema de confianza. Eso es la federación.

**La idea en una frase:** **federation** es acordar de antemano que un sistema acepte la autenticación hecha por otro; **single sign-on (SSO)** es la experiencia resultante: te autenticas una vez y entras en muchas aplicaciones.

> [!ANALOGY] El pasaporte en la frontera
> Tu país (el **identity provider, IdP**) te identifica y expide un pasaporte firmado. El país de destino (el **service provider, SP**, o *relying party*) no vuelve a investigarte: confía en el emisor por un acuerdo previo (la **trust relationship**) y solo comprueba la firma, la caducidad y que el documento vale para ese país.
> *Dónde se rompe:* un pasaporte dura años y sirve en cualquier frontera; una assertion dura minutos, va dirigida a **un** SP (la *audience*) y a menudo es de un solo uso.

Los tres actores y el acuerdo que los une son estos:

- **IdP.** Autentica al usuario (con MFA y acceso condicional) y emite assertions o tokens firmados. Ejemplos: Entra ID, Okta, AD FS, Keycloak.
- **SP / relying party (RP).** Es la aplicación que confía en el IdP. Cada protocolo le pone su nombre: SAML dice SP, OIDC dice RP, y OAuth habla de *client* y *resource server*.
- **Relación de confianza.** Se configura antes del primer login intercambiando **metadata**. En SAML es un archivo XML con el `entityID`, las URLs de SSO y del **Assertion Consumer Service (ACS)** (el punto donde el SP recibe la assertion) y el **certificado de firma**. En OIDC es el documento `/.well-known/openid-configuration`, que incluye el `jwks_uri` con las claves públicas, más el registro del cliente (`client_id`, *redirect URIs*).

> [!WHY] ¿Por qué federar y qué precio tiene?
> Ganas un solo lugar para MFA, acceso condicional, bajas y auditoría, y unas aplicaciones que **nunca ven la contraseña**. El precio es que **la clave de firma del IdP se convierte en la joya de la corona**: quien la robe puede fabricar assertions para cualquier usuario (**Golden SAML**, visto en la campaña de SolarWinds contra AD FS). Por eso se guarda en un HSM y se planifica su **rotación**: publicas el certificado nuevo en la metadata antes del cambio, porque si caduca sin aviso fallan todos los logins a la vez.

### 2.1 SAML 2.0 {#saml}

**SAML 2.0** (*Security Assertion Markup Language*, estandarizado por OASIS) es el protocolo clásico del SSO web empresarial. Está construido sobre XML: el IdP emite una **assertion** firmada, que es un documento XML que dice quién es el usuario, cómo y cuándo se autenticó y qué atributos tiene.

El flujo más habitual empieza en la aplicación, no en el IdP. La figura lo resume y los pasos siguientes cuentan quién envía qué a quién.

![Flujo SAML 2.0 SP-initiated: AuthnRequest por HTTP-Redirect, autenticación en el IdP, Response firmada por HTTP-POST al ACS y validación en el SP](../shared/img/w05-saml-sp-initiated.svg)

> [!HOW] SP-initiated SSO paso a paso
> 1. El usuario abre `https://app.altamira.example/reports` sin sesión. La aplicación no sabe quién es.
> 2. El SP genera un `AuthnRequest` con un ID único (`_a91f`) y redirige al navegador hacia el IdP. Con el **HTTP-Redirect binding**, el mensaje va comprimido y en base64 en el parámetro `SAMLRequest` de la URL; `RelayState` recuerda a dónde iba el usuario.
> 3. El IdP autentica al usuario (o reutiliza su sesión SSO si ya la tenía) y aplica sus políticas.
> 4. El IdP devuelve la `Response` con la **assertion firmada** dentro de un formulario HTML que se auto-envía al **ACS** del SP. Este es el **HTTP-POST binding**.
> 5. El SP valida la **firma** con el certificado de la metadata, el `Issuer`, la `Audience` (que sea él mismo), el `Destination`/`Recipient` (que sea su ACS), el `InResponseTo` (que responda a **su** `_a91f`) y la ventana `NotBefore`/`NotOnOrAfter` (de ahí la importancia de NTP: si los relojes difieren, la assertion parece caducada o futura).
> 6. El SP crea **su propia sesión** y redirige al usuario a `RelayState`.

Esta es la assertion que viaja en el paso 4, recortada. Fíjate en cómo cada campo responde a una comprobación del paso 5: `Issuer` (quién la emite), `InResponseTo` y `Recipient` (a qué petición y a qué ACS va dirigida), `Conditions` (cuánto dura y para quién) y `AuthnStatement` (cómo se autenticó el usuario).

```xml Assertion SAML (recortada)
<saml:Assertion xmlns:saml="urn:oasis:names:tc:SAML:2.0:assertion"
                ID="_7c1d0e" IssueInstant="2026-12-01T15:00:05Z" Version="2.0">
  <saml:Issuer>https://login.altamira.example/saml</saml:Issuer>
  <ds:Signature xmlns:ds="http://www.w3.org/2000/09/xmldsig#">…</ds:Signature>
  <saml:Subject>
    <saml:NameID Format="urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress">lucia.ortega@altamira.example</saml:NameID>
    <saml:SubjectConfirmation Method="urn:oasis:names:tc:SAML:2.0:cm:bearer">
      <saml:SubjectConfirmationData InResponseTo="_a91f" NotOnOrAfter="2026-12-01T15:05:05Z"
                                    Recipient="https://app.altamira.example/saml/acs"/>
    </saml:SubjectConfirmation>
  </saml:Subject>
  <saml:Conditions NotBefore="2026-12-01T14:59:05Z" NotOnOrAfter="2026-12-01T15:05:05Z">
    <saml:AudienceRestriction>
      <saml:Audience>https://app.altamira.example/saml/metadata</saml:Audience>
    </saml:AudienceRestriction>
  </saml:Conditions>
  <saml:AuthnStatement AuthnInstant="2026-12-01T15:00:01Z" SessionIndex="_s-31b2">
    <saml:AuthnContext>
      <saml:AuthnContextClassRef>urn:oasis:names:tc:SAML:2.0:ac:classes:PasswordProtectedTransport</saml:AuthnContextClassRef>
    </saml:AuthnContext>
  </saml:AuthnStatement>
  <saml:AttributeStatement>
    <saml:Attribute Name="department"><saml:AttributeValue>Finance</saml:AttributeValue></saml:Attribute>
  </saml:AttributeStatement>
</saml:Assertion>
```

Tres detalles de seguridad completan el cuadro:

- **Firmar** (XML Signature) da integridad y garantiza el origen. El SP debe comprobar que la firma cubre **exactamente** el elemento que utiliza; si no lo hace, queda expuesto al **XML Signature Wrapping**, donde el atacante deja intacto el bloque firmado y coloca al lado otro sin firmar que es el que la aplicación termina leyendo. Usa librerías mantenidas.
- **Cifrar** (`EncryptedAssertion`, con la clave pública de la metadata **del SP**) protege los atributos frente al propio navegador por el que pasan. Es **opcional**: por defecto la assertion va firmada y en base64, legible por cualquiera.
- **IdP-initiated.** El usuario empieza en el portal del IdP y recibe una `Response` no solicitada. Sin `InResponseTo`, el SP no puede atarla a una petición suya, y eso aumenta el riesgo de replay. Lo más seguro es **SP-initiated**.

> [!EXAM] Cómo lo verás en inglés
> - Términos: *assertion*, *ACS*, *entityID*, *metadata*, *signed/encrypted assertion*, *attribute mapping*, *binding (HTTP-Redirect, HTTP-POST, HTTP-Artifact)*.
> - *"...SSO to an on-premises web app that only supports **XML-based** federation"* → **SAML 2.0** · *"...an assertion issued for HR must not be accepted by payroll"* → **AudienceRestriction** · *"...the assertion is **not yet valid**"* → **clock skew** (troubleshooting, 3.1).

> [!TRAP] Distractores típicos
> "SAML para que una app móvil llame a una API": SAML es SSO web de navegador; para APIs y apps nativas, la respuesta es **OAuth 2.0/OIDC**. Y ojo con otra confusión: SP e IdP no hablan directamente en Redirect y POST, porque todo pasa por el navegador (solo el binding **Artifact** usa un canal trasero).

### 2.2 OAuth 2.0: autorización delegada {#oauth}

Hace unos años, una aplicación de impresión de fotos te pedía tu usuario y contraseña de Gmail para leer tu libreta de contactos. Eso significaba entregarle la llave de toda tu cuenta para que usara una sola puerta, y la única forma de retirarle el acceso era cambiar la contraseña. OAuth nació para resolver exactamente eso.

**La idea en una frase:** **OAuth 2.0** (RFC 6749) permite a una aplicación obtener acceso **limitado** a una API en nombre de un usuario (o en el suyo propio) **sin conocer su contraseña**. Es **autorización**, no autenticación.

> [!ANALOGY] La llave de aparcacoches (valet key)
> Con la llave del aparcacoches arrancas el coche y lo mueves, pero no abres el maletero (esos son los **scopes**) y solo vale esa noche (la **caducidad**). Y no entregas tu llavero entero (tu contraseña).
> *Dónde se rompe:* la llave no le dice al restaurante quién eres. OAuth tampoco le dice a la app quién es el usuario: para eso está **OIDC** (§2.3).

Los cuatro roles que define el RFC 6749 son: el **resource owner** (el usuario), el **client** (la aplicación que pide acceso), el **authorization server (AS)** (autentica al usuario, pide su consentimiento y emite los tokens) y el **resource server (RS)** (la API que guarda los datos).

La figura muestra el flujo recomendado hoy, **Authorization Code con PKCE**. Mírala pensando en un solo truco: el cliente prueba que es el mismo que empezó la petición, sin tener que guardar ningún secreto.

![OAuth 2.0 Authorization Code con PKCE: el cliente envía el hash del code_verifier al pedir autorización y el verifier original al canjear el código](../shared/img/w05-oauth-pkce.svg)

> [!HOW] Authorization Code + PKCE
> 1. El client genera un **`code_verifier`** aleatorio (43-128 caracteres) y calcula **`code_challenge = BASE64URL(SHA-256(code_verifier))`**. El verifier se queda en su memoria; el challenge es solo su huella.
> 2. Redirige al usuario a `/authorize` con `response_type=code`, `client_id`, la `redirect_uri` registrada, los `scope`, un `state` (anti-CSRF) y el `code_challenge` (`S256`).
> 3. El AS autentica al usuario (MFA, acceso condicional) y le pide **consent**: que confirme qué permisos concede.
> 4. El AS redirige a la `redirect_uri` con un **authorization code** de un solo uso.
> 5. El client canjea ese código en `/token` por el **back channel** (una conexión directa servidor a servidor, que no pasa por el navegador), enviando el `code_verifier` original.
> 6. El AS comprueba que el hash del verifier coincide con el `code_challenge` que recibió al principio, y entonces emite el **access token** (y un **refresh token**).
> 7. El client llama a la API con `Authorization: Bearer ...`, y el RS valida la firma o hace *introspection*, además de `aud`, `scope` y `exp`.

Así se ven los dos mensajes clave, con los valores de ejemplo del propio RFC 7636. Compara el `code_challenge` de la primera petición con el `code_verifier` de la segunda: el AS solo emite el token si uno es el hash del otro.

```http Autorización y canje con PKCE (valores de ejemplo del RFC 7636)
GET /authorize?response_type=code&client_id=payroll-web
    &redirect_uri=https%3A%2F%2Fpayroll.altamira.example%2Fcallback
    &scope=openid%20payroll.read&state=af0ifjsldkj&nonce=n-0S6_WzA2Mj
    &code_challenge=E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM&code_challenge_method=S256

POST /token
Content-Type: application/x-www-form-urlencoded

grant_type=authorization_code&code=SplxlOBeZQQYbYS6WxSbIA
&redirect_uri=https%3A%2F%2Fpayroll.altamira.example%2Fcallback&client_id=payroll-web
&code_verifier=dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk
```

> [!WHY] ¿Por qué PKCE?
> Una SPA (*single-page application*, una aplicación web que corre entera en el navegador) o una app móvil es un **public client**: no puede guardar un `client_secret`, porque se extrae del binario o del JavaScript. Sin PKCE, quien intercepte el código (otra app con el mismo esquema de URL, un log de proxy) podría canjearlo. Con PKCE, el código no sirve sin el `code_verifier`, que nunca pasó por el navegador. El BCP de seguridad **RFC 9700** (enero de 2025) dice que los public clients **MUST** usar PKCE y lo recomienda también a los confidential.

No todas las aplicaciones tienen un usuario delante ni un navegador. Por eso OAuth define varios tipos de concesión (*grants*). Esta tabla te dice cuál usar según el escenario, y cuáles están ya desaconsejados:

| Grant | Escenario | Nota de seguridad |
|---|---|---|
| Authorization code + PKCE | Apps con usuario: web, SPA, móvil | La opción por defecto |
| Client credentials | Servicio a servicio, sin usuario | Mejor `private_key_jwt` o mTLS que un secreto |
| Device authorization (RFC 8628) | Smart TV, CLI, sin teclado/navegador | Código en otro dispositivo; ojo al *device code phishing* |
| Refresh token | Mantener la sesión sin login | En public clients, *sender-constrained* o con rotación (RFC 9700) |
| ~~Implicit~~ | Antiguas SPAs | Token en la URL: **SHOULD NOT** (RFC 9700) |
| ~~Password (ROPC)~~ | Apps que piden la contraseña | **MUST NOT** (RFC 9700) |

Los tokens que salen de estos flujos tienen cada uno su papel:

- **Access token.** Tiene vida corta, va destinado a la API (`aud`) y lleva los **scopes**. Suele ser *bearer* (RFC 6750). Los **sender-constrained tokens** (DPoP, RFC 9449; mTLS, RFC 8705) lo atan a una clave del cliente, de modo que robarlo no basta.
- **Refresh token.** Tiene vida larga, solo viaja al AS y es **revocable**.
- **Scopes.** Son la unidad de *least privilege* (`payroll.read` frente a `payroll.write`). Contra el **consent phishing** (una app maliciosa pide scopes amplios y el usuario los aprueba), limita el *user consent*.
- **OAuth 2.1** consolida estas prácticas, pero a finales de 2026 sigue siendo un *Internet-Draft*.

> [!EXAM] Pistas del enunciado → grant
> *"single-page / mobile app"* → **authorization code + PKCE** · *"service-to-service, no user"* → **client credentials** · *"device with limited input"* → **device authorization grant** · *"access the API on behalf of the user **without sharing the password**"* → OAuth · *"users approved a malicious app requesting Mail.Read"* → **illicit consent grant**.

> [!TRAP] Distractores típicos
> - "OAuth autentica al usuario": falso, el access token dice qué puede hacer **el client**, no quién es el usuario.
> - "Guardar el `client_secret` en la app móvil": en un public client no hay secretos; la protección es PKCE.
> - "Permitir device code flow a todos": si nadie lo necesita, **bloquéalo** con acceso condicional (Microsoft lo recomienda).

> [!QUIZ] Una SPA usa el implicit grant y recibe el token en el fragmento de la URL. ¿Qué cambias?
> A **authorization code + PKCE**: el token deja de viajar por la URL (historial, referer, logs) y el código, de un solo uso, no sirve sin el `code_verifier`.

### 2.3 OpenID Connect y el ID token {#oidc}

OAuth tiene un hueco: al terminar el flujo, la aplicación tiene un token para llamar a una API, pero no sabe quién es el usuario que acaba de aprobar. Muchos desarrolladores lo rellenaban de forma improvisada, y cada uno a su manera, con los fallos de seguridad que eso trae. **OpenID Connect** ordena ese hueco.

**La idea en una frase:** **OpenID Connect (OIDC)** añade **identidad** sobre OAuth 2.0: con el scope `openid`, el AS (que ahora se llama *OpenID Provider*) devuelve además un **ID token** que dice **quién se autenticó, cuándo y cómo**. La frase de examen: **"OAuth es autorización; OIDC añade autenticación"**.

La figura desmonta un ID token en sus tres partes y muestra qué comprueba el cliente al recibirlo.

![Anatomía de un ID token JWT: header, payload con claims y firma, más los pasos de validación en el cliente](../shared/img/w05-jwt-id-token.svg)

> [!HOW] El ID token es un JWT firmado
> Un **JSON Web Token (JWT)** es una cadena de texto con tres partes **base64url** separadas por puntos: el **header** (`alg`, `kid`), el **payload** con los **claims** (los datos del token) y la **firma** del IdP sobre los dos anteriores. Los claims obligatorios son `iss` (emisor), `sub` (id estable del usuario en ese emisor), `aud` (el `client_id` destinatario), `exp` e `iat`. Si el client envió un `nonce`, el token **debe** devolverlo. Los opcionales son `auth_time`, `acr` y `amr`.
>
> Al recibirlo, el client valida (OIDC Core §3.1.3.7): la firma con la clave del `jwks_uri` y el `alg` esperado, el `iss` exacto, que `aud` contenga su `client_id`, que `exp` esté en el futuro, que `iat` sea razonable, el `nonce` y, si los pidió, `acr`/`auth_time`.

Este es un ID token de verdad, generado para este módulo, y su decodificación. Observa que decodificarlo no necesita ninguna clave: cualquiera puede leer el contenido, y lo que protege el token es la firma, no el secreto.

```bash Un ID token real (generado para este módulo) y su decodificación
$ echo "$ID_TOKEN"
eyJhbGciOiJSUzI1NiIsImtpZCI6IjIwMjYtMTEtYSIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJodHRwczovL2xvZ2lu
LmFsdGFtaXJhLmV4YW1wbGUiLCJzdWIiOiJ1LThmM2EyMWM3IiwiYXVkIjoicGF5cm9sbC13ZWIiLCJleHAiOjE3OT
YxNDA4MDAsImlhdCI6MTc5NjEzNzIwMCwiYXV0aF90aW1lIjoxNzk2MTM3MTg4LCJub25jZSI6Im4tMFM2X1d6QTJN
aiIsImFtciI6WyJwd2QiLCJtZmEiXSwiZW1haWwiOiJsdWNpYS5vcnRlZ2FAYWx0YW1pcmEuZXhhbXBsZSJ9.VZMsI
09Yu7ky4xeVcbxFR3UQmxm2wwEX-LWY04mT6LJjQtPNPVIaqLzPg4mYXST7XfhIaqRzyIt2HadsWY6zf5sHHVUjTbu…

$ node -e "const [h,p]=process.argv[1].split('.');console.log(Buffer.from(h,'base64url')+'');console.log(Buffer.from(p,'base64url')+'')" "$ID_TOKEN"
{"alg":"RS256","kid":"2026-11-a","typ":"JWT"}
{"iss":"https://login.altamira.example","sub":"u-8f3a21c7","aud":"payroll-web","exp":1796140800,
 "iat":1796137200,"auth_time":1796137188,"nonce":"n-0S6_WzA2Mj","amr":["pwd","mfa"],
 "email":"lucia.ortega@altamira.example"}
```

> [!WHY] ¿Por qué no usar el access token para saber quién es el usuario?
> Porque el access token va dirigido a la **API**, puede ser opaco (una cadena sin estructura legible) y no garantiza nada sobre la autenticación. Si una aplicación acepta como login cualquier access token válido, un atacante le presenta uno emitido para **otra** aplicación y entra (*token substitution*). El ID token lleva `aud` = tu `client_id` y un `nonce` justo para evitarlo.

> [!EXAM] Cómo lo verás en inglés
> - *"...the mobile app must **sign in users** and show their profile"* → **OIDC**.
> - *"...a token captured in another session is replayed"* → **nonce** y `exp` corto.
> - *"...tokens issued for the expense app are accepted by the payroll app"* → falta validar **`aud`**.

> [!TRAP] Distractores típicos
> - **Base64url no es cifrado:** cualquiera lee un JWT, así que no metas nada secreto dentro (para eso existe JWE).
> - Aceptar `"alg": "none"` o dejar que el token elija el algoritmo (la confusión RS256 → HS256) es un fallo clásico: fija el algoritmo en el validador.
> - Usar el `email` como clave del usuario: los correos se reasignan a otras personas. La identidad estable es **`iss` + `sub`**.

Si dudas entre los tres protocolos, esta tabla te da la pista de cada uno. Lo que cambia es para qué sirven y qué palabras delatan al protocolo en el enunciado:

| | SAML 2.0 | OAuth 2.0 | OIDC |
|---|---|---|---|
| Para qué | SSO web | Autorización delegada a APIs | Autenticación sobre OAuth |
| Formato | Assertion XML firmada | Access/refresh tokens | ID token JWT + tokens OAuth |
| Pista | *XML, assertion, ACS* | *delegated, scopes, consent* | *ID token, sign in, claims* |

> [!QUIZ] Un desarrollador "valida" un ID token decodificándolo y comprobando que `exp` es futuro. ¿Qué le falta?
> Lo esencial: **verificar la firma** con la clave del `jwks_uri` y el `alg` esperado, comprobar **`iss`**, **`aud`** (su `client_id`) y el **`nonce`**, y usar `iss` + `sub` como identificador.

## 3. Conditional access y attestations {#conditional-access}

Una contraseña correcta dice que alguien conoce el secreto, no que sea la persona adecuada, desde un equipo seguro y en un momento razonable. Si el atacante tiene la contraseña robada, el sistema de "usuario y clave" lo deja pasar igual. El acceso condicional añade la pregunta que faltaba: ¿tiene sentido este intento de login?

**La idea en una frase:** **conditional access** es un motor de políticas en el IdP que, en cada autenticación, combina **señales** (quién, desde dónde, con qué dispositivo, a qué app, con qué riesgo) y decide **bloquear**, **conceder con controles** (MFA, dispositivo conforme) o **limitar la sesión**.

> [!ANALOGY] El portero del club
> Estar en la lista (contraseña correcta) ya no basta: el portero mira la ropa (dispositivo conforme), la hora y si te ve raro (riesgo). Te deja pasar, te pide otra identificación (MFA), te da una pulsera solo para la barra (control de sesión) o no te deja entrar.
> *Dónde se rompe:* el portero mira una vez. El acceso condicional moderno también fija la vida del token y puede **re-evaluar durante la sesión** (*continuous access evaluation*), por ejemplo si deshabilitan al usuario.

La figura te enseña qué entra y qué sale del motor: seis familias de señales a la izquierda y tres decisiones posibles a la derecha.

![Conditional access: señales de usuario, dispositivo, ubicación, aplicación, riesgo y tipo de cliente entran al motor de políticas, que bloquea, concede con controles o limita la sesión](../shared/img/w05-conditional-access.svg)

> [!HOW] Qué ocurre en cada login
> 1. El usuario pide un token para la app X.
> 2. El IdP reúne señales: grupo y rol, app destino, estado del dispositivo (**compliant** según el MDM, la herramienta que gestiona los equipos), IP y *named locations*, **sign-in risk** y **user risk** (viaje imposible, IP anónima, credenciales filtradas) y tipo de cliente (navegador, **legacy authentication**, *device code flow*).
> 3. Evalúa **todas** las políticas aplicables. Si una bloquea, gana el bloqueo; si varias piden controles, hay que cumplirlos todos.
> 4. Emite (o no) el token con sus controles de sesión, como la **sign-in frequency** (cada cuánto tiempo se vuelve a pedir el login).

Una política real es un objeto JSON que el IdP guarda y evalúa. Esta tiene el formato de Microsoft Graph, recortada:

```json Política de acceso condicional (formato de Microsoft Graph, recortado)
{
  "displayName": "CA-ADM-01 Admin portals: phishing-resistant MFA + compliant device",
  "state": "enabledForReportingButNotEnforced",
  "conditions": {
    "users": {
      "includeRoles": ["62e90394-69f5-4237-9190-012177145e10"],
      "excludeUsers": ["<break-glass-1>", "<break-glass-2>"]
    },
    "applications": { "includeApplications": ["MicrosoftAdminPortals"] },
    "clientAppTypes": ["all"]
  },
  "grantControls": {
    "operator": "AND",
    "builtInControls": ["compliantDevice"],
    "authenticationStrength": { "id": "00000000-0000-0000-0000-000000000004" }
  },
  "sessionControls": { "signInFrequency": { "isEnabled": true, "type": "hours", "value": 4 } }
}
```

Léelo como un arquitecto: el rol es *Global Administrator*; la *authentication strength* `...0004` es la integrada **phishing-resistant MFA**; `AND` exige ambas cosas a la vez; y `enabledForReportingButNotEnforced` es **report-only**, un modo que registra qué habría pasado pero **no protege** hasta que lo pases a `enabled`.

> [!WHY] ¿Por qué excluir dos cuentas de una política tan importante?
> Si falla el servicio de MFA, o alguien publica una política que bloquea a todos los administradores, la empresa se queda fuera de su propio IdP. Por eso las **break-glass accounts** (cuentas de emergencia) se excluyen. A cambio, usan credenciales muy fuertes (llaves FIDO2 en una caja fuerte), no se usan a diario y **disparan una alerta en cada uso**.

> [!EXAM] Cómo lo verás en inglés
> - *"...require MFA only from **untrusted locations** or when **sign-in risk** is high"* → **conditional access** (risk-based / adaptive authentication).
> - *"...block **legacy authentication** protocols that cannot do MFA"* · *"...test a policy before enforcing it"* → **report-only** · *"...users phished with device codes"* → bloquear el **device code flow** (condición *authentication flows*).
> - Colocaciones: *enforce MFA*, *require a compliant device*, *session controls*, *emergency access account*.

> [!TRAP] Distractores típicos
> "Excluir del MFA las IP de la oficina" es confiar en la red, lo contrario de Zero Trust. "Aplicarla a todos sin excepciones" te deja fuera del tenant ante un error. Y el acceso condicional no sustituye a los permisos de la app: solo decide si se emite el token.

### 3.1 Attestations {#attestations}

Cuando el IdP pregunta "¿está sano este equipo?", la respuesta más simple sería preguntarle al propio equipo. El problema es evidente: uno comprometido contestará "sí, todo bien". Hace falta que alguien con una raíz de confianza externa responda por él. Esa es la función de la attestation.

**La idea en una frase:** una **attestation** es una declaración **firmada** por un componente de confianza que da fe de un hecho sobre otro: "esta clave se generó en un TPM o en una llave de tal modelo", "este equipo arrancó con Secure Boot y BitLocker", "este workload corre en tal clúster".

> [!ANALOGY] El notario
> No vale "confía en mí": el notario certifica con su sello un hecho que comprobó, y cualquiera puede verificar el sello.
> *Dónde se rompe:* aquí el notario es un chip (TPM, secure element) con una clave de attestation certificada de fábrica: se confía en el fabricante, no en lo que el dispositivo diga de sí mismo.

> [!HOW] Tres attestations que debes conocer
> 1. **WebAuthn/FIDO2.** Al **registrar** una llave, el autenticador devuelve la nueva clave pública, el **AAGUID** (un identificador del modelo de llave) y un *attestation statement* firmado con una clave del fabricante. El relying party pide `attestation` (`none`, `indirect`, `direct` o `enterprise`) y valida la cadena contra el **FIDO Metadata Service** para aceptar solo los modelos aprobados. Los formatos posibles son `packed`, `tpm`, `android-key`, `apple`, `fido-u2f`, `none`...
> 2. **Device attestation con TPM.** El TPM tiene una **Endorsement Key** con certificado del fabricante. El **measured boot** registra cada componente del arranque en los PCR (registros del TPM). Ante un *nonce* (un número aleatorio que manda el servicio para evitar repeticiones), el TPM firma un **quote** de esos PCR. El servicio de attestation lo compara con lo esperado y el MDM marca el equipo como *compliant*, dato que el acceso condicional consume.
> 3. **Key attestation en la PKI.** AD CS puede exigir en la plantilla (pestaña *Key Attestation*) la prueba de que la clave vive en un TPM. Los MDM de Apple y Android usan attestation de hardware con el mismo fin, y SPIFFE/SPIRE atestigua nodos y workloads antes de darles identidad.

Este fragmento de JavaScript es lo que hace una página web para registrar una llave pidiendo la prueba de modelo. Fíjate en la última opción: `attestation: "direct"` es la que activa todo lo descrito en el punto 1.

```js Registro WebAuthn pidiendo attestation directa
navigator.credentials.create({ publicKey: {
  rp: { id: "altamira.example", name: "Altamira Logistics" },
  user: { id: userIdBytes, name: "lucia.ortega", displayName: "Lucía Ortega" },
  challenge: serverChallenge,                            // aleatorio, de un solo uso
  pubKeyCredParams: [{ type: "public-key", alg: -7 }],   // -7 = ES256
  authenticatorSelection: { userVerification: "required" },
  attestation: "direct"                                  // quiero la prueba del modelo
}});
```

> [!WHY] ¿Por qué no preguntarle al dispositivo si está bien?
> Porque un equipo comprometido mentirá. La attestation traslada la confianza a una **raíz de confianza de hardware**. Ojo con una segunda acepción: en el mundo del gobierno de identidades, también se llama *attestation* a que un manager **certifique** en una access review que el acceso de su equipo sigue siendo necesario (*access recertification*).

> [!EXAM] Pistas del enunciado → respuesta
> - *"...only **company-approved FIDO2 key models** may be registered"* → exigir **attestation** y validarla (AAGUID, FIDO MDS).
> - *"...grant access only to devices that prove **boot integrity**"* → **device attestation** con TPM integrada en el acceso condicional.
> - *"...managers must periodically **attest** to their team's access"* → **access recertification**.

> [!TRAP] Distractores típicos
> La attestation **no autentica al usuario**: prueba propiedades del autenticador o del equipo. Exigir *user verification* (PIN) no dice nada del **modelo** de la llave. Y `attestation: "none"`, lo habitual en passkeys sincronizadas de consumo, no cumple "solo hardware aprobado".

## 4. Policy decision and enforcement points {#pdp-pep}

Supón que tienes 40 microservicios y cada uno decide por su cuenta quién puede aprobar un pago. Cuando Finanzas cambia la regla, hay que tocar 40 códigos, y nadie puede demostrar a un auditor que los 40 aplican lo mismo. La solución es sacar la decisión de las aplicaciones y ponerla en un único lugar.

**La idea en una frase:** separa **quién decide** (el **Policy Decision Point, PDP**) de **quién aplica** (el **Policy Enforcement Point, PEP**), para que una sola política, escrita y auditada en un sitio, se aplique igual en todas las entradas.

> [!ANALOGY] El estadio
> El empleado del torno (**PEP**) escanea entradas pero no decide las reglas. La sala de control (**PDP**) decide con las reglas del organizador (**PAP**, *Policy Administration Point*) y con datos de otras fuentes (**PIP**, *Policy Information Point*: lista de vetados, estado del abono).
> *Dónde se rompe:* en software el PDP puede vivir junto al PEP (sidecar o librería) para no añadir latencia, y el PEP puede cachear decisiones.

La figura coloca los cuatro componentes y numera los pasos de una decisión; a la derecha muestra a qué piezas corresponde cada uno en NIST SP 800-207.

![Arquitectura PEP, PDP, PIP y PAP con los pasos de una decisión y su correspondencia con NIST SP 800-207](../shared/img/w05-pdp-pep.svg)

> [!HOW] Una decisión, paso a paso
> 1. La petición llega al **PEP** (API gateway, proxy, sidecar, VPN o la propia app). Nada llega al recurso sin pasar por él.
> 2. El PEP pregunta al **PDP** con cuatro datos: sujeto, acción, recurso y contexto.
> 3. El PDP pide al **PIP** los atributos que le faltan (departamento, estado del dispositivo, clasificación, riesgo).
> 4. El PDP evalúa las políticas del **PAP**. En **XACML 3.0** (OASIS, el estándar que acuñó estos nombres) responde `Permit`, `Deny`, `NotApplicable` o `Indeterminate`, con posibles *obligations* (registrar, notificar).
> 5. El PEP **aplica** la decisión y la registra.

**En NIST SP 800-207 (Zero Trust)** el PDP se divide en dos piezas. El **Policy Engine (PE)** toma y registra la decisión, y el **Policy Administrator (PA)** la ejecuta, abriendo o cerrando el camino sujeto-recurso mediante órdenes al **PEP**. Alimentan la decisión fuentes como el sistema CDM, la *threat intelligence*, los logs de actividad, las políticas de acceso a datos, la PKI, la gestión de identidades y el SIEM. El PDP vive en el **control plane** (donde se decide); el PEP, en el **data plane** (por donde pasa el tráfico real).

Así se escribe una política para un PDP como código, en el lenguaje Rego de OPA (*Open Policy Agent*). Léela de arriba abajo: por defecto todo se deniega, y solo se permite cuando se cumplen a la vez las cinco condiciones, la última de las cuales es una separation of duties.

```rego Política como código para un PDP (OPA / Rego)
package payments.authz

default allow := false

allow if {
    input.subject.department == "finance"
    input.action == "approve"
    input.resource.amount <= input.subject.approval_limit
    input.context.device_compliant
    input.subject.id != input.resource.created_by   # separation of duties
}
```

> [!WHY] ¿Por qué no dejar que cada app decida con su código?
> Con 40 microservicios tendrías 40 interpretaciones de "solo Finanzas aprueba pagos", imposibles de auditar. Externalizar da **coherencia**, un **registro central de decisiones** y cambios de política sin redesplegar. Las decisiones de diseño típicas son: **fail-closed** si el PDP no responde (con un PDP redundante), PDP local por latencia, **ningún camino sin PEP** y el PAP gestionado como **policy as code**.

> [!EXAM] Cómo lo verás en inglés
> - *"...centralize authorization decisions for dozens of microservices"* → **externalize authorization**: **PDP** central + **PEP** en gateway o sidecar.
> - *"...which component **enforces**?"* → PEP · *"**evaluates** the policy?"* → PDP · *"**supplies attributes**?"* → PIP · *"policies are **authored**?"* → PAP.

> [!TRAP] Distractores típicos
> Firewalls, gateways y proxies son **PEP**, no PDP. El que está en el camino de datos es el PEP; el PDP se consulta. Y no confundas los dos restantes: el PIP **informa** (atributos) y el PAP **administra** (políticas).

> [!QUIZ] Un API gateway centraliza la autorización, pero los equipos pueden llamar a la base de datos directamente desde la red interna. ¿Qué falla?
> La **mediación completa**: no todos los caminos pasan por el PEP. Hay que cerrar el acceso directo (segmentación, credenciales de base de datos solo para el servicio) para que la decisión del PDP sea inevitable.

## 5. Access control models {#modelos}

Hasta aquí has visto cómo se toma y se aplica una decisión de acceso. Falta responder la pregunta de fondo: ¿con qué criterio se decide? ¿Porque el archivo es tuyo, porque tu etiqueta es más alta, porque tu puesto lo permite, o porque cumples ciertas condiciones? Cada respuesta es un modelo distinto.

**La idea en una frase:** un modelo de control de acceso es la regla de **quién decide** si un sujeto puede hacer una acción sobre un objeto; en un enunciado lo delata **quién fija la regla**: el dueño, el sistema, el rol, los atributos o una regla global.

La figura compara los cinco modelos con un ejemplo, cuándo conviene cada uno y las palabras del enunciado que lo delatan.

![Comparativa de DAC, MAC, RBAC, ABAC y rule-based con ejemplos, cuándo usar cada uno y pistas del enunciado](../shared/img/w05-access-models.svg)

### 5.1 Rule-based access control {#rule-based}

Imagina un firewall: no le importa quién eres, solo mira si el paquete cumple la regla. El **rule-based access control** funciona así, con reglas **globales**, iguales para todos, que evalúan la **petición** y no el puesto. Algunos ejemplos son un firewall que deniega `tcp/3389` desde Internet, una ACL de router o "solo se inicia sesión de 07:00 a 19:00". Es típico de red, de NAC y de restricciones horarias. A veces también se abrevia "RBAC", lo que causa confusión: si el enunciado habla de reglas para todos, es *rule-based*.

### 5.2 Role-based access control (RBAC) {#rbac}

> [!ANALOGY] Los uniformes del hospital
> El permiso no se da a la persona sino al uniforme: la bata de enfermería abre el armario de medicación. Cambiar de puesto es cambiar de uniforme.
> *Dónde se rompe:* si cada excepción ("enfermera de noche que también ve la farmacia de la planta 3") crea un uniforme nuevo, acabas con miles: la **role explosion**.

En la práctica, los **permisos** se agrupan en **roles** que reflejan funciones (*AP-Clerk*, *Payment-Approver*), y los usuarios reciben roles, normalmente a través de grupos del IdP. El modelo de NIST añade **jerarquías** y **restricciones**. La **static separation of duties** impide asignar a la vez roles incompatibles (*Vendor-Master-Editor* y *Payment-Approver*), y la **dynamic** impide activarlos en la misma sesión.

RBAC es ideal con funciones estables y auditorías sencillas. Pero si los roles empiezan a llevar contexto en el nombre (`AP-Clerk-Madrid-Night-Contractor`), estás ante una role explosion, y la salida es **RBAC grueso + condiciones ABAC**.

### 5.3 Attribute-based access control (ABAC) {#abac}

**ABAC** (NIST SP 800-162) evalúa una política sobre atributos del **sujeto** (departamento, tipo de empleo), del **objeto** (clasificación, proyecto, dueño), de la **acción** (leer, aprobar) y del **entorno** (hora, ubicación, riesgo, estado del dispositivo).

El ejemplo siguiente es una política de AWS IAM en JSON. Su truco es comparar dos etiquetas: el objeto de S3 solo se puede leer si su etiqueta `project` coincide con la etiqueta `project` del usuario que lo pide.

```json ABAC con etiquetas en AWS IAM: solo objetos del mismo proyecto que el usuario
{
  "Effect": "Allow",
  "Action": "s3:GetObject",
  "Resource": "arn:aws:s3:::altamira-shipments/*",
  "Condition": {
    "StringEquals": { "s3:ExistingObjectTag/project": "${aws:PrincipalTag/project}" }
  }
}
```

ABAC brilla en decisiones finas y con contexto, y un usuario nuevo funciona con solo tener los atributos correctos. El precio es que resulta más difícil de probar y auditar ("¿quién puede ver esto?" ya no es una consulta simple) y que **depende de atributos fiables**: si cualquiera puede cambiarse el `department`, la política no vale nada.

### 5.4 Mandatory access control (MAC) {#mac}

En un entorno militar, no importa que el autor de un documento quiera compartirlo: si está clasificado, el sistema lo impide. Eso es **MAC**: el **sistema** impone la decisión comparando **labels**. Cada objeto tiene una **clasificación** (TOP SECRET, SECRET, CONFIDENTIAL), cada sujeto una **clearance** (habilitación) y a menudo compartimentos de *need-to-know*. El usuario no puede compartir ni rebajar etiquetas.

Dos modelos formales lo describen. **Bell-LaPadula** protege la confidencialidad (*no read up, no write down*: no leas por encima de tu nivel ni escribas por debajo). **Biba** protege la integridad (*no read down, no write up*). MAC se usa en gobierno, defensa y con **SELinux**; es rígido y caro de administrar.

### 5.5 Discretionary access control (DAC) {#dac}

Es el modelo que ya usas a diario: el **propietario** decide quién accede a lo suyo, normalmente con **ACLs** (*access control lists*, listas de quién puede hacer qué). El dueño de una carpeta NTFS da *Modify* a un compañero; en Unix, `chmod 640`. Es flexible y natural para colaborar. Pero los permisos se dispersan y todo programa que ejecuta el usuario, malware incluido, actúa con sus derechos.

### 5.6 Privilegios: least privilege, SoD, PAM y JIT {#privilegios}

Los modelos anteriores deciden qué permisos existen. Esta parte trata de reducir cuánto tiempo y cuántas personas los tienen.

- **Just-in-time (JIT) access.** El administrador es *eligible* para un rol y lo **activa** unas horas con MFA, justificación y, si es crítico, aprobación. Fuera de esa ventana no hay privilegios que robar (*zero standing privileges*).
- **PAM.** Es un vault de credenciales privilegiadas con *check-out*, grabación de sesiones, rotación tras el uso y estaciones de administración dedicadas.
- **Separation of duties.** Nadie controla una transacción crítica de principio a fin. Se impone con restricciones de roles, con reglas en el PDP (la política Rego de §4) y con flujos de aprobación.

> [!EXAM] Pistas del enunciado → modelo
> *"the **owner** can grant access"* → **DAC** · *"**labels** and **clearance**"* → **MAC** · *"**job function**"* → **RBAC** · *"department, device posture, location, time"* → **ABAC** · *"same rule for all users, time-of-day, firewall"* → **rule-based** · *"thousands of roles"* → **role explosion** · *"no **standing privileges**"* → **JIT** con PAM.

> [!TRAP] Distractores típicos
> "MAC porque es el más seguro" en una empresa que necesita agilidad: gana el modelo que cumple los requisitos con menos coste operativo (casi siempre RBAC + ABAC). "Un rol por excepción" lleva a la role explosion, y "DAC para datos regulados" deja compartir sin control.

> [!QUIZ] Los contractors solo deben ver documentos de su proyecto, desde equipos gestionados y en horario laboral. ¿RBAC o ABAC?
> **ABAC**: combina atributos del sujeto (proyecto, tipo de empleo), del objeto (proyecto del documento) y del entorno (dispositivo, hora). Con RBAC necesitarías un rol por proyecto y horario.

## 6. Logging and auditing de IAM {#logging}

Cuando investigas un incidente, casi siempre acabas preguntando: ¿quién entró, desde dónde, y qué cambió justo antes? Casi todo ataque moderno pasa por el sistema de identidad, así que ahí está la mejor evidencia, si alguien tuvo la previsión de guardarla.

**La idea en una frase:** el sistema de identidad es el mejor sensor de la empresa, pero solo si registras los eventos correctos, **sin secretos** y de forma **correlacionable**.

La tabla es tu lista de qué eventos de identidad conviene registrar y qué ataque delata cada uno:

| Qué registrar | Por qué |
|---|---|
| Logins correctos y fallidos, con IP, dispositivo y app | Password spraying, viaje imposible |
| Retos de MFA aceptados y rechazados | *MFA fatigue* (rechazos push en ráfaga) |
| Emisión y revocación de tokens; consentimientos OAuth | Robo de tokens, *consent phishing* |
| Altas, bajas, cambios de rol; activaciones JIT | Privilege creep, escalada |
| Cambios de acceso condicional, federación y PDP | Un IdP federado añadido por un atacante da persistencia |
| Decisiones `Deny` del PDP | Abusos y políticas mal hechas |
| Emisión y revocación de certificados; cambios de plantillas | Abuso de plantillas |
| Uso de cuentas break-glass | Alerta siempre |

> [!REAL] Eventos de Windows que conviene conocer
> **Cuentas y logon:** 4624 (logon correcto), 4625 (fallido), 4768 (TGT de Kerberos), 4769 (ticket de servicio), 4720 (cuenta creada), 4725 (deshabilitada), 4728/4732/4756 (alta en grupo de seguridad global/local/universal). **AD CS:** 4886 (solicitud recibida), 4887 (aprobada y emitida), 4888 (denegada), 4870 (revocado), 4899 (plantilla modificada) y 4900 (seguridad de la plantilla modificada); estos dos requieren el flag `EDITF_AUDITCERTTEMPLATELOAD` en la CA.

> [!HOW] Reglas de oro
> 1. **Nunca registres secretos.** Ni contraseñas (tampoco las fallidas, porque a menudo son la contraseña real con una errata), ni tokens completos, cookies, OTP o claves. Para trazar un token, usa su `jti` o un hash.
> 2. **NTP en todo** y marcas de tiempo en UTC: sin un reloj común no hay correlación ni validación de assertions.
> 3. **Correlation ID** de extremo a extremo (`InResponseTo` de SAML, el `correlationId` del IdP, el `jti` del token), para poder seguir una misma petición por todos los sistemas.
> 4. **Centraliza** en el SIEM con integridad (append-only o WORM, *write once read many*) y separación de funciones: los administradores de identidad no borran los logs de identidad.
> 5. **Retén** según los requisitos legales y **revisa**: un log que nadie mira no detecta nada.

> [!EXAM] Cómo lo verás en inglés
> *"...correlate events from the IdP, the API gateway and the app"* → **time synchronization + correlation IDs + centralized logging** · *"...the log contains bearer tokens"* → **mask/sanitize** · *"...detect a new federated domain added by an attacker"* → alertar sobre **cambios de federación**.

> [!QUIZ] ¿Por qué registrar el `jti` de un token y no el token completo?
> El `jti` lo identifica de forma única y permite correlacionar sin exponer nada. El token completo es *bearer*: quien lea el log podría usarlo hasta que caduque.

## 7. Arquitectura PKI empresarial {#pki}

Cuando tu empresa tiene cinco mil portátiles, doscientos servidores y cuarenta aplicaciones que se hablan entre sí por TLS, alguien tiene que decidir en quién se confía y cómo se demuestra. Una PKI es esa decisión puesta en práctica, y diseñarla mal se paga caro: si la clave equivocada se filtra, hay que reconstruir la confianza en todos los equipos.

**La idea en una frase:** diseñar una PKI es decidir quién firma (las CA), quién verifica a los solicitantes (las RA), qué se puede emitir (plantillas y extensiones), cómo se anuncia que algo dejó de valer (CRL, OCSP, stapling) y cómo llegan los certificados a miles de equipos sin intervención humana.

> [!ANALOGY] La oficina de documentos de identidad
> El ministerio (la **root CA**) nunca atiende al público: autoriza a las oficinas regionales (las **issuing CAs**). El funcionario que revisa tus papeles (la **RA**) no es quien estampa el sello (la CA). Los formularios oficiales (las **templates**) fijan qué se expide y a quién, y hay un registro de documentos anulados (CRL/OCSP).
> *Dónde se rompe:* el "sello" es una clave privada. Si roban la de una oficina regional, el ladrón expide documentos idénticos a los auténticos hasta que se revoque esa oficina. Por eso la raíz vive apagada y la revocación tiene que funcionar.

### 7.1 CA vs RA {#ca-ra}

Dos funciones se confunden con facilidad porque en las PKI pequeñas las hace el mismo servidor. Conviene separarlas en tu cabeza: una **verifica** y la otra **firma**.

- La **certificate authority (CA)** firma certificados y CRL con su clave privada (guardada en un HSM) y aplica la política. La **Certificate Policy (CP)** dice *qué* se cumple y la **Certification Practice Statement (CPS)** dice *cómo* se cumple (RFC 3647).
- La **registration authority (RA)** comprueba la identidad y la autorización del solicitante y aprueba o rechaza la petición. **No firma.**
- Ejemplos de RA: el equipo de validación de una CA pública (DV/OV/EV); en AD CS, el gestor que aprueba con *CA certificate manager approval*; los **enrollment agents**, que piden smart cards en nombre de otros; y **NDES**, la RA de **SCEP** para routers y móviles del MDM, con sus certificados de RA (*CEP Encryption* y *Exchange Enrollment Agent (Offline request)*).

Separarlas aporta **separation of duties**, **superficie mínima** en la CA (la RA puede estar en la DMZ; la CA, no) y **escala**. En el examen: *"verify requesters before issuance"* → **RA**; *"signs and issues"* → **CA**.

### 7.2 Jerarquías: 2-tier y 3-tier {#jerarquias}

Una sola CA que lo firma todo es cómoda, pero tiene un fallo: su clave privada tiene que estar disponible siempre para emitir, y por tanto expuesta. La solución es una jerarquía en la que la clave más valiosa (la raíz) casi nunca se enciende, y otras CA subordinadas hacen el trabajo diario. La figura muestra el diseño de dos niveles, con sus puntos de publicación y sus canales de inscripción.

![PKI empresarial de dos niveles: raíz offline, dos CA emisoras, publicación CDP/AIA, responder OCSP, plantillas y canales de inscripción](../shared/img/w05-pki-2tier.svg)

La tabla compara los tres diseños que se pueden elegir y para qué tamaño de organización sirve cada uno:

| Diseño | Estructura | Cuándo |
|---|---|---|
| 1-tier | Una raíz que emite todo | Solo laboratorio: si cae, hay que reconstruir la confianza en todos los equipos |
| **2-tier** | Raíz **offline** + emisoras online | El recomendado para la mayoría (Microsoft) |
| 3-tier | Raíz + **policy CAs** offline + emisoras | Filiales o niveles de garantía con políticas distintas; más coste |

> [!HOW] Construir una jerarquía 2-tier
> 1. La raíz genera su clave en un **HSM** (*hardware security module*, un dispositivo físico que guarda claves y no deja sacarlas), en una máquina sin red, y se autofirma (unos 20 años de validez).
> 2. Se publican su certificado y su CRL en HTTP de alta disponibilidad (**CDP** y **AIA**, dos extensiones que explica §7.4) y la raíz se distribuye a los trust stores (GPO, MDM; sin olvidar Java y los contenedores, que tienen el suyo).
> 3. Cada emisora genera su clave en su HSM y crea una CSR, la solicitud de certificado.
> 4. En una **key ceremony** con varios custodios (*M-of-N*: hacen falta M personas de N para activar la clave), la raíz firma la emisora con `CA:TRUE, pathlen:0` y vuelve a la caja fuerte.
> 5. La emisora publica su CRL y su AIA, y se configuran las plantillas.
> 6. La raíz solo se enciende para firmar CA o para **renovar su CRL antes de su `nextUpdate`**.

Este es el certificado de la CA emisora, tal como lo muestra `openssl x509 -text`. Fíjate en dos líneas: `pathlen:0` (esta CA no puede crear más CA por debajo) y `Name Constraints` (solo puede emitir para `altamira.example`).

```text openssl x509 -text: la CA emisora de este módulo (extensiones)
Issuer: CN=Altamira Root CA G1, O=Altamira Logistics
Validity
    Not Before: Dec  1 14:51:48 2026 GMT
    Not After : Nov 30 14:51:48 2036 GMT
Subject: CN=Altamira Issuing CA 01, O=Altamira Logistics
X509v3 extensions:
    X509v3 Basic Constraints: critical
        CA:TRUE, pathlen:0
    X509v3 Key Usage: critical
        Digital Signature, Certificate Sign, CRL Sign
    X509v3 Certificate Policies:
        Policy: X509v3 Any Policy
    X509v3 CRL Distribution Points:
        Full Name:
          URI:http://pki.altamira.example/crl/altamira-root-g1.crl
    Authority Information Access:
        CA Issuers - URI:http://pki.altamira.example/aia/altamira-root-g1.crt
    X509v3 Name Constraints: critical
        Permitted:
          DNS:altamira.example
```

> [!TRAP] Distractores y fallos reales
> - **La CRL de la raíz caduca** porque nadie la renovó: todas las cadenas fallan la revocación a la vez.
> - "Raíz online para emitir más rápido": la raíz solo firma CA.
> - Una CA no debe emitir certificados que caduquen después que ella (AD CS lo limita), así que renueva las CA con margen.

### 7.3 Certificate templates {#templates}

En una CA de Active Directory, nadie pide "un certificado" a secas: pide uno **de una plantilla**. En AD CS, una **certificate template** es un objeto guardado en el directorio que define qué se emite, a quién y cómo. Sus pestañas son el temario: **General** (validez, renovación), **Request Handling** (propósito, *allow private key to be exported*), **Cryptography**, **Key Attestation**, **Subject Name** (*Build from this Active Directory information* o *Supply in the request*), **Issuance Requirements** (*CA certificate manager approval*), **Extensions** (*Application Policies* = EKU, Key Usage), **Superseded Templates** y **Security** (*Read*, *Enroll*, *Autoenroll*, *Write*).

La tabla recoge los errores de configuración más peligrosos y cómo se corrige cada uno. La fila clave es la segunda, porque permite que un usuario cualquiera se haga pasar por un administrador:

| Mal configurado | Riesgo | Buena práctica |
|---|---|---|
| *Domain Users: Enroll* en plantilla sensible | Cualquiera obtiene el certificado | Enroll solo para el grupo que lo necesita |
| *Supply in the request* + **Client Authentication** + sin aprobación | El solicitante pone en el SAN el UPN de un admin y se autentica como él | Subject desde AD; si debe aportarlo, sin clientAuth, con aprobación y Enroll restringido |
| EKU *Any Purpose* o sin EKU | Sirve para cualquier cosa | EKU mínimo |
| Clave exportable y 5 años | Clave copiable, exposición larga | No exportable (mejor en TPM), vida corta, auto-renovación |
| *Write* para no administradores | Pueden volverla peligrosa | Solo admins de PKI; auditar 4899/4900 |

> [!REAL] De dónde sale esta tabla
> La investigación *Certified Pre-Owned* (SpecterOps, 2021) catalogó configuraciones peligrosas de AD CS (ESC1, ESC2...). **ESC1** es la segunda fila: un usuario sin privilegios obtiene un certificado de autenticación a nombre de un administrador. La defensa es de diseño: duplica y versiona las plantillas (no edites las integradas), publica en cada CA solo las que se usan y **revísalas periódicamente**.

### 7.4 Certificate extensions {#extensions}

Un certificado X.509 es un archivo (en `.pem`/`.crt`, Base64, o en `.der`, binario) con una identidad, una clave pública y un conjunto de **extensiones** que dicen cómo se puede usar. Las extensiones son las que convierten un certificado en uno para servidores web, para firmar código o para ser una CA. Este es un certificado de servidor real de este módulo, recortado:

```text openssl x509 -in api.pem -noout -text (certificado real de este módulo, recortado)
Serial Number: 4857600 (0x4a1f00)
Issuer: CN=Altamira Issuing CA 01, O=Altamira Logistics
Validity
    Not Before: Dec  1 14:51:53 2026 GMT
    Not After : Mar  1 14:51:53 2027 GMT
Subject: CN=api.altamira.example, O=Altamira Logistics
X509v3 extensions:
    X509v3 Basic Constraints: critical
        CA:FALSE
    X509v3 Key Usage: critical
        Digital Signature, Key Encipherment
    X509v3 Extended Key Usage:
        TLS Web Server Authentication
    X509v3 Subject Alternative Name:
        DNS:api.altamira.example, DNS:api-eu.altamira.example
    X509v3 Subject Key Identifier:
        09:8A:73:7E:D2:31:58:29:A9:B7:C7:08:38:74:84:11:E9:AC:B4:13
    X509v3 Authority Key Identifier:
        72:7C:69:DE:23:2E:A4:0C:6B:4F:30:49:4A:AF:C7:A4:74:CF:82:FD
    X509v3 Certificate Policies:
        Policy: 1.3.6.1.4.1.32473.1.1
    X509v3 CRL Distribution Points:
        Full Name:
          URI:http://pki.altamira.example/crl/altamira-issuing-ca01.crl
    Authority Information Access:
        OCSP - URI:http://ocsp.altamira.example
        CA Issuers - URI:http://pki.altamira.example/aia/altamira-issuing-ca01.crt
```

La tabla traduce cada extensión de ese certificado a la comprobación concreta que hace el cliente al recibirlo. Es la que más te servirá para razonar cuando una validación falla:

| Extensión | Qué valida el cliente |
|---|---|
| **Basic Constraints** | Que cada CA de la cadena tenga `CA:TRUE` y respete `pathLenConstraint` (`pathlen:0`: la emisora no puede crear sub-CAs). Crítica en las CA (RFC 5280) |
| **Key Usage** | Qué operaciones permite la clave: `digitalSignature`, `keyEncipherment`, `keyCertSign`, `cRLSign` |
| **Extended Key Usage** | Para qué aplicación: `serverAuth`, `clientAuth`, `codeSigning`, `emailProtection`, `OCSPSigning` |
| **Subject Alternative Name** | Que el hostname coincida con un DNS del SAN (también IP, email, URI, UPN); el CN ya no cuenta |
| **CRL Distribution Points** | De dónde descargar la CRL para comprobar el serial |
| **Authority Information Access** | `OCSP` (responder) y `CA Issuers` (bajar la intermedia que falte: *AIA fetching*) |
| **Name Constraints** | Solo en CA y crítica: rechaza hojas fuera de `altamira.example` aunque la firma sea válida |
| **Certificate Policies** | El OID de política (y la CPS); una app puede exigir uno concreto |
| SKI / AKI | Encadenar: el AKI del leaf es el SKI de la emisora (`72:7C:69...`) |

Una regla más: si un certificado trae una extensión **`critical`** que el cliente no entiende, **debe rechazarlo**.

> [!EXAM] Pistas del enunciado → extensión
> *"where can the client download the missing intermediate?"* → **AIA** · *"where is the CRL?"* → **CDP** · *"prevent the subordinate CA from creating further CAs"* → **pathLenConstraint 0** · *"restrict a partner's sub-CA to its own domain"* → **Name Constraints** · *"works for HTTPS but fails for client authentication"* → falta **clientAuth** en el **EKU**.

> [!TRAP] Distractores típicos
> "Poner el hostname en el CN": se valida contra el **SAN** (RFC 9525, sucesor de RFC 6125, retira el uso del CN). Y no confundas **Key Usage** (operación criptográfica) con **Extended Key Usage** (aplicación).

### 7.5 Certificate types {#cert-types}

No todos los certificados se parecen, aunque compartan formato. Esta tabla sirve para elegir el tipo cuando un enunciado describe un servicio, y recoge una nota de diseño para cada uno:

| Tipo | Para qué y nota de diseño |
|---|---|
| DV / OV / EV | Nivel de validación de la CA pública (dominio, organización, extendida). Los navegadores retiraron en 2019 el indicador especial de EV |
| Wildcard `*.altamira.example` | Un solo nivel: no cubre `altamira.example` ni `a.b.altamira.example`. La misma clave en muchos servidores amplía el impacto de un robo |
| SAN / multi-domain | Varios nombres concretos; con ACME, mejor un certificado por servicio |
| Self-signed | Raíces y pruebas: sin cadena ni revocación |
| User / machine | Persona (smart card, S/MIME) o equipo (802.1X, VPN), con auto-enrollment y clave en TPM o tarjeta |
| Code signing | Las CA públicas exigen la clave en hardware desde el 1 de junio de 2023; añade sello de tiempo |
| S/MIME | Correo firmado y cifrado (`emailProtection`); archiva las claves de cifrado para leer correo antiguo |
| Client auth / mTLS | El cliente se autentica con certificado: servicio a servicio, Zero Trust |

> [!NOTE] Validez de los certificados TLS públicos
> El CA/Browser Forum (ballot SC-081) la acorta: **200 días** desde el 15 de marzo de 2026, **100** desde marzo de 2027 y **47** desde marzo de 2029. Sin automatización ya no se puede operar.

### 7.6 OCSP stapling {#ocsp-stapling}

Cada vez que tu navegador abre una web, debería comprobar si el certificado fue revocado. La forma clásica es preguntarle a la CA en tiempo real, y ahí empiezan los problemas: lentitud, falta de privacidad y una CA saturada. El stapling mueve esa pregunta del cliente al servidor.

**La idea en una frase:** con **OCSP stapling**, el **servidor** obtiene periódicamente una respuesta OCSP firmada sobre su propio certificado y la "grapa" en el handshake TLS, así el cliente recibe un estado fresco sin consultar a la CA.

> [!ANALOGY] El extracto bancario reciente
> En vez de que el casero llame a tu banco (lento, y el banco se entera de con quién tratas), llevas tú un **extracto sellado hace unas horas**. El casero comprueba sello y fecha; no puedes falsificarlo porque lo firma el banco.
> *Dónde se rompe:* el extracto caduca; en OCSP lo marcan `thisUpdate` y `nextUpdate`.

La figura contrapone los dos recorridos, el clásico y el grapado, y señala dónde viaja la grapa.

![OCSP clásico frente a OCSP stapling, con dónde viaja la grapa, Must-Staple y la evolución del ecosistema](../shared/img/w05-ocsp-stapling.svg)

> [!HOW] Qué ocurre
> 1. El servidor lee la URL del responder en la **AIA** de su certificado y pide el estado de su serial.
> 2. Recibe una respuesta **firmada** (por la CA o por un responder delegado con EKU `OCSPSigning`): `good`, `revoked` o `unknown`, con su ventana `thisUpdate`-`nextUpdate`. La **cachea** y la renueva antes de que caduque.
> 3. El cliente pide `status_request` en su ClientHello, para indicar que quiere recibir la grapa.
> 4. El servidor la envía: en **TLS 1.2**, en un mensaje `CertificateStatus`; en **TLS 1.3**, dentro de `Certificate`, como extensión de la entrada del leaf.
> 5. El cliente verifica la firma, que la respuesta corresponde a **ese** certificado (hash del emisor + serial) y que está vigente.

Esta es la salida real de `openssl s_client -status` contra un servidor que grapa. Busca `Cert Status: good` y la ventana de validez de cuatro días entre `This Update` y `Next Update`.

```text openssl s_client -connect api.altamira.example:443 -status (salida real, recortada)
depth=2 CN=Altamira Root CA G1, O=Altamira Logistics
depth=1 CN=Altamira Issuing CA 01, O=Altamira Logistics
depth=0 CN=api.altamira.example, O=Altamira Logistics
OCSP response:
======================================
OCSP Response Data:
    OCSP Response Status: successful (0x0)
    Response Type: Basic OCSP Response
    Responder Id: CN = Altamira Issuing CA 01 OCSP Responder
    Produced At: Dec  1 14:52:15 2026 GMT
    Certificate ID:
      Hash Algorithm: sha1
      Issuer Name Hash: 08EEC3E8B7C0191A5403FDDA79329AFC8EFD7F8B
      Issuer Key Hash: 727C69DE232EA40C6B4F30494AAFC7A474CF82FD
      Serial Number: 4A1F00
    Cert Status: good
    This Update: Dec  1 14:52:15 2026 GMT
    Next Update: Dec  5 14:52:15 2026 GMT
...
Verify return code: 0 (ok)
```

El `Issuer Key Hash` coincide con el SKI de la emisora (`72:7C:69...`): ambos son el SHA-1 de su clave pública. Si el servidor no grapa, `s_client -status` muestra `OCSP response: no response sent`.

Y así se activa en NGINX. Las dos primeras líneas con `ssl_stapling` son las que lo encienden; el resto le da lo necesario para verificar la respuesta y resolver el nombre del responder.

```nginx Stapling en NGINX
ssl_certificate         /etc/nginx/tls/api-fullchain.pem;   # leaf + intermedia
ssl_certificate_key     /etc/nginx/tls/api.key;
ssl_stapling            on;
ssl_stapling_verify     on;
ssl_trusted_certificate /etc/nginx/tls/altamira-chain.pem;  # para verificar la respuesta
resolver                10.20.0.53 valid=300s;              # para resolver ocsp.altamira.example
```

> [!WHY] ¿Por qué se inventó?
> El OCSP clásico tiene cuatro problemas. Añade **latencia** (una consulta por conexión), compromete la **privacidad** (la CA ve qué visita cada cliente), genera **carga** (millones de consultas) y, si el responder no contesta, los navegadores suelen aceptar igual (**soft-fail**), así que un atacante que bloquee el OCSP usa un certificado revocado sin que nadie se entere. El stapling resuelve latencia, privacidad y carga. Para el soft-fail existe **OCSP Must-Staple**: la extensión **TLS Feature** (RFC 7633) con `status_request` obliga al cliente que la respete a rechazar la conexión sin grapa, aunque el soporte es desigual.

> [!NOTE] El ecosistema ha cambiado: sé honesto en tus diseños
> El CA/Browser Forum hizo **obligatorias las CRL y opcional el OCSP** en la PKI pública TLS (SC-063, desde marzo de 2024). **Let's Encrypt** dejó de aceptar Must-Staple, quitó el OCSP de sus certificados en mayo de 2025 y **apagó sus responders el 6 de agosto de 2025**; desde enero de 2026 ofrece certificados de unos seis días. En la web pública la tendencia es CRL + **vida corta**; en una **PKI privada**, OCSP con stapling sigue siendo válido. En el examen, *"reduce latency and OCSP load, preserve privacy"* → **OCSP stapling**.

> [!TRAP] Distractores típicos
> El stapling **no elimina el responder** (el servidor lo sigue usando) y el servidor **no puede falsificar** la grapa. Con Must-Staple, un servidor que deja de grapar **corta** el servicio a los clientes que lo respetan.

> [!QUIZ] El responder OCSP recibe millones de consultas, los clientes van lentos y legal se queja de que la CA "ve" sus visitas. ¿Qué cambio resuelve los tres problemas?
> **OCSP stapling** en los servidores: una consulta por servidor cada pocas horas, sin latencia extra en el handshake y sin que la CA vea a los clientes.

### 7.7 Deployment and integration approach {#pki-deployment}

Tener una CA bien diseñada no sirve de nada si los certificados no llegan a los equipos, o si llegan a mano y caducan por olvido. Cada tipo de equipo tiene su canal natural de inscripción. La tabla te ayuda a elegir el correcto según el escenario del enunciado:

| Canal | Para quién y cómo |
|---|---|
| **Auto-enrollment** | Equipos y usuarios Windows del dominio: GPO + permisos *Read, Enroll, Autoenroll*; renovación automática |
| **ACME** (RFC 8555) | Servidores web, Linux, Kubernetes. Prueba de control con `http-01` (puerto 80), `dns-01` (TXT `_acme-challenge`; obligatorio para wildcards) o `tls-alpn-01`. AD CS no habla ACME de forma nativa: en PKI privada se pone un servidor ACME delante |
| **SCEP** (RFC 8894) vía **MDM** | Móviles y equipos de red, a través de la RA (NDES). Usa un *challenge password* **dinámico por dispositivo** |
| **EST** (RFC 7030) | IoT y red: inscripción sobre HTTPS con autenticación TLS y re-inscripción con el certificado vigente; más moderno que SCEP |
| Manual con aprobación | Pocos certificados de alto valor (code signing, CA) |

Este manifiesto de cert-manager (un componente de Kubernetes que pide y renueva certificados solo) configura un emisor ACME privado que demuestra el control del dominio con dns-01:

```yaml cert-manager en Kubernetes: ACME privado con dns-01
apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: altamira-acme
spec:
  acme:
    server: https://acme.pki.altamira.example/acme/directory
    email: pki-team@altamira.example
    privateKeySecretRef:
      name: altamira-acme-account-key
    solvers:
      - dns01:
          rfc2136:
            nameserver: 10.20.0.53:53
            tsigKeyName: acme-update
            tsigAlgorithm: HMACSHA256
            tsigSecretSecretRef: { name: acme-tsig, key: secret }
```

Además del canal de entrega, una PKI sana necesita cuatro prácticas de operación:

- **Inventario y lifecycle management (CLM).** Descubre todos los certificados, asigna dueños y alerta antes de la caducidad. Un certificado caducado es una causa de caída clásica.
- **Vida corta.** Si un certificado dura horas o días, caduca antes de que una revocación llegue a propagarse. Así funcionan los *service mesh* con mTLS automático.
- **Certificate Transparency** (RFC 6962). Las CA públicas registran cada certificado en logs públicos *append-only*. Vigílalos para detectar emisiones no autorizadas para tus dominios, y recuerda que un certificado **público** para un nombre interno lo **expone**.
- **CAA** (RFC 8659). Es un registro DNS con las CA públicas autorizadas a emitir para tu dominio.

> [!EXAM] Pistas del enunciado → canal
> *"domain-joined Windows devices renew without user interaction"* → **auto-enrollment** · *"thousands of Linux web servers and Kubernetes ingresses"* → **ACME** (*"wildcard"* → **dns-01**) · *"phones need Wi-Fi EAP-TLS certificates via the MDM"* → **SCEP vía MDM** con NDES y challenge dinámico · *"detect certificates issued for our domain by an unknown CA"* → **CT monitoring** (y **CAA**).

## 8. Access control systems: físicos y lógicos {#access-control-systems}

Todo el diseño de identidad de esta semana se queda cojo si alguien puede entrar a la sala de servidores siguiendo a un empleado por la puerta. El control de acceso tiene una cara física y otra lógica, y el examen espera que las conectes.

**Los sistemas físicos (PACS, *physical access control system*)** se componen de un badge, un **lector**, un **controlador** (la caja que decide si abre), un servidor central, una cerradura y sensores (contacto de puerta, pulsador de salida). Estos son los puntos que importan:

- **Tarjetas.** Las tarjetas de proximidad de 125 kHz **no tienen criptografía y se clonan** con un lector barato. Las smart cards de 13,56 MHz hacen autenticación mutua. La tarjeta **PIV** (FIPS 201) usa para las puertas su **Card Authentication Key** con desafío-respuesta. Entre el lector y el controlador, el protocolo Wiegand va en claro, mientras que **OSDP Secure Channel** lo cifra.
- **Anti-tailgating.** Para impedir que alguien entre pegado a otra persona se usan el **access control vestibule** (antes *mantrap*: dos puertas que nunca están abiertas a la vez), los tornos y el **anti-passback** (no se puede entrar dos veces sin haber salido).
- **Biometría.** Se mide con tres tasas: FAR (acepta a quien no debe), FRR (rechaza a quien sí puede) y CER (el punto donde se igualan; cuanto más bajo, mejor). Se completa con *liveness detection*.
- **Comportamiento ante un corte.** Una cerradura **fail-safe** se abre ante un corte de energía (protege vidas y vías de evacuación); una **fail-secure** se mantiene cerrada (protege activos, como la sala de servidores).

**Los sistemas lógicos** incluyen el IdP y el directorio, el **NAC con 802.1X** (*supplicant* es el equipo, *authenticator* es el switch o el AP, *authentication server* es el RADIUS) con **EAP-TLS** y certificados de máquina de tu PKI, la VPN/ZTNA, los firewalls y ACLs, los permisos del sistema operativo y PAM.

La clave está en la **convergencia**: la misma smart card abre la puerta e inicia sesión. Por eso el **leaver** debe desactivar también el badge, un hueco habitual cuando el PACS no está conectado al JML.

> [!EXAM] Pistas del enunciado → respuesta
> *"someone followed an employee through the door"* → **tailgating** → **access control vestibule** + anti-passback · *"badges cloned with a cheap reader"* → **smart cards** con autenticación criptográfica · *"doors must unlock during a fire alarm"* → **fail-safe** · *"only corporate laptops may join the wired network"* → **802.1X + EAP-TLS**.

> [!TRAP] Distractores típicos
> Bajar el umbral biométrico "para que no moleste" sube la **FAR**. Y "fail-secure en todas las puertas" es peligroso (e ilegal) en las salidas de evacuación.

## 9. Comparativas y decisiones {#decisiones}

Cuando termines la semana, esta sección es lo que repasas la víspera del examen. La primera tabla convierte la pista típica de un enunciado en la tecnología que casi siempre es la respuesta:

| Si el escenario dice... | Elige |
|---|---|
| SSO web con apps que solo hablan XML | **SAML 2.0** |
| App móvil o SPA que llama a una API en nombre del usuario | **Authorization code + PKCE** |
| La app necesita saber quién es el usuario | **OIDC** (ID token) |
| Servicio a servicio sin usuario | **Client credentials** o **mTLS** |
| Altas y bajas automáticas en SaaS | **SCIM** desde RR. HH. |
| Secretos de servicio que nunca rotan | **gMSA**, **managed identity** o **workload identity federation** |
| Contexto (dispositivo, ubicación, riesgo) en cada login | **Conditional access** |
| Solo dispositivos o llaves genuinos y aprobados | **Attestation** |
| Autorización coherente en muchos microservicios | **PDP central + PEP** |
| Revocación rápida en PKI privada sin latencia ni carga | **OCSP + stapling** |
| PKI pública moderna o workloads efímeros | **CRL + vida corta** (ACME) |

La segunda tabla compara los cuatro mecanismos de revocación en tres ejes. Si dudas entre ellos, mira qué prioriza el enunciado: frescura, coste para el cliente o privacidad.

| Revocación | Frescura | Coste para el cliente | Privacidad |
|---|---|---|---|
| CRL | Según publicación (delta CRL para acortar) | Descarga cacheable, apta offline | Buena |
| OCSP clásico | Casi tiempo real | Una consulta por conexión; soft-fail | Mala |
| OCSP stapling | Cada pocas horas | Ninguno extra | Buena |
| Vida corta | Caduca antes de revocar | Ninguno | Buena |

## Resumen en inglés (Read it like the exam) {#resumen-en}

Access design starts with the **identity lifecycle**: an **authoritative source** (HR) drives **joiner-mover-leaver** events, and **SCIM** provisions and **deprovisions** accounts, preventing **orphaned accounts** and **privilege creep**. Credentials are issued only after **identity proofing** (NIST SP 800-63A), and **service accounts** should use **gMSA**, **managed identities** or **workload identity federation** instead of static secrets.

**Federation** lets a **service provider** trust an **identity provider** through exchanged **metadata** and signing certificates, enabling **SSO**. **SAML 2.0** posts signed XML **assertions** to the SP's ACS, which validates the signature, audience, recipient and validity window. **OAuth 2.0** is **delegated authorization**: use the **authorization code grant with PKCE**, **client credentials** for machines and the **device authorization grant** for limited-input devices; avoid the implicit and password grants. **OIDC** adds authentication with a signed **ID token** whose **iss**, **aud**, **exp** and **nonce** must be validated.

**Conditional access** evaluates user, device, location, application and risk signals; deploy in **report-only** mode first and keep **break-glass accounts**. **Attestations** prove device or authenticator properties from a hardware root of trust. A **PDP** decides, a **PEP** enforces, a **PIP** supplies attributes and a **PAP** manages policies. Use **RBAC** for job functions, **ABAC** for context, **MAC** for labels, **DAC** when owners decide and **rule-based** controls for global rules.

An enterprise **PKI** uses an **offline root** and online **issuing CAs**; the **RA** validates requesters while the **CA** signs. **Templates** must restrict enrollment and EKUs. Clients validate **Basic Constraints**, **Key Usage**, **EKU**, **SAN**, **CDP**, **AIA** and **Name Constraints**. **OCSP stapling** reduces latency, load and privacy exposure, and **auto-enrollment**, **ACME** and **SCEP/EST** automate issuance.

## Glosario de la semana {#glosario}

:::glossary w05

## Cobertura de objetivos {#cobertura}

| Sub-tema oficial (EN) | Dónde se explica |
|---|---|
| Provisioning/deprovisioning | [§1](#provisioning), [JML](#jml), [SCIM](#scim) |
| Credential management | [§1.3](#credential-management) |
| Identity proofing | [§1.4](#identity-proofing) |
| Service accounts | [§1.5](#service-accounts) |
| Federation | [§2](#federacion) |
| Single sign-on (SSO) | [§2](#federacion), [SAML](#saml), [OIDC](#oidc) |
| Conditional access | [§3](#conditional-access) |
| Identity provider / Service provider | [§2](#federacion), [SAML](#saml) |
| Attestations | [§3.1](#attestations) |
| Policy decision and enforcement points | [§4](#pdp-pep) |
| Access control models (rule-based, role-based, attribute-based, mandatory, discretionary) | [§5](#modelos): [rule-based](#rule-based), [RBAC](#rbac), [ABAC](#abac), [MAC](#mac), [DAC](#dac) |
| Logging and auditing | [§6](#logging) |
| PKI: certificate extensions | [§7.4](#extensions) |
| PKI: certificate types | [§7.5](#cert-types) |
| PKI: OCSP stapling | [§7.6](#ocsp-stapling) |
| PKI: certificate authority/registration authority (CA/RA) | [§7.1](#ca-ra), [§7.2](#jerarquias) |
| PKI: templates | [§7.3](#templates) |
| PKI: deployment/integration approach | [§7.7](#pki-deployment) |
| Access control systems (physical, logical) | [§8](#access-control-systems) |

## Practica {#practica}

- [Preguntas interactivas del objetivo 2.4](../evaluaciones/practica.html?obj=2.4)
- [Lab 02 — Enterprise access design](../labs/lab-02-iam-policy/index.html): RBAC vs ABAC, SoD, acceso condicional, service accounts, JML y JIT.
- [Lab 03 — Enterprise PKI end to end](../labs/lab-03-pki-chain/index.html): jerarquía 2-tier, extensiones, cadena incompleta, revocación, plantillas y ACME.
