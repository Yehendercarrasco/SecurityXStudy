# Semana 01 — Fundamentos y punto de partida (Foundations)

> [!KEY] Esta semana
> Esta primera semana tiene tres metas. La primera es **saber dónde estás**, y para eso haces un diagnóstico sin ayudas. La segunda es **montar el método** de estudio que usarás durante 14 semanas. La tercera es **dominar los fundamentos de criptografía y PKI**, que aparecen en media docena de objetivos del examen y que, si los entiendes bien ahora, te facilitan todo lo que viene después. Calcula unas 9 h repartidas en 3 días.

> [!TIP] Repaso exprés
> ¿Te falta base para esta semana? La tienes resumida en la [Semana 00 · Nivelación](../semana-00-nivelacion/README.md): [Network+ · OSI y TCP/IP](../semana-00-nivelacion/teoria-network-plus.md#np-modelos) · [Network+ · puertos y protocolos](../semana-00-nivelacion/teoria-network-plus.md#np-puertos) · [Security+ · conceptos y tipos de control](../semana-00-nivelacion/teoria-security-plus.md#sp-conceptos).

## Objetivos CAS-005

- Visión general de los **23 objetivos** y sus pesos: [mapa oficial](../exam-objectives.md).
- Base transversal para **2.4** (PKI architecture), **3.3** (TLS/PKI issues), **3.7** y **3.8** (cryptography): [Criptografía y PKI desde cero](teoria-cripto-pki.md).

## Plan de estudio

### Día 1 — Dónde estoy

| Sesión | Qué hacer | Duración |
|---|---|---|
| 1 | Lee el [mapa de objetivos](../exam-objectives.md), sobre todo la tabla "Lee los verbos". Marca los temas que te suenan a chino | 45 min |
| 2 | Haz el [diagnóstico inicial](../evaluaciones/diagnostico-inicial.html) **sin mirar nada**. Apunta tu % por dominio en [Mi progreso](../progreso.html) | 90 min |
| 3 | Revisa **cada** pregunta fallada: lee la explicación de las cuatro opciones y abre "Ver el enunciado en español" solo después de intentar entenderlo en inglés | 45 min |

### Día 2 — Criptografía desde cero (parte 1)

| Sesión | Qué hacer | Duración |
|---|---|---|
| 1 | [Teoría §0-§3](teoria-cripto-pki.md): las 6 herramientas, encoding, hash, salt, HMAC, simétrica | 75 min |
| 2 | [Teoría §4-§7](teoria-cripto-pki.md#asimetrica): el par de claves, **el buzón y el sello**, cifrado híbrido, Diffie-Hellman, firma digital. Explica en voz alta el diagrama del buzón sin mirarlo | 90 min |
| 3 | [Flashcards de cripto](../flashcards/flashcards-crypto.html) + responde los recuadros ❓ de las secciones leídas | 30 min |

### Día 3 — PKI y TLS (parte 2) + método de examen

| Sesión | Qué hacer | Duración |
|---|---|---|
| 1 | [Teoría §8-§12](teoria-cripto-pki.md#certificados): certificados, cadena de confianza, CSR, **TLS 1.3 paso a paso**, revocación | 90 min |
| 2 | [Teoría §13-§16](teoria-cripto-pki.md#tipos-de-certificado) + el resumen en inglés en voz alta + la autoevaluación final | 45 min |
| 3 | [Estrategia de examen](dia-02-estrategia.html) + [cheatsheet Exam English](../cheatsheets/cs-exam-english.md) + [drill de stems](../evaluaciones/drill-exam-english.html) | 60 min |

## Materiales

- Teoría: [Criptografía y PKI desde cero](teoria-cripto-pki.md), con 9 diagramas, salidas reales de OpenSSL y un glosario de 58 términos.
- Evaluación: [Diagnóstico inicial](../evaluaciones/diagnostico-inicial.html) (40 preguntas en inglés, proporción oficial por dominio).
- Inglés de examen: [Cheatsheet](../cheatsheets/cs-exam-english.md) · [Flashcards de stems](../flashcards/flashcards-exam-english.html) · [Drill](../evaluaciones/drill-exam-english.html) · [Glosario EN↔ES completo](../glosario.html).
- Repaso: [Flashcards de vocabulario](../flashcards/flashcards-vocabulario.html) (usa ⇄ para practicar de español a inglés) · [Acrónimos](../acronyms.md).

## El método que usarás todo el curso

> [!TIP] El ciclo de cada semana
> 1. **Teoría activa:** lee con el diagrama delante y responde cada ❓ *antes* de desplegarlo.
> 2. **Lab:** hazlo una vez con pistas y repítelo a los pocos días sin ellas.
> 3. **Práctica en inglés:** usa el botón "Practicar" de cada objetivo; primero intenta entender el enunciado en inglés y solo después ábrelo en español.
> 4. **Repaso de errores:** la plataforma guarda cada fallo; [Repasar mis errores](../evaluaciones/repaso.html) te los vuelve a preguntar hasta que aciertes dos veces seguidas.
> 5. **Vocabulario:** 10 minutos diarios de [flashcards](../flashcards/flashcards-vocabulario.html).

> [!EXAM] El hábito del inglés
> En cada pregunta que falles, escribe una línea en tu cuaderno de errores, **en inglés para lo técnico y en español para tu razonamiento**:
>
> `Ask: BEST control to... | Constraint: legacy OT, no downtime | Clue word: "compensating" | Por qué fallé: elegí parchear, pero no se puede`
>
> En 14 semanas habrás visto cientos de enunciados reales en inglés y el idioma dejará de ser un obstáculo.

## Autoevaluación

> [!QUIZ] ¿Qué porcentaje del examen pesa el dominio 3 y cuántas preguntas supone en un examen de 90?
> Pesa un **31 %**, es decir, unas **28 preguntas**. Es el dominio más pesado del examen y cubre Security Engineering: IAM, endpoints, red, hardware, OT, automatización y criptografía.

> [!QUIZ] Para enviar un archivo que solo Ana pueda leer, ¿qué clave usas?
> Usas la **clave pública de Ana**. En la práctica se hace con cifrado híbrido: cifras el archivo con AES y cifras la clave AES con la pública de Ana.

> [!QUIZ] ¿Qué significa que un objetivo empiece con "Given a scenario"?
> Que te presentarán un caso con restricciones y tendrás que elegir la **mejor** acción entre varias opciones que parecen razonables, no recitar una definición.

## Checklist

- [ ] Has hecho el diagnóstico y anotado tu % por dominio en Mi progreso
- [ ] Has leído el mapa de objetivos y conoces los 4 dominios y sus pesos
- [ ] Has leído el módulo de criptografía y PKI completo y respondido todas las ❓
- [ ] Sabes explicar sin mirar el buzón y el sello, la cadena de confianza y el handshake de TLS 1.3
- [ ] Tienes creado tu cuaderno de errores con el formato Ask / Constraint / Clue word / Por qué fallé
- [ ] Ya practicas 10 minutos diarios de flashcards de vocabulario
