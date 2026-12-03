# CompTIA SecurityX (CAS-005) — Prep Kit

Plataforma de estudio para el **CompTIA SecurityX (CAS-005)**: una semana 00 de nivelación y 14 semanas (~9 h/semana), teoría profunda en español **con el inglés del examen**, diagramas propios, labs tipo PBQ y un banco de preguntas únicas en inglés con la explicación de cada opción.

> [!KEY] Cómo empezar
> 1. Descarga el kit (`git clone https://github.com/Yehendercarrasco/SecurityXStudy.git` o **Code → Download ZIP**) y abre **`index.html`** en el navegador con doble clic. No hace falta instalar nada. También funciona servido por cualquier servidor web local (XAMPP, `python -m http.server`…).
> 2. Pulsa **▶ Empezar el curso** (las veces siguientes verás **▶ Continuar donde lo dejaste**).
> 3. Avanza con la barra inferior: **✓ Completar** al terminar cada actividad y **Siguiente →** para pasar a la próxima.

> [!TIP] En el móvil, ábrelo como web
> Si abres `index.html` desde el gestor de archivos del móvil, o desde la vista de archivos de GitHub, lo verás en blanco y como texto plano. El navegador no puede cargar los estilos ni los scripts de la carpeta `shared/`. En el móvil, usa la versión web: **https://yehendercarrasco.github.io/SecurityXStudy/**. Si tienes tu propia copia (un *fork*), publícala igual en **Settings → Pages → Deploy from a branch → `main` / (root)**.
> El progreso se guarda en cada navegador por separado. Para seguir en el móvil donde ibas en el PC, usa **Mi progreso → Exportar progreso (JSON)** en uno e **Importar** en el otro.

## Cómo se navega el curso

- **Curso guiado:** semana 00 de nivelación + 14 semanas, con 105 actividades en orden (lecciones → labs → práctica → vocabulario → evaluación) y unas 82 h estimadas. Las teorías largas se dividen en **lecciones de 25-60 min** dentro de la misma página.
- **Barra del curso** (abajo, en cada página): dónde estás ("Semana 05 · 3/7"), horas cubiertas y los botones **← Anterior · ✓ Completar · Siguiente →**.
- **✓ Completar** abre **3 preguntas** sobre lo que acabas de estudiar:
  - **3/3:** queda en verde.
  - **2/3:** completada, con aviso.
  - **0-1/3:** te recomienda repasar, pero puedes marcarla igualmente y seguir.
  - Los labs, las evaluaciones y los simulacros se completan solos al terminarlos.
  - Las preguntas de repaso nunca salen de los simulacros, para que lleguen intactos a las semanas 13-14.
