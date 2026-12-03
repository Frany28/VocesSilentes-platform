# Comparación experimental de posturas UNIMET (WORLD)

Este módulo **no habilita letras nuevas** ni reemplaza el reconocedor LSV actual.
Permite comprobar compatibilidad geométrica entre las posturas públicas estáticas
UNIMET y el espacio **WORLD** de MediaPipe, usando datos que realmente existan.

## Por qué no se pueden importar como LSV v2

El cuaderno [Traductor-LSV](https://github.com/Han-Montilla/Traductor-LSV/blob/master/workspace/main.ipynb)
extrae `multi_hand_world_landmarks` y utiliza `normalize_landmarks2`:
centroide de 21 puntos y división por distancia máxima al centroide.
La cámara de VocesSilentes clasifica usando `landmarks` **de imagen**
en `screen-pose-wrist-v1`. Esos dos espacios no son intercambiables
y un archivo estático no permite recuperar perspectiva, mano, tiempo o movimiento.

## Pasos de investigación (sin publicar un modelo)

1. Obtener por medios permitidos los `.npy` originales de UNIMET en directorios
   `a/`, `b/` etc. Mantenerlos fuera del repositorio, idealmente en `.local/`.
2. Auditar con
   `python Backend/scripts/audit-static-npy.py .local/unimet-data`.
3. Exportar las posturas compatibles para inspección:
   `python Backend/scripts/export-unimet-static.py .local/unimet-data --output .local/unimet-world-research.json`.
4. Revisar el archivo antes de cualquier experimento. El JSON generado usa
   `UNIMET_WORLD_STATIC_RESEARCH_V1`, no `VOCESSILENTES_LSV_DATASET`.
5. Para comparar una captura nueva, usar los **worldLandmarks** reales devueltos
   por MediaPipe Hand Landmarker (no `landmarks` de imagen). Convertir sus objetos
   `{x, y, z}` a 21 triples `[x, y, z]`, sin reflejar ni inventar una mano.
6. La función `normalizeUnimetWorldPose(worldPoints)` aplica la misma operación
   geométrica declarada en el cuaderno. `nearestUnimetWorldReferences(research, worldPoints)`
   devuelve solo distancias a los ejemplos del estudio. Una distancia pequeña **no es**
   una predicción validada ni una nota de corrección de LSV.
7. Para un reconocedor distribuible, obtener clases negativas `NONE`, separar
   participantes entre entrenamiento, calibración y prueba, y evaluar capturas nuevas
   de cámara real. Sin eso **no integrar** las distancias al flujo de estudiante.

## Cobertura y límites

El subconjunto exportable excluye J y Z por movimiento; Ñ no estaba en el índice
UNIMET inspeccionado y está reservada para captura temporal en VocesSilentes.
Tampoco se exporta `NONE`. Los archivos de UNIMET no documentan lateralidad o
identidad por persona y el video de captura puede estar reflejado. No atribuir
lateralidad, consentimiento, partición ni aprobación lingüística por inferencia.

Las referencias editoriales siguen siendo los manuales LSV del proyecto.
No mezclar fotos de los manuales con puntos tridimensionales medidos.
