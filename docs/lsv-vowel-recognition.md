# Auditoría y estabilidad del reconocimiento de vocales LSV

Esta revisión parte de `542ad0d`. Mejora la continuidad de la captura de práctica, la recuperación
de la cámara y la coherencia de la retroalimentación. La validación lingüística de A, E, I, O y U
sigue pendiente de una evaluación con personas y muestras LSV revisadas.

La demostración publicada se puede activar desde el panel de una vocal. Antes de activarla, la
detección de manos puede funcionar sin modelo de letras. El botón **Analizar mi seña** inicia la
captura y el intento queda visible como coincidencia experimental, candidata diferente o resultado
incierto. La cobertura se comprueba con la mano observada durante la captura. E tiene dos
prototipos derechos en el artefacto y cero izquierdos. Los pesos y umbrales se conservan.

## Arquitectura y línea base

| Capa                  | Componentes auditados                                                                                                                               | Comportamiento                                                                                                                                                                               |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Entrada educativa     | `VowelCurriculumLesson`, `VowelCameraJourney`, `VowelSignBridge`, `CameraPracticeLoader`, `CameraExercise`                                          | Cámara voluntaria y montaje por vocal. Cambiar de actividad desmonta el visor.                                                                                                               |
| Cámara y detector     | `use-hand-camera.js`, `camera-session.js`, `hand-engine.js`, `CameraView.jsx`, `camera-layout.css`                                                  | Una sesión por acción. Carga WASM local con SIMD cuando está disponible, CPU y hash verificado del modelo FP16. Cancela al salir, al ocultar el documento o al detener.                      |
| Asociación y encuadre | `hand-tracker.js`, `hand-track-matching.js`, `handedness.js`, `hand-guidance.js`                                                                    | Asocia muñecas con unicidad, usa tres observaciones para adquirir lateralidad y detecta cruces cercanos y etiquetas duplicadas. Conserva etiqueta cruda y corrección.                        |
| Captura e inferencia  | `use-auto-capture.js`, `use-model-attempt.js`, `use-sequence-capture.js`, `hand-sequence.js`, `recording-frames.js`, `sequence.js`, `classifier.js` | La captura automática pide un segundo de encuadre estable y reúne tres segundos. La clasificación usa DTW/1NN por mano y devuelve candidata o abstención.                                    |
| Resultado y datos     | `camera-stage.js`, `capture-feedback.js`, `AttemptResult`, `WorkspaceAttempt`, `use-vowel-progress.js`, `Backend/src/modules/learning`              | El resultado de cámara es formativo y local. La API valida opciones académicas con sus rutas y contratos existentes. La cámara conserva únicamente recuentos por letra en el progreso local. |
| Datos y evaluación    | `shared/lsv/training-eligibility.js`, `sequence-quality.js`, `training-data.js`, `train.js`, `model-evaluation.js`, `metrics.js`, `readiness.js`    | Entrenamiento y evaluación supervisados fuera de las lecciones. Comprueba evidencia de revisión, procedencia, independencia y cobertura.                                                     |

La cámara frontal solicita 640 × 480 como preferencia. El visor adapta su proporción a las
dimensiones reales. `requestAnimationFrame` procesa un cuadro nuevo cuando pasaron al menos 100 ms
desde el anterior, con un máximo nominal de 10 inferencias/s. El espejo es CSS en video y overlay.
Los píxeles originales y las etiquetas de MediaPipe llegan al tracker sin intercambio Left/Right.
La etiqueta del SDK sigue siendo una predicción. Validarla requiere observar la mano anatómica en
el original, con sensor frontal, palma, dorso, cruces y espejado documentados.
El tracker admite asociaciones de muñeca hasta 0,3 en coordenadas normalizadas y 400 ms. Solo
considera votos de lateralidad del SDK con puntuación de 0,65 o más. Estos valores existentes
pertenecen al tracker y son independientes de los mínimos de detección, presencia y seguimiento
de MediaPipe.

