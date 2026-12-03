# Guía de contenido del kit SecurityX (CAS-005)

> [!KEY] Para quién es este documento
> Para cualquiera que escriba o edite contenido del kit (personas o agentes). Define **cómo se enseña**, **qué formato** usa cada pieza y **qué calidad mínima** se exige. Si algo de aquí entra en conflicto con tu intuición, gana este documento.

## 1. El estudiante y la misión

- **Quién estudia:** profesional de IT hispanohablante que prepara el **CompTIA SecurityX (CAS-005)**, nivel arquitecto/ingeniero senior. El examen es **en inglés**.
- **Qué necesita** (en sus propias palabras): *"explicación funcional real de cómo trabaja, detalles del proceso de cómo ocurre y por qué, analogías útiles, y toda la mecánica descrita de forma amigable"*. Y además **dominar el inglés técnico** con el que se formulan las preguntas.
- **La misión del kit:** que entienda los conceptos de verdad (no memorice), que sepa aplicarlos a escenarios y que reconozca al instante cómo se expresan en inglés en el examen.

### Principios pedagógicos (obligatorios)

1. **Idea → analogía → mecánica → porqué → ejemplo real → inglés de examen → trampas → autoevaluación.** Cada concepto importante sigue ese arco.
2. **Explicación funcional, no definiciones de diccionario.** No basta "OCSP es un protocolo de revocación". Hay que contar *quién pregunta a quién, qué viaja por la red, qué se firma, qué pasa si el servidor OCSP no responde y por qué se inventó el stapling*.
3. **Analogías que encajen con la mecánica.** Una buena analogía predice el comportamiento real. Di siempre **dónde se rompe** la analogía ("ojo: la analogía falla en...").
4. **Andamiaje bilingüe.** Explicas en español, pero todos los términos técnicos aparecen en inglés en **negrita** (con traducción la primera vez), cada sección tiene su recuadro *Exam English* y el módulo cierra con un resumen en inglés.
5. **Práctica de recuperación.** Preguntas de autoevaluación (respuesta oculta) después de cada bloque grande, no solo al final.
6. **Codificación dual.** Los procesos con pasos, flujos o jerarquías llevan diagrama (SVG propio).
7. **Malentendidos explícitos.** Nombra los errores típicos y corrígelos (por ejemplo: "la clave pública NO es un archivo cifrado con SHA-256").
8. **Mentalidad de examen CAS-005.** Las preguntas piden la opción **BEST / MOST / FIRST** según las restricciones del escenario (costo, legacy, compliance, disponibilidad, OT safety...). Enseña a decidir, no solo a definir.
9. **Exactitud ante todo.** Nada inventado. Si no estás seguro de un dato (número, fecha, nombre de campo, comportamiento de un protocolo), verifícalo en una fuente primaria (RFC, NIST CSRC, OWASP, MITRE, CISA, documentación oficial del fabricante) u omítelo. Prefiere conceptos estables a cifras que cambian.
10. **Tono:** cercano, de tú, como un mentor senior en una pizarra. Claro, nada infantil, sin relleno.

### La voz del kit: un mentor que enseña desde los primeros principios

El contenido no puede sonar a manual ni a apuntes telegráficos. Tiene que sonar a alguien que sabe mucho, te tiene delante y te lo cuenta con calma: narrativa amigable con rigor de ingeniería real. Cuatro reglas:

1. **Doble capa: analogía y realidad tangible.** Cada concepto entra con una analogía cotidiana y visual que dé intuición, e inmediatamente aterriza en lo físico: qué es exactamente (un archivo de texto, un chip soldado en la placa, un proceso en memoria, un paquete con una cabecera de 20 bytes), qué formato o extensión tiene, dónde se crea, dónde se guarda y cómo viaja. La analogía y el mecanismo real van **separados de forma explícita**: el recuadro `ANALOGY` (con su *Dónde se rompe*) y después el párrafo o el recuadro `HOW` con la realidad.
2. **Cero cajas negras.** Ninguna sigla ni término aparece sin explicar qué es y de qué está hecho. La primera vez que sale una sigla en la prosa, di su nombre completo en inglés y qué hace en una frase (el tooltip de acrónimos ayuda, pero no sustituye la explicación). Ningún proceso se queda en abstracto: se cuenta paso a paso, quién envía qué a quién y qué se comprueba en cada punto.
3. **Lógica causal: el problema antes que la solución.** Cuenta primero qué problema existía, por qué fallaban las alternativas anteriores y cómo se llega razonadamente a la solución actual. Quien entiende el problema recuerda la solución, y además sabe elegirla en un escenario.
4. **Ritmo granular y tono cercano.** Lenguaje claro y envolvente, de tú, sin el tono seco de un manual académico. Los temas densos se parten en bloques cortos, y las bases quedan firmes antes de subir de nivel.

**Cómo se nota en el texto:**

- **Frases completas, con sujeto y verbo.** Nada de estilo telegrama. Mal: *"Máscara .192, bloque 64. Múltiplos: 0, 64, 128."* Bien: *"Con la máscara .192, el bloque mide 64, así que las subredes empiezan en 0, 64, 128 y 192."*
- **Las flechas no sustituyen a los verbos.** En la prosa escribe "por eso", "así que", "lo que provoca". La flecha (→) solo vale en tablas, en flujos cortos tipo `cliente → proxy → servidor` y en la pista de los recuadros `EXAM` (*"…enunciado…"* → respuesta).
- **Cada paso explica qué pasa y por qué.** Un paso de cuatro palabras no enseña nada. Los ejemplos resueltos se narran: *"Te dan `10.1.37.9/20`. La clave es ver que…"*.
- **Párrafos de una idea**, de dos a cuatro frases. Mejor tres párrafos cortos que uno largo con cinco ideas.
- **Conectores que muestran el razonamiento:** "el problema es que", "fíjate en que", "por eso", "en la práctica", "la consecuencia es".
- **Las tablas se quedan** (son el resumen que se repasa), pero con un párrafo antes que diga qué compara la tabla y cómo leerla. Las celdas pueden ser breves.
- **Español neutro, de tú.** Evita regionalismos ("ordenador" y "computadora" se cambian por "equipo"; nada de "vale", "guay" o "chévere").
- **Sin relleno ni muletillas:** fuera "es importante destacar que", "cabe mencionar", "en resumen" al principio de cada cierre, "crucial", "fundamental" repetidos y las exclamaciones de entusiasmo.
- **El inglés del examen no se toca:** los términos técnicos en inglés en **negrita** la primera vez y las frases de los recuadros `EXAM` en inglés, tal cual.

