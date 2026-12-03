# Entrenamiento progresivo del abecedario LSV

Esta entrega conserva MediaPipe HandLandmarker y `LSV_DTW_1NN`, con 16 observaciones de 66 rasgos.
Es preparación de un experimento con datos reales, **no un reconocimiento validado de las 27 letras**.
Consultar [auditoría por letra](lsv-alphabet-audit.md), [fuentes](lsv-alphabet-sources.json) y
[resultados de verificación](lsv-alphabet-verification.md).

## Estado y alcance

La [auditoría de almacenamiento y uso de la recopilación propia](#recuperar-y-usar-la-recopilación-propia)
describe la integración vigente y distingue qué archivos históricos se pudieron localizar.
El [inventario de fuentes para las vocales](lsv-vowel-source-inventory.md) documenta el piloto
de A, E, I, O, U y NONE, los permisos por verificar y el plan de captura.

La usuaria confirmó consentimiento y finalidad educativa el 18 de noviembre de 2026. La
[declaración recibida](lsv-owner-consent-2026-11-18.json) se conserva separada: no se inventaron
identidades, aprobaciones lingüísticas ni particiones. Los archivos originales siguen intactos.
Las nueve muestras provisionales inventariadas carecían de esa documentación por ejecución. Ninguna
es elegible para el entrenador revisado. No se generó un modelo ampliado ni métricas reales.

La nueva verificación local encontró únicamente exportaciones de pruebas del software. La
auditoría de los datos reales accesibles dio **0 muestras elegibles en las 28 clases**, tanto para
izquierda como para derecha. Para actualizarla, recuperar los lotes originales del equipo o
navegador de captura y pasar sus rutas a `lsv:readiness`. Si no se conservó un lote, seguir el plan
de captura de ambas lateralidades y los tres grupos de participantes descrito abajo.

El modelo público `vowels-demo-v1` conserva exactamente sus bytes, etiquetas y límites. Sigue
siendo una demostración sin evaluación independiente ni revisión experta. No se activa ningún
modelo nuevo para calificar. Autenticación, administración, currículo y progreso no se modifican.

## Recuperar y usar la recopilación propia

La [matriz del 1 de diciembre](lsv-alphabet-audit.md#cobertura-verificada-el-1-de-diciembre-de-2026)
registra las 27 letras del módulo y el estado de sus datos recuperables. El selector de práctica,
el recopilador y el entrenador comparten `LSV_LETTERS`. Los grupos de lección conservan el orden
editorial. Una ficha pendiente de publicación conserva su aviso incluso con un modelo activo.

### Almacenamiento comprobado el 1 de diciembre de 2026

| Lugar | Resultado de la inspección |
| --- | --- |
| Laboratorio `/student/practice/model-lab` | El laboratorio original conservaba el lote en memoria. La versión actual permite activar una copia del lote en IndexedDB por cuenta y flujo. El importador sigue leyendo archivos MP4/WebM elegidos localmente. |
| Descargas | El exportador anterior producía `lsv-samples-<marca-de-tiempo>.json`. El actual produce `lsv-dataset-<UUID>.json`. Se revisaron las ubicaciones configuradas en Windows y los destinos de descarga de Chrome, Edge y Brave accesibles. Las búsquedas por nombres y firmas JSON en Descargas, Escritorio, Documentos, OneDrive y las carpetas locales no recuperaron lotes originales. |
| Navegador | Las versiones anteriores al guardado opcional no dejan un lote recuperable en almacenamiento del navegador. El proveedor mantiene el modelo activo en memoria por usuario. Los contadores de las lecciones no contienen secuencias. |
| Vite en desarrollo | `GET /__local-lsv/samples` lee `.local/lsv-experimental/experimental-samples.json`. `GET /__local-lsv/model` lee `.local/lsv-experimental/lsv-experimental-model.json`. Son lecturas de archivos fijos por loopback. Ambos archivos estaban ausentes. |
| Archivos ignorados | `.local/` y `datos-entrenamiento/` están en `.gitignore`. No estaban `datos-entrenamiento/manifest.json` ni los inventarios `candidate-observations.json`, `prepared-samples.json` y `training-ready.json` de `datos-entrenamiento/preparado/`. Se revisó el checkout incluso para archivos ignorados. |
| Backend y PostgreSQL | `Backend/src/app.js` registra salud, autenticación, cuenta, aprendizaje, reportes y administración. No hay ruta de captura o entrenamiento LSV ni entidad Prisma de muestras. El almacenamiento S3 configurado sirve fotos de cuenta y evidencias de reportes. Se revisaron nombres de variables y consumidores en código, sin mostrar valores ni conectar a producción. |

El [inventario histórico](lsv-alphabet-audit.md) contó A×2, E×2, I×2, O×1, U×1 y NONE×1,
todas con mano derecha. Registró otros rótulos de video sin ejecuciones de entrenamiento para las
22 consonantes, incluida Ñ. Esta vez solo se comprobó la presencia de los nueve prototipos
normalizados de `Frontend/public/models/lsv-vowels-demo-v1.json`. El modelo contiene características
derivadas y carece de capturas originales, participantes y particiones. El estudiante puede
activarlo explícitamente para practicar las vocales con la mano derecha. Sus hipótesis no se usan
para calificar ni convierten el artefacto en un dataset. El material histórico y sus créditos se conservan.

### Primera captura y respaldo del piloto

1. Entra al laboratorio y elige **Piloto revisado de vocales y NONE** en **Flujo de entrenamiento**.
2. Pulsa **Guardar lote en este navegador** si quieres recuperar el lote al volver. La copia pertenece
   al mismo dominio, perfil de navegador, cuenta y flujo. IndexedDB guarda el lote activo con sus
   puntos y metadatos. No guarda videos, credenciales ni documentos de autorización. Quien tenga
   acceso al perfil del navegador podría acceder a sus datos, así que limita esta opción a un perfil
   bajo tu control.
3. Elige una vocal, la mano real, un código seudónimo estable y el grupo de la persona. Marca el
   consentimiento solo cuando esté documentado. Activa la cámara, forma la seña y pulsa
   **Capturar muestra**. Inspecciona los 21 puntos por fotograma, la duración y la mano observada.
4. Pulsa **Guardar muestra en el lote**. Sigue pendiente de revisión hasta que una persona competente
   revise la ejecución original y registres las referencias. Para `NONE`, documenta una postura real
   con mano visible que sea negativa frente a las cinco vocales.
5. Espera a ver **Lote guardado en este navegador** antes de recargar o cerrar. Vuelve a elegir el
   mismo flujo para abrirlo. Si otra pestaña modificó la copia, exporta el lote en memoria antes de
   recargar para recuperar la versión guardada.
6. Descarga **Exportar muestras (.json)** y comprueba el archivo antes de vaciar el lote. Cambiar de
   navegador, borrar datos del sitio o perder el perfil elimina el acceso a IndexedDB. Reabre la copia
   con **Importar muestras locales (.json)** en el mismo flujo. El importador admite v1 y v2 y rechaza
   duplicados. Divide la recopilación en lotes de hasta 100 muestras. Para entrenar con todos juntos,
   pasa las rutas de varios lotes al mismo comando de auditoría y entrenamiento.

### Exportación e incorporación

1. Si el laboratorio original sigue abierto, busca «Muestras en memoria» y pulsa **Exportar muestras
   (.json)** antes de recargar o cerrar. Si se exportó anteriormente, busca `lsv-samples-*.json` en
   las descargas del navegador y equipo original o en la carpeta elegida al guardar. La marca del
   nombre es `Date.now()` en milisegundos. `.local/lsv-experimental/experimental-samples.json` es una
   ubicación usada por el piloto, no la carpeta automática de descargas.
2. Los archivos anteriores usan `{ "version": 1, "samples": [...] }`. Los nuevos usan el [dataset
   v2](#exportar-y-validar-el-dataset-json). Los dos formatos se pueden importar en «Practicar con
   muestras propias». Si un lote está pendiente, confirma cada etiqueta observando su ejecución.
   Los registros con permiso pendiente o identidad desconocida se conservan como colección y
   quedan fuera del entrenamiento.
3. `lsv-hand-sequence-*.json` es la exportación alternativa de canales de ambas manos. Su tipo
   `UNREVIEWED_HAND_SEQUENCE` guarda etiqueta solicitada y puntos sincronizados, pero carece de una
   etiqueta confirmada. Sirve para revisar la captura. Para el entrenador unimanual, conserva el
   original y añade una ejecución de una mano al lote usando el recopilador y su confirmación.
4. En el laboratorio usa **Importar muestras locales (.json)**, **Entrenar con mis muestras** y
   **Usar este modelo para practicar**. Exporta el lote antes de salir. La activación dura la sesión
   de la aplicación. El modelo descargado puede reimportarse en otra sesión mediante **Cargar un
   modelo entrenado**. Se requiere un contexto seguro para el modelo de práctica. También puedes
   ejecutar desde la raíz:

   ```powershell
   pnpm lsv:train:collected .local/lote.json --output .local/lsv-collected
   ```

   Se guardan `lsv-collected-model.json` y `collected-evaluation.json`. Conserva ambos en un
   directorio privado. Un nuevo lote solo cambia el modelo después de entrenarlo y activarlo.

### Exportar y validar el dataset JSON

En `/student/practice/model-lab`, registra las ejecuciones con **Capturar muestra** y **Guardar
muestra en memoria**, o importa un lote que ya exista. **Consultar muestras por letra** filtra la
lista sin cambiar el lote. **Exportar muestras (.json)** guarda el lote completo con un nombre
`lsv-dataset-<UUID>.json`. Comprueba que el archivo esté en Descargas antes de cerrar la pestaña. La
descarga es la copia persistente. Al regresar, **Importar muestras locales (.json)** restaura el
lote. La exportación no registra video ni copia capturas al servidor o al almacenamiento automático
del navegador.

| Campo | Contenido |
| --- | --- |
| `version`, `type`, `datasetId`, `language`, `exportedAt` | Versión `2`, tipo `VOCESSILENTES_LSV_DATASET`, UUID de la exportación, `LSV` y fecha ISO en UTC. Cada exportación tiene su propio identificador. |
| `technical` | Formato compatible con los puntos de imagen de MediaPipe Hand Landmarker, coordenadas sin reflejo, tiempo en milisegundos y 21 puntos por fotograma de una mano. |
| `lettersAvailable`, `sampleCount`, `frameCount` | Letras presentes y totales derivados de las secuencias aceptadas. `NONE` es una categoría de fondo y figura en `coverage`. |
| `samples` | Registros v1 agrupados por etiqueta. Conservan ID, sesión, código seudónimo, mano observada, tipo de captura, consentimiento, procedencia, autorización cuando existe y grupo de entrenamiento, calibración o prueba. Un permiso o participante pendiente conserva su valor original. `LEGACY_UNSPECIFIED` indica un origen anterior sin documentar. |
| `samples[].frames` | Secuencia original con tiempos estrictamente crecientes dentro de la captura, resolución y 21 puntos finitos `[x, y, z]`. Conserva la lateralidad original y sus puntuaciones cuando fueron registradas. |
| `coverage` | Una fila por cada una de las 27 letras y `NONE`. Incluye muestras, fotogramas válidos, manos, aptitud individual por grupo y número de ocurrencias de cada problema. Una letra ausente tiene cero muestras y fotogramas. |

El [JSON Schema v2](lsv-dataset-v2.schema.json) describe la estructura. El validador compartido
comprueba además orden temporal, continuidad de mano, límites de intervalo, recuentos y duplicados.
Si la estructura de una muestra está dañada, el archivo se rechaza por completo e indica la muestra
y, cuando corresponde, el fotograma. El lote que ya estaba abierto queda intacto. Una muestra que
pasa la estructura pero carece de confirmación, consentimiento o permiso se informa como pendiente
para entrenamiento. La aptitud por muestra no sustituye la comprobación de negativos `NONE` y
particiones independientes.

Valida y consulta la cobertura desde la raíz del proyecto con `pnpm lsv:coverage` y rutas a los
archivos. El comando conserva el campo `alphabet` e incluye los detalles del dataset en
`datasetCoverage`. El entrenador admite el mismo archivo directamente:

```powershell
pnpm lsv:coverage .local/lote-1.json .local/lote-2.json
pnpm lsv:train:collected .local/lote-1.json .local/lote-2.json --output .local/lsv-collected
```

Cada exportación admite hasta 100 ejecuciones y 16 MiB. Para colecciones mayores, conserva varios
archivos. La CLI combina hasta 3000 muestras y valida las separaciones y los duplicados según el
flujo de entrenamiento. Para restituir un lote histórico, busca `lsv-samples-*.json` o
`lsv-dataset-*.json` en el equipo y navegador originales. Si permanecen en una pestaña abierta,
expórtalos desde allí. La última auditoría de este checkout no encontró capturas recuperables y el
exportador no genera archivos sin muestras.

### Clasificación y medición

El worker y la CLI comparten `trainCollectedModel`. Aplican los contratos de cámara y video, la
continuidad geométrica y la confirmación de etiqueta. La confirmación puede hacerla el equipo que
observó la ejecución. El flujo de práctica admite la declaración de permiso guardada por el propio
laboratorio junto con su referencia y el consentimiento. El flujo de revisión y evaluación
existente conserva sus requisitos. La transformación `screen-pose-wrist-v1` se comparte con la
inferencia de MediaPipe en el navegador.

La comparación DTW utiliza prototipos del grupo de entrenamiento, separados por mano. Cada mano
requiere al menos una letra y `NONE` que cubra el alcance. Pueden activarse subconjuntos y la otra
mano sigue disponible cuando tiene datos suficientes. J, Ñ y Z conservan su trayectoria y una
postura geométricamente congelada queda fuera del entrenamiento y no se propone como candidata
de esas letras durante el reconocimiento. La interfaz usa la letra solicitada para comparar el
resultado después de clasificar. La cámara detecta en vivo y la clasificación compara la captura
completa. Cada intento mostrado como coincidencia exige continuidad de mano, una candidata del
modelo dentro del radio y margen admitidos y una captura sin avisos de calidad.

La CLI combina hasta 3000 ejecuciones. La selección usa un máximo de tres prototipos reales por
letra y mano desde entrenamiento. Así se puede calibrar y evaluar un lote mayor sin superar 168
prototipos durante la práctica. Cada exportación del laboratorio conserva su límite de 100
ejecuciones. Exporta varios lotes e indícalos juntos en la CLI para entrenar un conjunto mayor.

En **Cobertura de las 27 letras**, el laboratorio muestra el lote en memoria y distingue estados
sin muestras, con muestras pendientes de entrenamiento, modelo disponible y reconocimiento
habilitado por mano. El [informe](lsv-alphabet-audit.md#cobertura-verificada-el-1-de-diciembre-de-2026)
se puede regenerar con `pnpm lsv:coverage <lote.json> --markdown`. El informe descargado del
entrenamiento propio incluye `alphabet` y la matriz de confusión completa en `evaluation` si hubo
prueba. La interfaz separa el error del detector de una abstención del clasificador.

La práctica libre y las actividades de letras registran recuentos locales por usuario para las
coincidencias, candidatas distintas e intentos inciertos analizados. La cámara no persiste video,
puntos ni distancias. Las evaluaciones académicas y la finalización de lección conservan los
contratos del backend y los checkpoints anteriores.

La calibración por mano y etiqueta usa el percentil 95 de distancias de un grupo separado por
persona cuando existe cobertura. En los demás casos el informe identifica el radio heurístico.
Se conserva el margen de abstención entre clases. Las distancias no son probabilidades. Si existe
un grupo de prueba con otras personas, el informe incluye matriz con `NONE` y `UNSURE`, precisión,
recall, F1, falsos positivos y negativos, separación por mano, tiempos y continuidad de los cuadros
conservados. Una exportación v1 contiene los cuadros aceptados y no permite recuperar un porcentaje
de pérdidas antes de registrar la ejecución. Sin test independiente, la evaluación queda vacía.

Se verificó con fixtures de software el flujo de importar, entrenar, activar y pasar a la práctica
en Chromium con MediaPipe real y cámara sintética. Los fixtures comprueban el software, incluidos
los 27 rótulos y Ñ, el aislamiento de participantes y la cobertura parcial. La evaluación
lingüística, las métricas por vocal y la estabilidad con cámara física requieren lotes recuperados
o nuevas ejecuciones consentidas. Para medir toda la matriz hacen falta datos de `NONE`, ambas
manos y personas distintas en entrenamiento, calibración y prueba.

## Pipeline conservado y cambios

| Responsabilidad                  | Implementación                                                      |
| -------------------------------- | ------------------------------------------------------------------- |
| Etiquetas y letras temporales    | `shared/lsv/labels.js`: 27 letras, NONE y J/Ñ/Z                     |
| Contrato de captura              | `recording.js`, `recording-frames.js`, `review-evidence.js`         |
| Elegibilidad y calidad           | `training-eligibility.js`, `sequence-quality.js`, `sample-audit.js` |
| Independencia                    | `sample-conflicts.js`, `training-data.js`                           |
| Selección y calibración DTW      | `train.js`, `train-prototypes.js`                                   |
| Evaluación                       | `model-evaluation.js`, `metrics.js`, `readiness.js`                 |
| Auditoría y reproducibilidad CLI | `Backend/scripts/lsv-readiness.js`, `lsv/training-fingerprint.js`   |

- Se conserva `screen-pose-wrist-v1`: corrección de aspecto, centro en muñeca, escala de palma,
  orientación y trayectoria. No se reflejan ni rotan datos ni se fabrican fotogramas.
- Se añaden comprobaciones de palma por frame, escala relativa y saltos de muñeca. Son guardas
  técnicas conservadoras, no umbrales lingüísticos validados. Una secuencia completamente
  congelada no sirve para J, Ñ o Z; que tenga movimiento tampoco demuestra que sea correcto.
- La huella normalizada detecta copias trasladadas/escaladas o con tiempos cambiados. También se
  rechazan reflejos, IDs, ejecuciones y ventanas repetidas o solapadas. En el flujo revisado, un
  mismo archivo de video o sesión de cámara pertenece a una sola partición, incluso si los recortes
  son disjuntos. Los códigos de participantes deben corresponder a personas distintas.
- Se mantiene DTW/1NN. La selección de hasta tres ejecuciones por clase/mano es determinista y
  busca diversidad exclusivamente en train. El percentil 95 de validation usa nearest rank y
  radios por etiqueta/mano; el modelo anterior conserva sus radios globales.
- Test no selecciona prototipos ni ajusta radios. El entrenador vuelve a validar los registros
  recibidos para impedir que otro llamador eluda consentimiento, geometría o particiones.
- El flujo provisional también rechaza entrenamiento con participante/consentimiento desconocidos
  o videos sin permiso documentado. Su confirmación manual sigue separada de una aprobación LSV.
- No se añadió otra arquitectura ni dependencias. Estas decisiones tienen pruebas de software,
  **no una mejora de precisión demostrada** con personas reales.

## Contrato documental

Cada registro dentro de `samples` mantiene `version: 1`, ID seudónimo, partición, consentimiento,
revisión y frames originales. Las exportaciones antiguas se pueden inspeccionar; una bandera
`APPROVED_LSV` sin evidencia ya no basta para entrenar.

Cada muestra del flujo revisado incorpora `reviewEvidence`:

| Campo                 | Contenido                                                                        |
| --------------------- | -------------------------------------------------------------------------------- |
| `language`            | Literal `LSV`; no se aceptan etiquetas ASL como sustituto                        |
| `consentReference`    | Código de la declaración de consentimiento correspondiente a la persona y al uso |
| `permissionReference` | Código del permiso para extracción/exportación/entrenamiento educativo           |
| `reviewReference`     | Código del registro de revisión de la ejecución original y su etiqueta           |
| `variantReference`    | Código de la fuente y variante LSV comprobadas por quien revisa                  |
| `reviewedAt`          | Fecha de la revisión declarada                                                   |
| `motionReviewed`      | Debe ser true para J, Ñ y Z tras revisar el movimiento completo                  |
| `negativeFor`         | En NONE, letras frente a las que la ejecución fue revisada como negativa         |
| `negativeDescription` | En NONE, descripción de la postura o transición observada                        |

Los códigos admiten 1–64 caracteres ASCII alfanuméricos, guion y guion bajo. No incluir nombres,
contactos ni rutas privadas. Guardar la evidencia original por separado y controlar su acceso y
retención. La aplicación registra declaraciones; no autentica la competencia del revisor.

Una B puede ser negativa para un piloto de vocales, pero no para un modelo que incluya B.
No cambiar automáticamente su etiqueta: revisar el original, el alcance y la autorización.
Para el abecedario completo, NONE necesita revisión frente a las 27 letras. Usar manos visibles
en posturas ajenas al abecedario y transiciones revisadas. Ausencia de mano y fallos de detección
se rechazan en captura; no se rellenan con puntos ficticios para crear NONE.

## Capturar los datos que faltan

1. Acordar con personas competentes en LSV las variantes, protocolo temporal y criterios.
   Revisar las fuentes venezolanas inventariadas; las fichas y rótulos no validan una ejecución.
2. Mantener un registro privado con código estable por persona, consentimiento y referencias de
   permisos. Confirmar correspondencia entre sesiones/videos sin inferir identidades de rostros.
3. Asignar cada persona, grabación y sesión de cámara a **una sola** partición antes de capturar.
   Reiniciar la sesión de cámara al cambiar de grupo. Mantener esas asignaciones al exportar varios
   lotes. Incluir variedad de cámaras, fondos e iluminación dentro de cada partición.
4. Abrir `/student/practice/model-lab` con una sesión USER y elegir el flujo revisado.
   Seleccionar una letra o NONE. Activar cámara solo por una acción explícita y capturar una ejecución
   completa. La captura en vivo dura tres segundos; para otra duración, importar un intervalo real
   de 1,5–6 segundos. No alargarlo copiando fotogramas.
   Para registrar izquierda/derecha, seleccionar «Mano que se solicita capturar»: el detector mantiene
   sus coordenadas originales y el guardado exige que la mano observada coincida. La muestra sigue
   pendiente de revisión; consultar [la auditoría de lateralidad y ayuda educativa](lsv-left-hand-feedback.md).
5. Para video local autorizado, registrar origen, permiso, ejecución e intervalo completo. Las
   27 letras y NONE están disponibles. Los rótulos catalogados son aproximaciones, no límites de señas.
6. Inspeccionar la ejecución original, no solo puntos. Registrar revisor, referencias, variante,
   movimiento completo cuando corresponda y alcance de NONE. Solo entonces confirmar revisión.
7. Exportar lotes de hasta 100 muestras. La CLI combina hasta 3000, en archivos de hasta 16 MB.
   Conservar códigos de persona y ejecución entre lotes; no duplicar la misma toma con otros IDs.
8. Auditar antes de entrenar. Corregir capturas rechazadas volviendo a registrar una ejecución real;
   no corregir etiquetas, permisos, consentimientos o lateralidades por inferencia del programa.

Los mínimos propuestos son 6/2/2 personas distintas en train/validation/test, tres o más ejecuciones
por persona/clase, ambas manos **en cada partición**, y al menos 20 ejecuciones test por clase.
Un plan técnico posible: 6 × 3 train, 2 × 3 validation y 2 × 10 test por clase: 44 × 28 = 1232
ejecuciones reales, con participantes de ambas lateralidades en cada grupo. Una persona no cuenta
dos veces por usar otra mano. Son mínimos para evaluar, no una garantía de fiabilidad ni una
aprobación lingüística. Las personas revisoras pueden exigir más diversidad y repeticiones.

Las 27 fichas existentes conservan su crédito y aviso de revisión pendiente. Las muestras de
entrenamiento deben proceder de ejecuciones consentidas y revisadas con el protocolo anterior.

## Comandos reproducibles (PowerShell, raíz del checkout)

```powershell
pnpm install --frozen-lockfile
pnpm lsv:readiness
pnpm lsv:readiness .local/lote-1.json .local/lote-2.json --json --output .local/auditoria.json
pnpm lsv:readiness .local/vocales-revisadas.json --labels 'A,E,I,O,U,NONE' --json
pnpm lsv:train .local/lote-1.json .local/lote-2.json --output .local/alfabeto-experimental
pnpm lsv:train .local/vocales-revisadas.json --labels 'A,E,I,O,U,NONE' --output .local/vocales-revisadas
```

Sin archivos, la auditoría informa ausencia de datos. Pasar las rutas de los lotes reales de forma
explícita. `classes[].byHand` informa ejecuciones revisadas, participantes y fotogramas por mano
y partición. El flujo revisado del laboratorio muestra los mismos conteos y faltantes. Los lotes
JSON v1 permanecen legibles y deben cumplir los mismos requisitos documentales.

Sin `--labels`, el entrenador exige las 27 letras y NONE en los tres grupos. Fijar el alcance de un
piloto antes de evaluar y elegir lotes revisados que documenten el alcance de NONE. Una combinación
de letra y mano entrenada debe contar con ejemplos revisados y un NONE compatible de esa mano en
entrenamiento, calibración y prueba. Un piloto puede producir un artefacto local de investigación
con menos repeticiones que los mínimos del protocolo. `dataReadiness` y `publication` dejan
constancia de esa insuficiencia.

Usar un directorio privado nuevo en `--output` para cada ejecución. Tras validar muestras y modelo,
se escriben `evaluation.json` y `lsv-model.json`. El comando rechaza una salida existente y una
salida bajo `Frontend/public`. `lsv:readiness --output` también exige un archivo nuevo. Ningún paso
publica o activa un modelo. Cualquier prueba manual posterior usa el importador existente del
laboratorio y mantiene el carácter experimental sin calificar señas.

## Métricas y comparación de arquitecturas

La evaluación exporta accuracy, precision/recall/F1 por clase, macro precision/recall/F1, matriz densa,
abstenciones UNSURE, falsos positivos sobre NONE y desglose por mano. UNSURE cuenta como error;
un NONE correctamente reconocido se distingue de una abstención incierta. Divisiones sin denominador
son null; macro usa todas las clases seleccionadas y cero para valores indefinidos, política explícita
en el informe. Se conservan las predicciones por ejecución y códigos seudónimos en el reporte privado.

`byCaptureType` resume por separado las letras estáticas, las dinámicas (J, Ñ, Z) y NONE. Con cero
ejecuciones, su exactitud queda en `null`. Cada observación registra cantidad de fotogramas y
duración a partir de las marcas originales. Estas mediciones describen el conjunto de prueba
reservado. Una clase con pocas ejecuciones conserva esa limitación en los conteos y `dataReadiness`.

`reproducibility` conserva versión de pipeline/Node, hashes de archivos/modelo y SHA-256 del conjunto
test **con frames crudos validados**, etiquetas y personas. Comparar DTW con una alternativa requiere
mismo alcance, misma partición por persona y misma huella test; mismos criterios para NONE/UNSURE
y selección de hiperparámetros solo en train/validation. Registrar variantes y soporte por mano.
La matemática común está en `classificationMetrics`. No reutilizar test para elegir arquitectura
repetidamente: reservar otra cohorte si se utiliza para tomar decisiones.

No existe ahora un test LSV independiente aprobado. Por ello no se reemplazó DTW ni se publicaron
comparaciones numéricas de arquitecturas. Las métricas de fixtures son exclusivamente pruebas de
software y no forman parte de los entregables de entrenamiento real.

## Posturas estáticas y secuencias

En el flujo revisado de `/student/practice/model-lab`, importa los lotes JSON v2 con
participantes, sesiones y grabaciones separados entre entrenamiento, calibración y prueba.
Usa **Entrenar modelo experimental** para el método temporal o **Entrenar solo posturas
estáticas** para las clases estáticas disponibles en el lote y su negativo real revisado
`NONE`. Pulsa **Usar este modelo para practicar** y luego **Analizar mi seña** en Práctica.
La tabla del laboratorio muestra el tipo de captura y los resultados por letra y mano.

En la línea de comandos se puede fijar el mismo experimento antes de observar la prueba:

```sh
pnpm lsv:train lote-revisado.json --method static --labels B,C,NONE --output .local/posturas-bc-01
pnpm lsv:train lote-revisado.json --method dtw --labels J,Ñ,Z,NONE --output .local/movimientos-01
python Backend/scripts/audit-static-npy.py directorio-privado-con-subcarpetas-por-letra
```

El primer método, `LSV_STATIC_1NN` / `screen-pose-fingertips-v1`, conserva un vector por
prototipo. Usa la observación central, 63 coordenadas relativas a la muñeca y escala de la
palma, más cuatro distancias entre la punta del pulgar y las otras puntas. El vecino más
cercano permite inspeccionar qué ejemplo del lote determinó la propuesta y entrenar con
pocas ejecuciones sin ajustar una red neuronal. Se eligen hasta tres prototipos por clase y
mano exclusivamente en entrenamiento y se calibra un radio por clase y mano con validación.
Durante la inferencia deben coincidir los votos de tres observaciones al 25 %, 50 % y 75 %
de la secuencia remuestreada. Una mano sin cobertura, un empate, una postura fuera de radio
o votos discordantes producen abstención. La evaluación usa el mismo procedimiento sobre
ejecuciones enteras. El método DTW compara trayectorias y sigue disponible para las 27 letras.
Los dos métodos producen modelos privados separados y conservan los tiempos en el lote original.

### Fuentes y cobertura comprobadas el 2 de diciembre de 2026

| Fuente | Datos verificables y uso en este proyecto |
| --- | --- |
| UNIMET, Han y Montilla | El README invita expresamente a entrenar con los datos compartidos. En la primera página de cada carpeta de A–Z había 50 nombres NPY, al menos 1.300 en total. Inspeccionamos los primeros dos por carpeta: 52 matrices finitas 21×3, con palma medible y sin duplicados numéricos exactos en ese subconjunto. Las 24 letras estáticas disponen así de candidatos para investigación. J y Z son instantáneas. No aparecieron carpetas para Ñ ni NONE. [Repositorio](https://github.com/Han-Montilla/Traductor-LSV) · [Carpeta de datos](https://drive.google.com/drive/folders/1ICxlq-nFmuEE-t2ZIOrG6Gk2SCd1G9mG) |
| Colegio Bellas Artes, ISEF TECA016T | Los autores documentan un dataset propio del alfabeto venezolano y 1.400 intentos de prueba. El resumen no distribuye registros ni condiciones para reutilizarlos. [Proyecto original](https://abstracts.societyforscience.org/Home/FullAbstract?ProjectId=28765) |
| alezly, traductor neuronal LSV | El README describe secuencias por letra. El árbol público en `d21132f` contiene código y una demo, sin los NPY que consume el entrenador. [Repositorio](https://github.com/alezly/Venezuelan-Sign-Language-Translator-to-Text) |
| lenguaje_seniia | En `7f58167` se publican herramientas de captura y clasificación. El árbol carece de un lote de entrenamiento y la descripción no identifica la lengua como LSV. [Repositorio](https://github.com/profefranciscodiaz/lenguaje_seniia) |
| PMC13241836 | Los autores identifican expresamente el conjunto como lengua de señas **mexicana**. Se excluyó del entrenamiento venezolano. [Artículo original](https://pmc.ncbi.nlm.nih.gov/articles/PMC13241836/) |
| Video educativo del abecedario LSV | La descripción atribuye la licencia musical. No se verificó una licencia para extraer y entrenar con las ejecuciones del video ni una partición independiente. [Publicación de la autora](https://www.youtube.com/watch?v=UPaYIyLip_Q) |

La captura de UNIMET usa `multi_hand_world_landmarks` después de voltear la imagen, centra
por el promedio y divide por el radio máximo. El código de guardado de entrenamiento filtra
la derecha. Los archivos examinados no documentan por ejecución la mano observada, persona,
sesión, variante, consentimiento ni revisión. El cuaderno también inicializa la clase de
fondo con ceros. El experimento de inspección de NPY (Python con NumPy) permanece separado
de los puntos de pantalla de VocesSilentes y del JSON v2. No hay tiempos originales para
reconstruir una secuencia. La invitación de los autores permite explorar el material
compartido. No verificamos permiso para redistribuir las capturas o los pesos derivados.
[Cuaderno y versión inspeccionados](https://github.com/Han-Montilla/Traductor-LSV/blob/0c76544f0838a16554f58e8db8df5a60997cb9cc/workspace/main.ipynb)

| Clases | NPY comprobados por clase | Lotes nuevos elegibles / evaluación independiente | Modelo de Práctica distribuido |
| --- | ---: | --- | --- |
| A, E, I, O, U | 2 | 0 / pendiente | Demo temporal, derecha |
| B, C, D, F, G, H, K, L, M, N, P, Q, R, S, T, V, W, X, Y | 2 | 0 / pendiente | Observación |
| J, Z | 2 | 0 secuencias / pendiente | Observación |
| Ñ | 0 | 0 secuencias / pendiente | Observación |
| NONE | 0 | 0 negativos revisados nuevos / pendiente | Fondo de la demo, derecha |

No se ha medido precisión, confusiones, falsos positivos ni abstenciones con participantes
independientes para un nuevo modelo real. Para habilitar la primera consonante estática,
reunir un lote revisado de esa letra y NONE con la misma mano en los tres grupos. Para la
izquierda se requieren ejecuciones izquierdas reales. Para las dinámicas se necesitan
grabaciones completas. El informe del entrenador desglosa el resultado por clase, mano y
tipo de captura, con matriz de confusión y abstenciones. Para comparar métodos estáticos
y temporales, fijar las mismas clases y comprobar la misma huella de prueba en ambos informes.