- **Continuar:** el hub recuerda la última página y la posición exacta de lectura.
- **Repaso espaciado:** cada lección completada vuelve a preguntarse a los 2, 7, 21 y 60 días (3 preguntas). Si fallas, vuelve al día siguiente. El hub avisa de cuántas tocan hoy (**🧠 Repasar ahora**).
- **Fecha de examen:** ponla en el hub (**Tu estado**) y verás las horas por semana que necesitas para terminar una semana antes, tu ritmo real de las últimas 2 semanas y la fecha a la que terminarías.
- **Búsqueda global:** **🔎 Buscar**, **Ctrl + K** o **/** en cualquier página. Busca en inglés o en español en los títulos y términos clave de todas las teorías, en labs, cheatsheets, evaluaciones y el glosario.
- **Acrónimos con su significado:** pasa el ratón por cualquier sigla subrayada con puntos (WAF, TLS, SIEM…) o tócala en el móvil. Verás la expansión en inglés, tal como sale en el examen, y una línea en español. Son más de 700. En los simulacros en modo examen se desactiva, porque en Pearson VUE no tendrás esa ayuda.
- **Índice de cada semana** (su README): lista de lecciones y actividades con su estado, sus minutos y un botón directo ("Ir a la lección", "Ir al lab", "Hacer la práctica"…).

## Qué incluye

| Pieza | Qué es | Dónde |
|---|---|---|
| **Mapa oficial** | Los 23 objetivos del CAS-005 con todos sus sub-temas en inglés, traducción y semana del kit | `exam-objectives.md` |
| **Teoría por semana** | Para cada concepto: idea en una frase → analogía (y dónde se rompe) → mecánica paso a paso → por qué → ejemplos reales → **Exam English** → trampas → autoevaluación | `semana-XX/teoria*.md` |
| **Nivelación (semana 00)** | Diagnóstico de 25 preguntas y un módulo exprés por cada certificación recomendada (Network+, Security+, Cloud+, CySA+, PenTest+): solo lo que SecurityX da por sabido. Cada semana enlaza a la sección exacta con un recuadro **Repaso exprés** | `semana-00-nivelacion/` |
| **Módulo base** | Criptografía y PKI desde cero: hash, simétrica, asimétrica (el buzón y el sello), firma, certificados, TLS 1.3, revocación | `semana-01-fundamentos/teoria-cripto-pki.md` |
| **Diagramas** | SVG propios, bilingües (término en inglés, explicación en español) | `shared/img/` |
| **Labs PBQ** | Escenarios en inglés con artefactos reales (logs, configs, cabeceras) y tareas de elegir, ordenar, emparejar y calcular | `labs/lab-XX-*/` |
| **Banco de preguntas** | Preguntas únicas en inglés, estilo CompTIA, con *rationale* por opción, traducción del enunciado y enlace a la teoría | `scripts/banks/` → `shared/banks/` |
| **Evaluaciones** | Diagnóstico, 4 evaluaciones por dominio, 2 simulacros de 90 preguntas en 165 min **sin repetir preguntas**, práctica a medida y repaso de errores | `evaluaciones/` |
| **Exam English** | Ayuda de vocabulario en las preguntas, glosario buscable, flashcards EN↔ES, cheatsheet de stems y drill de lectura | `glosario.html`, `flashcards/`, `cheatsheets/` |
| **Progreso** | Horas cubiertas, actividades completadas por semana, dominio por objetivo y por dominio, historial, labs y exportar/importar | `progreso.html` |

## Cómo funciona la práctica

- **Modo práctica:** feedback inmediato con la explicación de **cada** opción, el enunciado traducido (que solo se abre después de responder, para entrenar la lectura en inglés) y un enlace a la sección de teoría.
- **Modo examen:** como en Pearson VUE: cronómetro, marcar para revisar (⚑), cuadrícula de revisión y PBQ al principio.
- **Ayuda de vocabulario:** los términos del glosario aparecen subrayados en los enunciados, con su traducción al pasar el ratón.
- **Repaso de errores:** cada fallo entra en tu cola y sale tras dos aciertos seguidos. Incluye también los fallos de **✓ Completar** y del diagnóstico de nivelación.
- **Flashcards con repetición espaciada:** sistema Leitner; el mazo de vocabulario se puede practicar en dirección ES → EN.

## Criterio go/no-go

| Métrica | Umbral |
|---|---|
| Simulacros 1 y 2 | ≥ 80 % en ambos |
| Evaluación por dominio | ≥ 75 % en cada dominio |
| Labs | ≥ 85 %, repetidos sin pistas |

El examen real es pass/fail sin puntuación publicada; el 80 % es un margen de seguridad del kit.

## Dominios del examen

| Dominio | Peso | Semanas |
|---|---|---|
| 1. Governance, Risk & Compliance | 20 % | 02 – 03 |
| 2. Security Architecture | 27 % | 04 – 06 |
| 3. Security Engineering | 31 % | 07 – 10 |
| 4. Security Operations | 22 % | 11 – 12 |

## Para editar o ampliar el contenido

- Lee primero **[CONTENT-GUIDE.md](CONTENT-GUIDE.md)**: plantilla pedagógica, sintaxis Markdown extendida (recuadros, términos bilingües, figuras), estilo de los diagramas y formato de preguntas, labs y glosarios.
- Validar: `node scripts/validate-content.mjs` (o `node scripts/validate-content.mjs w05` para una semana).
- Construir todo (bancos, evaluaciones, glosario, flashcards, curso y páginas HTML): `node scripts/build.mjs`.
- Orden del curso (qué actividades tiene cada semana): `scripts/course.mjs`. Para ver el resultado: `node scripts/show-course.mjs`.
- Preguntas de repaso de **✓ Completar** fuera del banco: `scripts/checks/w01.mjs` (cripto y PKI) y `net`, `sec`, `cloud`, `cysa`, `pentest` (nivelación). Se validan con `node scripts/validate-content.mjs <pool>`. El diagnóstico de nivelación toma 5 de cada pool.

## Notas

- Material original de estudio: nada de *brain dumps*. Las preguntas son escenarios redactados para este kit.
- Todo funciona sin conexión y sin instalar nada; el progreso se guarda en el navegador (`localStorage`).
- Si abres el kit unas veces como archivo local y otras desde un servidor web, el navegador guarda progresos distintos: usa **Mi progreso → Exportar/Importar** para unificarlos.