**Antes y después** (el método del tamaño de bloque, [Network+ exprés](semana-00-nivelacion/teoria-network-plus.md#np-ip)):

> [!MYTH] Antes: correcto, pero robótico
> 1. Localiza el **octeto interesante**: el que no es 255 ni 0 en la máscara.
> 2. **Bloque = 256 − valor de ese octeto de la máscara.** Las redes empiezan en múltiplos del bloque.
>
> **Ejemplo 1:** `192.0.2.77/26`. Máscara .192, bloque 64. Múltiplos: 0, 64, 128, 192. El 77 cae en 64 → red `192.0.2.64`, broadcast `192.0.2.127`, hosts `.65` a `.126`.

> [!KEY] Después: el mismo contenido, contado por un mentor
> Primero, el problema: cada vez que un equipo envía un paquete se pregunta si el destino está en su red o fuera, y para responder aplica su máscara (que, por cierto, nunca viaja en el paquete: es configuración local). Después, la analogía de las manzanas de una calle, con su *Dónde se rompe*. Y luego el método:
>
> 1. **Busca el octeto donde se corta la máscara.** Una dirección IPv4 son cuatro números del 0 al 255. Cada uno ocupa 8 bits, por eso se llaman *octetos*. En la máscara, un octeto que vale 255 es todo de red y uno que vale 0 es todo de host. El que tiene otro valor es donde está el corte, y es el único que tienes que mirar.
>
> **Ejemplo 1, el caso típico.** Te dan `192.0.2.77/26`. Un /26 equivale a la máscara `255.255.255.192`, así que el corte está en el cuarto octeto y el bloque mide 256 − 192 = 64. Los bloques empiezan en 0, 64, 128 y 192. El 77 está entre el 64 y el 128, de modo que pertenece al bloque que empieza en 64.

## 2. Plantilla de un módulo de teoría (`semana-XX/teoria.md`)

```markdown
# Semana XX — Título en español (English title)

> [!KEY] Qué vas a dominar
> 3-5 líneas: qué aprenderás, por qué importa en el examen y en la vida real.
> **Objetivos CAS-005:** 2.4 (Given a scenario, apply security concepts to the design of access, authentication, and authorization systems)

:::toc

## 0. Fundamentos previos {#fundamentos}
(Repaso de nivel Security+/Network+ que necesitas para entender la semana. Corto pero claro.)

## 1. <Concepto grande> {#concepto-1}
**La idea en una frase:** ...
> [!ANALOGY] ...
> [!HOW] ...          (mecánica paso a paso, numerada)
![Pie de figura en español con términos en inglés](../shared/img/wXX-algo.svg)
> [!WHY] ...
> [!REAL] ...         (comandos, configs, logs, ejemplos de producto)
> [!EXAM] ...         (términos, colocaciones, cómo lo pregunta el examen, pistas del enunciado)
> [!TRAP] ...         (distractores típicos / confusiones)
> [!QUIZ] ¿Pregunta? (respuesta oculta)

## N. Comparativas y decisiones {#decisiones}
Tablas "si el escenario dice X → elige Y".

## Resumen en inglés (Read it like the exam) {#resumen-en}
150-300 palabras en inglés, con los términos clave en negrita.

## Glosario de la semana {#glosario}
:::glossary wXX

## Cobertura de objetivos {#cobertura}
| Sub-tema oficial (EN) | Dónde se explica |
|---|---|
| OCSP stapling | [§3](#ocsp-stapling) |

## Practica
- [Preguntas interactivas de esta semana](../evaluaciones/practica.html?obj=2.4)
- Labs: ...
```

**Extensión orientativa:** 5.000 a 9.000 palabras por módulo. Profundidad completa (analogía + mecánica + porqué + diagrama + exam English + trampas) para los temas centrales del objetivo. **Todos** los sub-temas oficiales del objetivo (ver [exam-objectives.md](exam-objectives.md)) deben aparecer como mínimo con qué es, para qué sirve y cómo aparece en el examen. La tabla "Cobertura de objetivos" es obligatoria.

## 3. Ejemplo resuelto (el nivel de calidad esperado)

Este bloque muestra todos los elementos aplicados a un concepto. Cópialo en espíritu, no en letra.

---

### Hash: la huella digital de los datos {#hash}

**La idea en una frase:** una **hash function** (*función hash*) convierte cualquier dato, sea una palabra o un disco de 1 TB, en una huella de tamaño fijo. La misma entrada da siempre la misma huella y no hay forma práctica de volver atrás.

> [!ANALOGY] La licuadora
> Meter fruta en una licuadora es fácil, y con la misma receta siempre sale el mismo batido. Pero nadie puede "deslicuar" el batido para recuperar la fresa entera. Y si cambias **una sola** semilla, el batido sabe completamente distinto: es el **avalanche effect**.
> *Dónde se rompe la analogía:* un batido no tiene tamaño fijo; un hash sí (SHA-256 siempre da 256 bits).

> [!HOW] Qué ocurre realmente
> 1. El algoritmo (p. ej. **SHA-256**) rellena el mensaje (*padding*) y lo parte en bloques de 512 bits.
> 2. Cada bloque pasa por 64 rondas de mezcla (rotaciones, XOR y sumas) que actualizan un estado interno de 256 bits.
> 3. El estado final es el hash: 256 bits, que se escriben como 64 caracteres hexadecimales.
> 4. No hay ninguna clave: cualquiera puede calcularlo. Por eso un hash da **integrity** (integridad), pero **no** confidencialidad ni autenticidad por sí solo.

```bash
$ echo -n "hola" | sha256sum
b221d9dbb083a7f33428d7c2a3c3198ae925614d70210e28716ccaa7cd4ddb79
$ echo -n "Hola" | sha256sum     # solo cambió una mayúscula
e633f4fc79badea1dc5db970cf397c8248bac47cc3acf9915ba60b5d76b0e88f
```

> [!WHY] ¿Por qué no se puede revertir?
> Porque se pierde información a propósito: infinitas entradas posibles caen en solo 2^256 salidas. El diseño garantiza que, dada una salida, no exista un atajo mejor que probar entradas a ciegas (**preimage resistance**) y que sea inviable encontrar dos entradas con la misma salida (**collision resistance**). MD5 y SHA-1 se consideran rotos precisamente porque se encontraron colisiones prácticas.

> [!EXAM] Cómo lo verás en inglés
> - *"...ensure the file was not **altered in transit**"* → integrity → **hashing** (o mejor, una firma digital si además hay que probar el origen).
> - *"...store passwords so that a database breach does not reveal them"* → **salted hash** con un algoritmo lento: **bcrypt / scrypt / Argon2 / PBKDF2** (*key stretching*).
> - Colocaciones típicas: *compute / generate a hash*, *the hashes match / do not match*, *hash collision*, *a file's checksum*.
> - **Pista del enunciado:** "**integrity**", "**tampered**", "**verify the download**" → piensa en hash o firma.

> [!TRAP] Distractores típicos
> - "Encrypt the passwords with AES": cifrar es reversible; si roban la clave, caen todas. Para contraseñas se usa **hash + salt**.
> - "Use Base64": eso es **encoding**, no es seguridad (cualquiera lo revierte: `aG9sYQ==` → `hola`).
> - "MD5 for integrity of critical software": débil por colisiones; el examen espera SHA-256 o superior, o una firma de código.

> [!QUIZ] Si un atacante cambia un archivo y también su hash publicado en la misma web, ¿el hash te protege?
> No. El hash solo prueba integridad si lo obtienes por un **canal confiable**. Si el atacante controla ambos, usa una **digital signature** (el atacante no tiene la clave privada del publicador) o publica el hash en otro canal.

---

## 4. Sintaxis Markdown soportada por `scripts/md-to-html.mjs`

| Quieres | Escribe |
|---|---|
| Recuadro didáctico | `> [!TIPO] Título opcional` y las líneas siguientes empezando por `>` |
| Tipos de recuadro | `ANALOGY`, `HOW`, `WHY`, `EXAM`, `TRAP`, `MYTH`, `TIP`, `REAL`, `KEY`, `REMEMBER`, `NOTE`, `STEPS`, `QUIZ` |
| Autoevaluación desplegable | `> [!QUIZ] ¿Pregunta?` y en las líneas `>` siguientes la respuesta |
| Término bilingüe con tooltip | `[[certificate pinning\|anclaje de certificado]]` |
| Figura con pie | una línea que contenga solo `![Pie de la figura](../shared/img/w05-saml.svg)` |
| Figura con ancho máximo | `![Pie](../shared/img/x.svg){width=700}` |
| Bloque de código | tres comillas invertidas + lenguaje + título opcional: `` ```bash openssl s_client `` |
| Ancla estable | `## 3. OCSP stapling {#ocsp-stapling}` |
| Índice automático | `:::toc` (si no lo pones, se inserta tras el título) |
| Tabla de glosario | `:::glossary w05` (lee `scripts/glossary/w05.mjs`) |
| Tareas con check persistente | `- [ ] Hacer el lab 03` |
| Resaltado | `==texto==` |
| Teclas | `<kbd>Ctrl</kbd>` |
| Listas anidadas | indentar 2-4 espacios |

Reglas: los enlaces a `.md` se convierten solos a `.html`. Dentro de recuadros puedes usar listas, tablas y código (todas las líneas empiezan con `>`). Si necesitas un `<` literal en el texto, ponlo dentro de `código`. Para convertir un archivo: `node scripts/md-to-html.mjs semana-05-arch-access/teoria.md`.

## 5. Inglés de examen: cómo integrarlo

- **Primera aparición** de un término: `**Online Certificate Status Protocol (OCSP)**` o `[[stapling|grapado]]`. Después, usa el término en inglés con naturalidad (como se habla en la profesión).
- **Recuadro EXAM** en cada concepto central, con:
  1. Términos y **colocaciones** (verbo + sustantivo: *revoke a certificate*, *rotate a key*, *enforce MFA*, *harden a baseline*).
  2. Cómo lo formularía un *stem* de CompTIA, en inglés, con su traducción del sentido.
  3. **Pistas del enunciado → respuesta** ("*real-time revocation status*" → OCSP; "*reduce load on the OCSP responder*" → OCSP stapling).
- **Resumen en inglés** al final del módulo, redactado como lo leerías en el examen.
- **Glosario estructurado** (`scripts/glossary/wXX.mjs`), de 30 a 60 términos por semana, con un ejemplo de uso en inglés por término.
- **Preguntas y labs en inglés** (como el examen), con explicaciones en español que repiten los términos en inglés.

## 6. Diagramas SVG (`shared/img/`)

Referencia visual: [pki-cadena-confianza.svg](shared/img/pki-cadena-confianza.svg). Todos los diagramas deben verse como de la misma familia.

- **Nombre:** `shared/img/wXX-tema.svg` (minúsculas, guiones). Se usa así desde `teoria.md`: `![Pie](../shared/img/wXX-tema.svg)`.
- **Lienzo:** `viewBox="0 0 1000 H"` (H entre 380 y 760), fondo `<rect width="1000" height="H" rx="14" fill="#111823" stroke="#2d3a4f"/>`.
- **Fuente:** `font-family="Segoe UI, system-ui, sans-serif"`. Título 20 px bold `#e8eef5`; subtítulo en español 13 px `#8b9bb4`; etiquetas 15-16 px bold; texto 12.5-13 px `#cbd5e1`; notas 11-12 px itálica `#8b9bb4`. Nunca menos de 11 px.
- **Cajas:** `rx="10-12"`, relleno `#1a2332` (o `#243044` para las internas), borde de 2 px con color semántico.
- **Colores semánticos:** azul `#3b82f6` (sistemas y componentes) · verde `#22c55e` (confiable, válido, OK) · ámbar `#f59e0b` (claves y secretos) · rojo `#ef4444` (atacante, fallo, revocado) · violeta `#a78bfa` (identidad, autoridad, CA, IdP) · cian `#22d3ee` (datos, mensajes, flujo).
- **Flechas:** `stroke="#8b9bb4" stroke-width="2"` con `<marker>` en `<defs>`. Pasos numerados con círculos de `r="11"` en azul y número blanco.
- **Bilingüe:** etiqueta principal con el término en **inglés** (como en el examen) y subtítulo o nota en español.
- **Accesible y seguro:** incluye `<title>` y `<desc>`; sin scripts, sin imágenes externas, sin fuentes externas; escapa `&` como `&amp;`.
- **Texto que quepa:** calcula unos 7 px por carácter a 13 px; si no cabe, parte la línea en varios `<text>`.
- **Verifícalo visualmente** (obligatorio): ábrelo en el navegador o haz una captura con Chrome/Edge headless, con un perfil temporal propio y la ventana ajustada al `viewBox`:

```bash
# Windows (Git Bash): cambia la ruta del navegador y de la carpeta del kit por las tuyas
"/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" --headless=new --disable-gpu --hide-scrollbars --no-first-run --user-data-dir="$TEMP/sx-prof" --screenshot="$TEMP/NOMBRE.png" --window-size=1000,600 "file:///RUTA/AL/KIT/shared/img/NOMBRE.svg"
```

Después abre el PNG y corrige solapamientos o texto cortado.

El navegador puede tardar unos segundos en escribir el PNG; espera antes de abrirlo. Si no se genera, repite el comando con otro `--user-data-dir`. Al terminar, comprueba que no queden procesos del navegador headless abiertos. Las capturas de una URL con `#ancla` salen en blanco; captura la página completa con más altura de ventana.

## 7. Banco de preguntas (`scripts/banks/wXX.mjs`)

```js
// scripts/banks/w05.mjs
export default [
  {
    id: "2.4-01",                 // <objetivo>-<nn>, único en todo el kit
    obj: "2.4",                   // objetivo oficial
    type: "single",               // "single" | "multi" | "order" | "match"
    diff: 2,                      // 1 = base, 2 = nivel examen, 3 = difícil
    stem: "A financial company must ensure that revoked certificates are rejected within minutes while minimizing latency and the privacy impact of clients contacting the CA. Which of the following BEST meets these requirements?",
    stem_es: "Una empresa financiera debe asegurar que los certificados revocados se rechacen en minutos, minimizando la latencia y el impacto en privacidad de que los clientes contacten a la CA. ¿Qué opción cumple MEJOR estos requisitos?",
    choices: [
      "Publish a CRL every 24 hours",
      "Enable OCSP stapling on the web servers",
      "Implement certificate pinning in all browsers",
      "Increase the certificate validity period"
    ],
    answer: 1,                    // índice (0-3). En "multi": [0, 3]
    rationale: [                  // UNA explicación por opción, en español, sin "Correcta:"/"Incorrecta:"
      "Una CRL diaria puede dejar hasta 24 h un certificado revocado aceptado: no cumple 'en minutos'.",
      "Con OCSP stapling el servidor adjunta en el handshake una respuesta OCSP firmada y reciente: estado fresco, sin latencia extra y sin que el cliente revele a la CA qué sitio visita.",
      "Pinning fija qué clave se acepta, pero no comunica revocaciones.",
      "Alargar la validez empeora el problema: más tiempo de exposición."
    ],
    explanation: "**OCSP stapling** resuelve los dos problemas del OCSP clásico: la latencia y la privacidad. Pistas del enunciado: *within minutes* + *minimizing latency* + *privacy*.",
    ref: "semana-05-arch-access/teoria.html#ocsp-stapling",   // sección de teoría (desde la raíz del kit)
    tags: ["pki", "ocsp"]
  }
];
```

**Tipos:**
- `single`: 4 opciones, 1 correcta.
- `multi`: 5-6 opciones, `answer` con 2 o 3 índices. El motor añade "(Select TWO.)"; **no lo escribas** en el stem.
- `order`: `items: [...]` en el **orden correcto**; el motor los baraja. Stem del tipo *"Place the following steps in the correct order."*. Usa `explanation`, no `rationale`.
- `match`: `pairs: [["left", "right"], ...]`, y opcionalmente `extra: ["opción distractora"]`. El motor baraja la columna derecha. Usa `explanation`.

**Cómo escribir preguntas estilo CompTIA CAS-005 (obligatorio):**
1. **Escenario primero:** rol (*security architect*, *SOC analyst*, *CISO*...), contexto y restricción (*legacy*, *budget*, *compliance*, *minimal downtime*, *OT safety*...). Luego la pregunta: *Which of the following BEST / MOST likely / should FIRST ...?*
2. **Distractores plausibles:** controles reales que fallan por una restricción concreta del escenario. Están **prohibidas** las opciones absurdas ("apagar Internet", "el color del informe"), "All of the above" y "None of the above".
3. **Una sola respuesta claramente defendible** según la mejor práctica (NIST, CIS, OWASP, documentación de CompTIA). Si dos opciones pueden ser correctas, reescribe el escenario.
4. **Opciones de longitud y estilo parecidos.** La correcta no puede ser siempre la más larga.
5. **Inglés natural de examen**, sin faltas. El `stem_es` es una traducción fiel.
6. **Rationale por opción** que explique el *porqué*, ligado a la pista del escenario. La `explanation` resume la idea clave y las **pistas del enunciado**.
7. **Variedad:** unos 75% `single`, 15% `multi`, 10% `order`/`match`. Dificultad: unos 20% diff 1, 60% diff 2 y 20% diff 3. Puedes incluir artefactos en el stem (logs, configs, cabeceras) con `<pre>...</pre>`, escapando `<` y `>` como `&lt;` y `&gt;`.
8. **Cobertura:** reparte las preguntas entre **todos** los sub-temas oficiales del objetivo.
9. Campos HTML-capaces: `stem`, `rationale`, `explanation`. Texto plano (el motor lo escapa): `choices`, `items`, `pairs`. En todos funciona `` `código` `` y `**negrita**`.

## 8. Labs (`labs/lab-NN-nombre/`)

Cada lab tiene tres archivos: `index.html` (plantilla fija, abajo), `lab.js` (datos) y `README.md` (qué se practica).

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Lab NN — Título | SecurityX CAS-005</title>
  <link rel="stylesheet" href="../../shared/styles.css" />
  <script>try{if(localStorage.getItem("sx-theme")==="light")document.documentElement.dataset.theme="light"}catch(e){}</script>
</head>
<body>
  <div class="wrap" id="labApp"></div>
  <script src="../../shared/sx-core.js"></script>
  <script src="../../shared/lab-engine.js"></script>
  <script src="lab.js"></script>
</body>
</html>
```

```js
// labs/lab-03-pki-chain/lab.js
LabEngine.init({
  id: "lab-03",
  title: "Lab 03 — PKI chain of trust troubleshooting",
  subtitle_es: "Diagnosticar y reparar una cadena de certificados rota",
  objectives: ["2.4", "3.3"],
  minutes: 30,
  scenario: "<p>You are the security engineer at ... (EN, HTML)</p>",
  scenario_es: "<p>Resumen en español del escenario.</p>",
  skills: ["Leer la salida de openssl s_client", "Elegir entre CRL, OCSP y stapling"],
  steps: [
    {
      title: "Read the server's certificate chain",
      body: "<p>Context in English...</p>",
      body_es: "<p>Contexto en español (opcional)</p>",
      artifact: { title: "openssl s_client -connect api.corp.local:443", lang: "text", content: "CONNECTED(00000003)\ndepth=0 CN = api.corp.local\nverify error:num=20:unable to get local issuer certificate" },
      task: {
        type: "single",
        stem: "What is the MOST likely cause of the error?",
        stem_es: "¿Cuál es la causa MÁS probable del error?",
        choices: ["...", "...", "...", "..."],
        answer: 1,
        rationale: ["...", "...", "...", "..."],
        hint: "Fíjate en la profundidad (depth) de la cadena que llega.",
        explanation: "..."
      },
      debrief: "<p>Explicación más profunda que aparece tras responder (ES).</p>"
    }
  ],
  takeaways: ["La raíz nunca se envía; el servidor envía leaf + intermedias.", "..."],
  theory: [{ label: "Semana 05 — PKI architecture", href: "../../semana-05-arch-access/teoria.html#pki" }]
});
```

- `task.type`: `single`, `multi`, `order`, `match` (igual que en los bancos) e `input` (respuesta corta, con `accept: ["12000","12,000"]`, `normalize: "number"` o `"text"` y `placeholder`).
- `artifact` puede ser un objeto o un array de objetos. `content` es **texto plano**: el motor lo escapa, así que puedes pegar logs, cabeceras de email, YAML, JSON o salidas de comandos tal cual.
- **Calidad PBQ:** entre 8 y 14 pasos, con al menos 3 tipos de tarea distintos, artefactos realistas (logs, configs, cabeceras, salidas de herramientas) y una progresión lógica (investigar → diagnosticar → decidir → remediar → validar). Escenario y preguntas en inglés; retroalimentación y debrief en español.
- `README.md` del lab: objetivos, qué practicas, conceptos previos (con enlaces a teoría) y duración.

## 9. Glosario (`scripts/glossary/wXX.mjs`)

```js
export default [
  {
    en: "Certificate revocation",
    es: "Revocación de certificado",
    def: "Invalidar un certificado antes de que expire (clave comprometida, baja del empleado, error de emisión).",
    ex: "The CA must **revoke** the certificate immediately after the private key was exposed."
  }
];
```

Entre 30 y 60 términos por semana: términos del objetivo + **verbos y colocaciones** de examen. `ex` es una frase en inglés como la leerías en una pregunta.

**Acrónimos (tooltip al pasar el ratón).** `shared/abbr.js` marca en todas las páginas las siglas que conoce y muestra su expansión. No hay que escribir nada especial en el Markdown: basta con poner la sigla en mayúsculas, como en el examen. El diccionario lo genera `build.mjs` (`shared/acronyms-data.js`) a partir de `acronyms.md`, del mazo `scripts/flashcards/acronimos.mjs`, de los términos del glosario con forma "Nombre largo (ACR)" y de `scripts/acronyms-extra.mjs`, que manda sobre todos. Si una sigla nueva no muestra nada, o una tiene dos significados según el contexto (CSP, MAC, SOC…), añádela o corrígela en `acronyms-extra.mjs` como `ACR: ["Expansión en inglés", "explicación breve en español"]`. Nunca se marcan: el código, las flashcards, los ejercicios de emparejar u ordenar (darían la respuesta), el buscador y las preguntas de un simulacro en curso.

## 10. Plan semanal (`semana-XX/README.md`)

```markdown
# Semana XX — Título (English title)

> [!KEY] Esta semana
> Qué dominarás y por qué importa. Tiempo estimado: ~9 h.

## Objetivos CAS-005
- **2.4** *Given a scenario, apply security concepts to the design of access, authentication, and authorization systems.* — Traducción.

## Plan de estudio
| Sesión | Qué hacer | Duración |
|---|---|---|
| 1 | Teoría §0–§2 + diagrama X | 90 min |
| ... | ... | ... |

## Materiales
- Teoría: [teoria.md](teoria.md)
- Labs: [Lab 03 — PKI chain](../labs/lab-03-pki-chain/index.html)
- Preguntas: [Practica 2.4](../evaluaciones/practica.html?obj=2.4)
- Repaso: flashcards / cheatsheet relacionados

## Autoevaluación
> [!QUIZ] Pregunta clave 1
> Respuesta.

## Checklist
- [ ] Teoría leída y diagramas entendidos
- [ ] Lab(s) completados con ≥ 85 %
- [ ] Práctica del objetivo con ≥ 80 %
- [ ] 10 términos nuevos del glosario en tu error log
```

## 11. Checklist de calidad antes de entregar

- [ ] Todos los sub-temas oficiales del objetivo cubiertos y listados en "Cobertura de objetivos".
- [ ] Cada concepto central tiene analogía, mecánica paso a paso, porqué, recuadro EXAM y trampas.
- [ ] Al menos 3 diagramas SVG propios por módulo, verificados visualmente.
- [ ] Sin datos inventados: los comandos, campos, puertos y nombres son reales.
- [ ] Preguntas: escenario + restricción, distractores plausibles, rationale por opción, `stem_es`, mezcla de tipos.
- [ ] `node scripts/validate-content.mjs wXX` sin errores.
- [ ] `node scripts/md-to-html.mjs <tus .md>` sin avisos, y la página revisada con una captura headless.