Hand Landmarker usa `VIDEO` y `numHands: 2`. Los mínimos de detección, presencia y seguimiento
usan los valores predeterminados documentados, 0,5 cada uno. Respectivamente gobiernan la
detección de palma, cuándo recuperar la palma tras perder presencia y la coincidencia de cajas de
seguimiento. La API web entrega 21 puntos de imagen, 21 coordenadas 3D de mundo y categorías de
lateralidad por mano. La puntuación de lateralidad no mide confianza de seña ni expone puntuaciones
internas de presencia o seguimiento. La inferencia web es síncrona. Procede medir su coste en
equipos lentos antes de moverla a un worker o cambiar resolución y frecuencia.
[Hand Landmarker web](https://developers.google.com/edge/mediapipe/solutions/vision/hand_landmarker?tab=Web)
· [MediaPipe Hands](https://research.google/pubs/mediapipe-hands-on-device-real-time-hand-tracking/)
· [Ejemplos web de Google](https://github.com/google-ai-edge/mediapipe-samples-web)

## Normalización y cobertura por vocal

`screen-pose-wrist-v1` corrige la relación de aspecto, centra en la muñeca y escala por la
distancia muñeca–MCP del dedo medio, promediada en la captura. Conserva profundidad relativa,
orientación en pantalla y trayectoria de la muñeca. Usa 16 observaciones remuestreadas desde
cuadros reales y 66 rasgos por paso. DTW compara distancia a prototipos por mano y se abstiene
sin cobertura, ante fondo `NONE`, distancia excesiva o margen insuficiente entre clases. El radio
y el margen de la demo son heurísticos. La distancia no es una probabilidad.

Las siguientes descripciones proceden de las fichas versionadas y de `vowelGuides`, con
procedencia en `Frontend/src/assets/lsv-manual/provenance.json`. Son observaciones de las vistas
dibujadas. Las cinco se tratan como poses estáticas en este piloto. Los ángulos aceptables, la
orientación relativa al interlocutor y las variantes de ambas manos necesitan revisión en video.

| Vocal | Configuración y vista en la ficha                                                                                                 | Confusión a estudiar                                      | Demo Right / Left |
| ----- | --------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- | ----------------- |
| A     | Vista palmar. Cuatro dedos recogidos, pulgar al costado.                                                                          | E por el pulgar. Contrastar también O en vistas oblicuas. | 2 / 0             |
| E     | Vista palmar. Cuatro dedos curvados, pulgar delante de la palma y bajo los dedos.                                                 | A, sobre todo al quedar oculto el pulgar.                 | 2 / 0             |
| I     | Vista palmar. Meñique extendido, demás dedos recogidos.                                                                           | U y oclusión del meñique.                                 | 2 / 0             |
| O     | Vista oblicua con palma visible. Los dedos curvan hacia el pulgar y enmarcan una abertura.                                        | A o E cuando la abertura queda oculta.                    | 1 / 0             |
| U     | Vista palmar. Índice y medio extendidos juntos, anular y meñique flexionados. Pulgar delante de los dedos recogidos en el dibujo. | I. Validar separación aparente en vistas oblicuas.        | 1 / 0             |

La demo contiene además un prototipo `NONE` Right. Los inventarios locales de piloto,
cuarentena, preparación y datos elegibles estaban ausentes al ejecutar
`node Backend/scripts/audit-lsv-handedness.js`. Su auditoría histórica informa cero registros
elegibles y ninguna persona independiente verificada. Las fichas no aportan trayectorias ni
ejecuciones reales. La mejora aplicada a cada vocal es la misma comprobación de continuidad,
cobertura por mano y consistencia del recuento. No se introdujeron reglas anatómicas de decisión
ni nuevos pesos. [Auditoría anterior de lateralidad](lsv-left-hand-feedback.md)

Los ángulos MCP/PIP/DIP y las distancias relativas pulgar–dedos son buenos candidatos para comparar
con la geometría actual en poses estáticas. Una mediana por ventana y un clasificador ligero sobre
rasgos normalizados son referencias de comparación. Conservar los puntos originales para
inspección controlada y una señal explícita de orientación al evaluar coordenadas 3D o un marco de
palma. Alinear todo a la palma podría borrar una distinción real de orientación. Para J, Ñ y Z
primero revisar trayectoria, comienzo y cierre de la ejecución. Comparar DTW con un modelo temporal
ligero solo con secuencias revisadas y particiones comparables. Una CNN, GRU o LSTM necesita
evidencia adicional de mejora sobre esa línea base.

## Defectos confirmados y correcciones

| Caso                                                  | Antes                                                                                       | Ahora                                                                                                                                                                                                                                                                                                              |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Un cuadro ausente en mitad de una captura de práctica | La extracción estricta rechazaba el intento entero.                                         | Una sola ausencia interior es recuperable con observaciones estables de la misma mano y track a ambos lados y hasta 400 ms entre ellas. Se omite únicamente el cuadro vacío al inferir. El original conserva la ausencia. Inicio, duración, mínimo de 16 observaciones y validación de geometría siguen aplicando. |
| Mano detectada sin cobertura                          | Podía esperar una captura completa para conocer la abstención.                              | Con lateralidad estable se comprueba que haya ejemplos reales de la vocal y `NONE` para esa mano. Si falta cobertura, la práctica pasa a observación y conserva la ficha.                                                                                                                                          |
| Diagnóstico de calidad y candidata iguales            | La pantalla mostraba captura insuficiente, pero la coincidencia podía sumarse al resumen.   | El recuento guarda incertidumbre si existe un problema de captura. Los recuentos históricos se conservan porque no contienen evidencia para reclasificar.                                                                                                                                                          |
| Desconexión durante inicialización                    | El listener de fin de pista se instalaba después de cargar el motor.                        | La escucha comienza al obtener el stream. Un motor que llega tarde se cierra y la vista ofrece reactivar. Los resultados de una sesión anterior quedan fuera del nuevo intento.                                                                                                                                    |
| Mensajes y carga visual                               | El detector actualizaba todo el estado React y redimensionaba el lienzo en cada inferencia. | El estado visual cambia con los datos visibles. El lienzo se redimensiona al cambiar la resolución. El panel integrado anuncia los estados del intento y los mensajes de abstención remiten a la ficha, sin atribuir el fallo a distancia o dedos.                                                                 |

Los estados de cámara indisponible, sin mano, encuadre por ajustar, captura en curso, observación
sin cobertura, abstención y candidata quedan separados. Un resultado coincidente habilita las
acciones voluntarias previstas. El sistema no dispone de evidencia para mostrar «incorrecta»,
«correcta» o «correcta confirmada» como juicios lingüísticos. La estabilidad se refiere a continuidad
de captura. Una sola detección, dos manos, pérdida sostenida o cambio de identidad de seguimiento
no producen una candidata válida en este flujo. La adquisición puede asociar erróneamente manos que
se sustituyen muy cerca. Esto requiere verificación con video autorizado.

`CameraDiagnostics` reutiliza el visor y los 21 puntos ya dibujados en el laboratorio local. Solo
se habilita en desarrollo con loopback. Muestra cobertura de detección, episodios de pérdida,
estado del seguimiento, lateralidad cruda y su puntuación si existe, y duración medida de la última
inferencia de MediaPipe. `LabAttemptResult` muestra aparte candidata/abstención y tiempo del
clasificador. El diagnóstico usa datos efímeros, limita la actualización a dos por segundo y no
exporta imágenes ni puntos.

## Fuentes, métodos y permisos

| Fuente consultada                                                                                                                                                                                                                                               | Aporte y límites de uso                                                                                                                                                                                                                                                                                                     |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Google Hand Landmarker](https://developers.google.com/edge/mediapipe/solutions/vision/hand_landmarker?tab=Web), [Zhang et al.](https://arxiv.org/abs/2006.10214), [repositorio de ejemplos de Google](https://github.com/google-ai-edge/mediapipe-samples-web) | Detector y seguimiento en dispositivo. El modelo local identifica manos y puntos. Su procedencia y Apache-2.0 constan en `hand-landmarker.json` y en el archivo de licencia distribuido.                                                                                                                                    |
| [Manual de Fuentes](https://www.udocz.com/apuntes/593809/manual-lsv) y [manual FEVENSOR 1999](https://ascpaginaweb2018.wixsite.com/asc2021/manualfevensor1999)                                                                                                  | Referencias de estudio y revisión. El aviso educativo de Fuentes y el aviso de autoría de FEVENSOR no acreditan permiso para extraer datos o redistribuir ilustraciones.                                                                                                                                                    |
| [Oviedo, estructura de las señas LSV](https://www.cultura-sorda.org/estudio-estructura-senas-lsv/)                                                                                                                                                              | Corpus y transcripción lingüística para discutir configuración, ubicación y movimiento con revisores. No se adoptan umbrales de la publicación.                                                                                                                                                                             |
| [Índice Wikinclusion](https://wikinclusion.org/index.php/VIDEOS_LENGUA_DE_SE%C3%91AS_VENEZOLANA) y [abecedario audiovisual del MPPE](https://www.youtube.com/watch?v=8dc-Dl2JKiQ)                                                                               | Material para localizar demostraciones y contactar titulares. Se pudo consultar el índice y la ficha del video institucional. La reproducción no quedó verificada en esta revisión. Confirmar permiso específico del titular y consentimiento de los participantes antes de extraer o entrenar.                             |
| [Flores Mujica, UNEXPO 2021](https://poz.unexpo.org/postgrado/repo/Tesis%20Maestr%C3%ADa/2021/MEL-Maria%20Flores-2021.pdf#page=6)                                                                                                                               | La tesis separa CNN para imágenes estáticas de CNN/LSTM para video. Describe división aleatoria de imágenes para validación y dependencia del ambiente controlado. No se verificó una partición independiente por señante ni un corpus reutilizable autorizado. Sus resultados no se aplican al navegador de VocesSilentes. |
| [LSA64, Quiroga et al.](https://facundoq.github.io/datasets/lsa64/)                                                                                                                                                                                             | LSA argentina. 3.200 videos, 64 clases y cinco repeticiones en un diseño con diez sujetos por etapa, con reemplazo de uno entre etapas. Guantes y fondos controlados limitan la transferencia. CC BY-NC-SA 4.0 según sus autores. Útil para diseñar sesiones por participante.                                              |
| [ASL Citizen, Desai et al.](https://arxiv.org/abs/2304.05934), [ficha y licencia](https://www.microsoft.com/en-us/research/project/asl-citizen/dataset-license/)                                                                                                | ASL. Aproximadamente 84.000 videos de 2.700 señas, con variabilidad cotidiana y consentimiento. La licencia limita al uso de investigación no comercial y restringe la redistribución. Orienta consentimiento, etiquetado y evaluación por persona.                                                                         |
| [LSA-T, Dal Bianco et al.](https://midusi.github.io/lsa-t/) y [código de procesamiento](https://github.com/midusi/LSA-T)                                                                                                                                        | LSA argentina continua. Publicación actual de 8.459 clips, subtítulos en español y puntos por persona con señante inferido. Sirve como referencia para anotación temporal. La licencia MIT del repositorio no acredita por sí sola derechos sobre clips y materiales derivados del canal original.                          |

Los corpus externos se consultaron para metodología. No se descargaron datasets ni se usaron
etiquetas de ASL o LSA como etiquetas de LSV.

## Protocolo piloto y comparación

1. Reclutar 15–20 participantes adultos voluntarios como punto de partida y acordar con personas
   competentes en LSV cuáles variantes, orientaciones y lateralidades son pertinentes. Planificar
   20–30 repeticiones por vocal y participante, distribuidas entre condiciones y sesiones sin
   fatiga. Incluir manos de tamaños distintos, fondo, iluminación, distancia y dispositivos
   variados. Cada participante pertenece a una sola partición, incluso si usa dos manos.
2. Explicar finalidad, datos conservados, acceso, fecha de eliminación y retirada. Obtener
   consentimiento previo específico para extraer puntos y entrenar. El consentimiento para
   conservar video o redistribuir requiere autorización separada. Capturar solo puntos y
   metadatos por defecto. La verificación lingüística se puede realizar en vivo. Mantener el
   vínculo de retiro y los consentimientos en un registro privado de acceso restringido.
3. Registrar código seudónimo, ID de ejecución, vocal indicada y etiqueta revisada, mano
   anatómica y observada, espejo del archivo, dispositivo y condiciones, timestamps, 21 puntos
   por observación, motivo de calidad y referencias de consentimiento, permiso, revisión y
   variante. Conservar ejemplos revisados `NONE`, transiciones y poses cercanas, además de
   vocales. Una mano ausente es un caso de detección, no una muestra etiquetada como `NONE`.
4. Usar el contrato y la CLI de [entrenamiento existente](lsv-alphabet-training.md), con
   `--labels A,E,I,O,U,NONE`. Asignar train/validación/test por persona antes de procesar. Con 15
   personas, una asignación inicial puede ser 8/3/4, siempre con cobertura de ambas manos y
   variantes en cada grupo. Nunca repartir fotogramas, recortes o reflejos de una ejecución entre
   grupos. Test queda reservado hasta cerrar el diseño.
5. Comparar base y variante con los mismos archivos autorizados, SHA de modelo, versión del
   detector, condiciones, anotación y división. Para latencia incluir activación, seguimiento,
   captura y resultado por separado. En hardware limitado medir p50/p95 de detección, cuadros
   procesados/s y tiempo al resultado, tanto en frío como en caliente. Alternar orden de las
   versiones cuando la cámara sea en vivo.
6. Reportar cobertura de cuadros con mano y su denominador anotado, pérdidas por intento,
   confusión de lateralidad contra la anotación anatómica, matriz con `NONE` y `UNSURE`,
   precisión, recall y F1 por vocal y mano, falsos aciertos sobre negativas, falsos rechazos
   incluyendo abstenciones y tiempos entre inicio real de la pose y resultado. Reportar tasa de
   intentos descartados antes de inferir. Desglosar personas y condiciones con denominadores.
   No ocultar pérdidas al calcular métricas solo sobre capturas válidas.

### Evidencia de software

- Línea base frontend focalizada en nueve archivos: 47/48. El caso de detener durante una cuenta
  atrás no iniciaba captura porque su fixture carecía de un modelo. Con modelo se prueba el estado
  que habilita la cuenta atrás y su cancelación.
- En la misma secuencia simulada, perder un cuadro interior con la misma mano daba rechazo en modo
  estricto y ahora conserva 17 cuadros reales de análisis en modo de práctica, tanto Left como
  Right. Los escenarios simulados de varias ausencias, manos múltiples, sustitución y detección
  aislada se rechazan.
- El caso de una candidata con captura parcial verifica los recuentos locales de A, E, I, O y U.
  Las pruebas de sesión incluyen desconexión durante la carga, cancelación previa al permiso,
  liberación del motor tardío y máximo nominal de 10 inferencias/s con reloj simulado.
- Los casos de cámara con navegador usan dispositivo sintético, detector real y cuenta de prueba
  en entorno local efímero. Brave completó seis vistas de 390, 834 y 1440 píxeles en tema claro y
  oscuro. Pasaron la navegación a la cámara desde la lección, el cambio de vocal, la liberación
  de la cámara al avanzar u ocultar la página, la recuperación tras denegar permiso o desconectar,
  el rechazo de una captura vacía y la lectura del tiempo de MediaPipe en el laboratorio.
- Resultado focalizado final: 102 pruebas frontend en 22 archivos y 60 pruebas LSV de Node. Lint
  focalizado reportó cero errores y ocho avisos de longitud. Formato y `git diff --check` pasaron.
  Node 22.14.0 estaba instalado. Para ejecutar pnpm se desactivó `engine-strict` en la invocación
  local porque el repositorio declara Node 22.23.4 o superior dentro de la serie 22.

La línea base de precisión, confusión anatómica y rendimiento en equipos de estudiantes requiere
el piloto con cámara física. Las pruebas de distancia y margen con vocales similares en software
verifican la abstención del clasificador con fixtures, sin demostrar la separación entre poses LSV.

### Archivos modificados

- Motor de captura: `shared/lsv/hand-sequence.js` y, en `Frontend/src/features/student/recognition/`,
  `camera-session.js`, `use-hand-camera.js`, `use-hand-guidance.js`, `use-auto-capture.js`,
  `use-model-attempt.js`, `use-sequence-capture.js`, `use-local-model.js` y `recognition-support.js`.
- Presentación y recuentos: `CameraExercise.jsx`, `CameraView.jsx`, `StudentAttempt.jsx`,
  `WorkspaceAttempt.jsx`, `camera-stage.js`, `practice-feedback.js` y
  `Frontend/src/features/student/curriculum/use-vowel-progress.js`.
- Laboratorio local: `CameraDiagnostics.jsx`, `LiveTrainingPanel.jsx` y `LabAttemptResult.jsx`.
- Verificación: `Backend/scripts/camera-review.js`, `Backend/scripts/lsv/review-camera-journey.js`,
  `Backend/scripts/lsv/review-camera-views.js`, `Backend/tests/lsv-practice-stability.test.js` y,
  en `Frontend/src/test/`, `camera-session.test.js`, `camera-stage.test.jsx`,
  `learning-camera-feedback.test.jsx`, `selected-hand-attempt.test.jsx` y
  `vowel-camera-evidence.test.jsx`.
- Documentación: `docs/LESSON_DESIGN_STANDARD.md`, esta auditoría y la excepción para incluirla
  en `.gitignore`.
