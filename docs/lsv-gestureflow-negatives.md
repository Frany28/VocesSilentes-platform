# Candidatos geométricos para negativos NONE (GestureFlow)

**Estado de este paquete:** `QUARANTINE_NOT_TRAINING_DATA`.
**Muestras NONE confirmadas: 0.** No importar directamente en el
entrenador ni en los ejercicios de estudiantes.

## Fuente y licencia

- Proyecto: https://github.com/Laidwin/GestureFlow
- Revisión fijada: `0a0a53849deb0ca83cbe8327b21f67207ebfe3c5`
- Licencia del repositorio: MIT, autor William Machecourt (2024).
- Datos: `data/raw/*.json`, 21 puntos tridimensionales WORLD de MediaPipe
  por muestra, cuatro participantes; solo mano derecha.
- Gestos originales: CloseFist, IndexUp, OkSign, OpenHand y ThumbsUp.
- Se mantiene el texto MIT del proyecto original, la atribución y
  las huellas SHA-256 por cada uno de los 20 archivos fuente.

## Por qué NO son todavía NONE LSV

Las figuras pueden coincidir con formas de letras del abecedario LSV.
Una mano abierta o un puño NO son automáticamente negativos. Tampoco
una clase etiquetada `no_gesture` en otro dataset significa necesariamente
que no sea una letra venezolana.

El archivo `gestureflow-world-candidates.json` conserva
`originalGesture`, `participantId`, `points`, `sourceCommit`,
`provenance`, pero fija `label: null` y
`negativeFor: null` para todas las muestras.

## Protocolo de revisión para habilitar negativos

1. Un revisor competente en LSV inspecciona la forma original y el
   contexto visual/gestual; la nube de puntos por sí sola no basta.
2. Confirma por muestra que **no** corresponde a ninguna de las 27
   letras y que no es una variante legítima, o marca su alcance
   negativo solo frente a un subconjunto de clases.
3. Documenta la revisión y procedencia; no asume que un gesto de
   otra lengua sea negativo absoluto.
4. Separa participantes completos entre train, validation y test,
   sin mezclar la misma persona en varios grupos.
5. Completa la cobertura de mano izquierda mediante capturas
   nuevas, consentidas, porque la fuente externa solo tiene derecha.
6. Reentrena rechazo con negativos aprobados y mide falsos
   positivos frente a participantes y condiciones de cámara nuevos.

El script de adquisición es
`Backend/scripts/harvest-gestureflow-candidates.py`.
No recopila datos del usuario de VocesSilentes, no los envía a
servidores y no genera muestras sintéticas.

## Otras fuentes potenciales

HaGRIDv2 posee clase `no_gesture` e identificador de participante:
https://github.com/hukenovs/hagrid

Pero su anotación de landmarks no equivale a coordenadas WORLD. Para
el clasificador SVM actual sería necesario reprocesar imágenes
originales con MediaPipe y revisar la equivalencia geométrica.
