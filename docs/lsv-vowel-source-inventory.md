# Inventario de fuentes para las vocales LSV

Consulta del 1 de diciembre de 2026. Alcance del piloto: **A, E, I, O, U y `NONE`** de la
Lengua de Señas Venezolana (`vsl`). Resultado: **ningún lote elegible localizado**. La búsqueda
verificó páginas, catálogos, metadatos de archivos y código de captura. No se descargaron videos,
archivos de landmarks ni pesos externos. Tampoco se extrajeron muestras ni se entrenó un modelo.

**APTA** requiere originales o secuencias temporales auténticas, acceso y autorización verificables,
consentimiento aplicable, etiqueta revisada y trazabilidad por persona, sesión y ejecución.
**PENDIENTE** identifica una fuente que amerita solicitar originales o documentación.
**NO APTA** describe la edición pública inspeccionada cuando se conoce una incompatibilidad.
La clasificación puede revisarse si se obtiene otra edición con nueva evidencia.

## Fuentes de LSV investigadas

| Fuente y estado | Evidencia de contenido | Permisos y compatibilidad |
| --- | --- | --- |
| **PENDIENTE** · Colegio Bellas Artes, ISEF 2026, proyecto TECA016T | Resumen de los autores sobre un alfabeto manual venezolano propio con MediaPipe. Reporta 1.400 intentos de prueba en 28 clases, sin inventario explícito de vocales, `NONE`, variante ni lateralidad. El número corresponde a intentos, no a personas. | El resumen no enlaza originales, manifiesto, licencia ni consentimiento. Pedir al colegio el conjunto con etiquetas, tiempos, manos observadas, personas seudónimas y sesiones independientes. [Resumen original](https://abstracts.societyforscience.org/Home/FullAbstract?ProjectId=28765) |
| **PENDIENTE** · Corpus histórico merideño de LSV, Universidad de Los Andes | Las fuentes describen alrededor de siete horas de grabación de LSV merideña y transcripciones de parte del corpus. Rojas estudió el alfabeto manual con este material. Yolanda Pérez analizó narraciones de cuatro personas del corpus en su estudio. No se verificó un índice con las cinco vocales aisladas ni cobertura bilateral. | Los enlaces de la obra de Oviedo ofrecen partes del libro en PDF. No se localizó una descarga de las cintas ni licencia para extracción o entrenamiento. Si el archivo conserva originales, solicitar acceso institucional, condiciones de consentimiento y anotación de cada intervalo específico. [Oviedo, estructura de las señas](https://www.cultura-sorda.org/estudio-estructura-senas-lsv/) · [Oviedo, Rumbos y Pérez, descripción del corpus](https://www.cultura-sorda.org/el-estudio-de-la-lsv/) · [Pérez, muestra y soporte original](https://ve.scielo.org/scielo.php?pid=S0459-12832006000100006&script=sci_arttext) |
| **PENDIENTE** · Video-Diccionario de Neo Essentia y aplicación enSeñas | La nota de lanzamiento indexada en Analítica describe un repertorio venezolano de más de 1.500 palabras en video. Una tesis documenta su circulación en DVD y en línea. Se trata de entradas léxicas. No se verificaron clips aislados de A, E, I, O y U, variantes por clip, personas por partición ni ambas lateralidades. | La tesis menciona Creative Commons sin identificar la variante ni aportar el aviso aplicable a los clips. La nota directa y las páginas históricas de video no estuvieron disponibles durante la consulta. Solicitar a la fundación los originales, la licencia exacta, su alcance sobre extracción y entrenamiento, y las autorizaciones de quienes aparecen. [Nota de lanzamiento](https://www.analitica.com/emprendimiento/noti-tips/ensenas/) · [Carreño, tesis, p. 151](https://cultura-sorda.org/wp-content/uploads/2025/02/Tesis-doctorado-Yuliana-Carreno.pdf#page=162) |
| **PENDIENTE** · Video *El abecedario*, producción educativa del MPPE | La ficha del video identifica un recurso de abecedario de LSV. La descripción no aporta una anotación con los cinco intervalos, datos independientes por participante, mano ni variante por ejecución. | La publicación de la ficha no aporta autorización comprobada para extraer datos ni un lote original. Pedir al área audiovisual el archivo y la documentación aplicable. [Ficha del video](https://www.youtube.com/watch?v=8dc-Dl2JKiQ) |
| **NO APTA** · Traductor-LSV de Han y Montilla, Universidad Metropolitana | La carpeta pública enumera archivos `.npy` bajo `a`, `e`, `i`, `o` y `u`. El cuaderno guarda un vector normalizado por captura, aplica un volteo a la imagen y limita la captura habitual a la mano que MediaPipe clasifica como derecha. El material consultado no documenta secuencias continuas, marcas temporales por fotograma, variante regional, personas ni sesiones. | El README invita a usar sus datos para entrenar, evidencia relevante de la intención de compartir. No se verificaron términos formales aplicables a los binarios, permiso para extraer desde originales ni consentimiento por participante. Sin trazabilidad temporal, los vectores disponibles no se pueden convertir a LSV v2 como ejecuciones. Consultar a la UNIMET por secuencias originales y metadatos. [Proyecto](https://github.com/Han-Montilla/Traductor-LSV/blob/master/README.md) · [Carpeta de datos](https://drive.google.com/drive/folders/1ICxlq-nFmuEE-t2ZIOrG6Gk2SCd1G9mG) · [Cuaderno de captura](https://github.com/Han-Montilla/Traductor-LSV/blob/master/workspace/main.ipynb) |
| **NO APTA** · Traductor neuronal venezolano de `alezly`, edición pública en GitHub | El README documenta un capturador y un entrenador que consume `.npy` agrupados por seña y secuencia. El árbol público inspeccionado publica aplicación, código y demo. No contiene los `.npy` mencionados ni un lote original de vocales. Tampoco documenta variante, participantes, mano ni particiones por persona para ese lote. | El código y la demo no acreditan autorización o consentimiento sobre los datos. El repositorio puede servir para pedir por separado el dataset original con manifiesto temporal y documental. [README y estructura del proyecto](https://github.com/alezly/Venezuelan-Sign-Language-Translator-to-Text/tree/main) |
| **NO APTA** · Reconocedor de María Flores, UNEXPO, tesis de 2021 | El capítulo de adquisición describe imágenes por clase para señas estáticas y un flujo aparte para dinámicas. Las imágenes de vocales no constituyen ejecuciones temporales verificables. No se encontró en el registro un paquete con videos originales de vocales, tiempos y separaciones por persona y mano. | El PDF no documenta para ese paquete licencia, consentimiento, variante ni distribución de originales. [Tesis, capítulo de adquisición](https://poz.unexpo.org/postgrado/repo/Tesis%20Maestr%C3%ADa/2021/MEL-Maria%20Flores-2021.pdf) |
| **NO APTA** · Diccionario de Estudios Sordos de Venezuela | El índice de GitHub muestra 107 MP4 de diccionario. Entre los nombres consultados no se identificaron archivos de vocales, dactilología ni alfabeto. Tampoco un manifiesto por participante, mano o variante para el piloto. | Los videos disponibles corresponden al diccionario. No aparece en el árbol consultado una licencia de datos que cubra el entrenamiento. [Proyecto](https://github.com/cavpslepee-cmyk/estudios-sordos-venezuela) · [Directorio de clips](https://github.com/cavpslepee-cmyk/estudios-sordos-venezuela/tree/main/img/Video%20Diccionario) |

## Catálogos y exclusiones

- GitHub se revisó en español e inglés mediante búsqueda de repositorios y metadatos de los árboles
  pertinentes. También se consultaron búsquedas por LSV en Kaggle y Roboflow. En Zenodo, la búsqueda
  exacta por los dos nombres de la lengua devolvió nueve registros de publicación con archivos PDF.
  Las consultas por ambos nombres en la API de datasets de Hugging Face no devolvieron un lote.
  Estos resultados acotan la búsqueda realizada y pueden cambiar. [Registro del laboratorio IPMAR en Zenodo](https://zenodo.org/records/6803978)
- **NO APTA** · Helsinki-NLP `opus-mt-vsl-es` es un modelo de traducción textual. El código de lengua
  `vsl` en un catálogo o modelo no implica que haya videos de ejecuciones. [Ficha del modelo](https://huggingface.co/Helsinki-NLP/opus-mt-vsl-es)
- **NO APTA** · How2Sign contiene videos y anotaciones de **ASL**, fuera del alcance LSV. Las fichas
  ilustradas de FEVENSOR pueden apoyar una revisión lingüística y carecen de secuencias temporales.
  [How2Sign](https://how2sign.github.io/) · [Catálogo del manual FEVENSOR](https://cnlse.es/es/recursos/biblioteca/manual-de-lengua-de-senas-venezolana)

## Cobertura auditada

En las ubicaciones locales revisadas aparecieron exportaciones del entorno de pruebas, que quedaron
fuera de la auditoría de datos reales. La auditoría de las seis clases se ejecutó sin rutas de
entrada. Cero rechazos o pendientes en este informe significa que no entraron registros. Los
permisos, consentimientos y revisiones que faltan en fuentes públicas constan en el inventario.

| Clase | Elegibles | Izquierda | Derecha | Fotogramas validados |
| --- | ---: | ---: | ---: | ---: |
| A | 0 | 0 | 0 | 0 |
| E | 0 | 0 | 0 | 0 |
| I | 0 | 0 | 0 | 0 |
| O | 0 | 0 | 0 | 0 |
| U | 0 | 0 | 0 | 0 |
| `NONE` | 0 | 0 | 0 | 0 |

Códigos de participantes elegibles: 0 en entrenamiento, 0 en calibración y 0 en prueba. Cero
duplicados y rechazos procesados. Exactitud y demás métricas quedan sin medición. No se generó
un dataset JSON v2 vacío.

### Prototipo histórico compatible

`lsv-vowels-demo-v1.json` pasó `validateModel` con `LSV_DTW_1NN` y `screen-pose-wrist-v1`. Contiene
nueve prototipos de mano derecha (A×2, E×2, I×2, O×1, U×1 y NONE×1), cada uno con 16 observaciones
de 66 rasgos normalizados. Se conserva como referencia experimental. Sus vectores no contienen
los puntos de imagen originales, sus tiempos, las identidades seudónimas ni particiones de prueba.
El artefacto documenta evaluación independiente ausente y revisión experta pendiente. Queda fuera
del lote JSON v2 y de la evaluación de un modelo nuevo. Una comparación técnica futura requiere
usar el mismo conjunto de prueba independiente y reportar la falta de cobertura izquierda del demo.

```powershell
# Reproducir el informe sin archivos de entrada
pnpm lsv:readiness --labels 'A,E,I,O,U,NONE' --json --output .local/auditoria-vocales-nueva.json

# Auditar lotes privados existentes cuando se reciban
pnpm lsv:readiness datos-entrenamiento/lote-1.json datos-entrenamiento/lote-2.json --labels 'A,E,I,O,U,NONE' --json
```

El auditor informa clases fuera de alcance, participantes elegibles por partición, fotogramas de
secuencias técnicamente válidas y fotogramas de las muestras elegibles por mano y grupo. También
registra motivos agrupados de rechazo y conteos de declaraciones de consentimiento, permiso y
revisión. Una declaración presente requiere verificación documental. Separar los lotes del piloto
antes de entrenar y conservar el informe fuera de las carpetas públicas.

## Acceso y plan de captura

1. Solicitar al **Colegio Bellas Artes** el lote del proyecto ISEF y a la **Universidad Metropolitana**
   los originales que dieron lugar a las observaciones de su traductor. Para el corpus merideño,
   consultar a la **Universidad de Los Andes**, incluida la biblioteca Bill Stokoe. Solicitar a
   **Neo Essentia** el aviso de derechos de cada edición y un inventario de vocales. El **Laboratorio
   de LSV de la UPEL/Instituto Pedagógico de Caracas** y la **Asociación de Sordos de Caracas** son
   vías para buscar colaboración, revisar etiquetas o reclutar participantes voluntarios.
   [Laboratorio de LSV](https://ve.scielo.org/scielo.php?pid=S1010-29142014000300006&script=sci_arttext) · [Asociación de Sordos de Caracas](https://ascpaginaweb2018.wixsite.com/asc2021/curso-de-lsv)
2. Registrar la licencia pública aplicable cuando cubra conservar el original, extraer puntos con
   MediaPipe, entrenar y evaluar. Usar una sola referencia de esa licencia para los registros que
   cubre. Solicitar autorización por escrito cuando las condiciones falten o queden usos fuera de su
   alcance. Verificar por separado la documentación de consentimiento
   de las personas signantes para esos usos. Mantener en almacenamiento privado los originales, sus
   hashes, el consentimiento y el mapa entre identidades y códigos. El inventario público usa
   referencias a la evidencia y las exportaciones privadas usan códigos seudónimos.
3. Si faltan originales aptos, acordar con personas competentes en LSV la variante y el repertorio
   negativo antes de grabar. Asignar códigos estables y particiones antes de capturar. El mínimo
   propuesto por el proyecto se puede cubrir con este plan de **264 ejecuciones revisadas**:

   | Partición | Personas distintas en esta partición | Ejecuciones por persona y clase | Ejecuciones para 6 clases |
   | --- | --- | ---: | ---: |
   | Entrenamiento | 6, tres por mano | 3 | 108 |
   | Calibración | 2, una por mano | 3 | 36 |
   | Prueba | 2, una por mano | 10 | 120 |

   Cada grupo cubre izquierda y derecha mediante ejecuciones reales. Una persona, sesión o archivo
   original pertenece a un único grupo. Conviene añadir personas a prueba por mano si se quiere medir
   variación entre participantes de la misma lateralidad. Para `NONE`, grabar posturas o transiciones
   reales de mano visible y obtener una revisión negativa frente a las cinco vocales. `negativeFor`
   debe identificarlas. Reservar la ausencia de mano para comprobar la detección.
4. En `/student/practice/model-lab`, elegir **Piloto revisado de vocales y NONE**
   antes de importar. Para video, abrir el MP4 o WebM local autorizado, marcar un intervalo real
   de 1,5 a 6 s con una sola ejecución y registrar su código, procedencia y permiso. Para cámara,
   capturar cada mano por separado. Revisar con una persona competente la ejecución original,
   la etiqueta y la variante antes de extraer los puntos de un video candidato. Registrar esa
   revisión al aprobar la muestra en el laboratorio.
5. El laboratorio conserva 21 puntos de la mano observada por fotograma, lateralidad y coordenadas de
   imagen sin reflejar. En video conserva el inicio y fin originales en `source`; el tiempo de cada
   fotograma en el video se obtiene con `source.startMs + frame.t`, en milisegundos. Validar duración,
   geometría y continuidad con los validadores existentes. Un tramo recortado, interrumpido o con
   metadatos pendientes queda fuera del lote aprobado. Exportar lotes privados con **Exportar
   muestras (.json)**. Para reabrirlos, elegir el mismo flujo y usar **Importar muestras locales
   (.json)**. Auditar antes de ejecutar un entrenamiento experimental. [Esquema JSON v2](lsv-dataset-v2.schema.json) · [Contrato del laboratorio y entrenador](lsv-alphabet-training.md#exportar-y-validar-el-dataset-json)

## Validación del software

Pasaron 125 pruebas de backend y 10 pruebas dirigidas del laboratorio y entrenamiento en frontend.
Las pruebas con datos sintéticos verifican la selección de las seis clases, la cobertura por mano,
los duplicados, los permisos ausentes y el alcance de `NONE`. El archivo del modelo de demostración
conservó el mismo hash de Git.
