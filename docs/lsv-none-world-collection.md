# Captura de negativos NONE para la SVM de consonantes

## Estado

El ZIP de UNIMET incluye posturas de letras, pero **no tiene gestos NONE
auténticos**. Las vocales, J y Z como posturas estáticas sirven para una
evaluación parcial de rechazo de otras letras, pero no reemplazan negativos
que no correspondan a ninguna letra LSV.

El módulo de investigación WORLD y la calibración previa se mantienen
separados del reconocimiento educativo. No se habilitan consonantes nuevas
por esta captura.

## Cómo obtener negativos auténticos

1. En el laboratorio de modelos, selecciona **Entrenamiento con revisión y
   evaluación independiente**, origen **Usar cámara** y activa la cámara.
2. En **Recopilar señas no reconocidas (NONE)**, utiliza un código seudónimo
   consistente para cada participante. No pongas nombres ni emails.
3. Selecciona `train`, `validation` o `test`, asegurando **personas
   diferentes entre grupos**. No cambies el grupo de una misma persona.
4. Describe el gesto observado y comprueba con una persona competente en
   LSV que no corresponde a una de las 27 letras, ni es una variante.
5. Consigue consentimiento, muestra una sola mano, captura el gesto y exporta
   el archivo JSON WORLD. No se guarda ni se envía vídeo.
6. Conserva fuera del repositorio la evidencia del permiso, observación y
   validación LSV. Las muestras exportadas son **PENDING_LSV_REVIEW**.
7. Repite con mano izquierda y derecha, personas y condiciones diferentes.
8. No reutilices capturas del mismo participante en la prueba independiente.

El formato es `VOCESSILENTES_NONE_WORLD_CAPTURE_V1`. **No se importa
directamente** al entrenador `VOCESSILENTES_LSV_DATASET` JSON v2: el
espacio de coordenadas es distinto. Tampoco se admite cargar al modelo
publicado sin revisión y medición de falsos positivos.

## Qué falta para finalizar el entrenamiento de rechazo

- Muestras NONE genuinas revisadas y autorizadas por clase de gesto.
- Grupos independientes de participantes para entrenar, calibrar y probar.
- Criterios de aceptación y rechazo por consonante y por mano, medidos
  contra positivos y negativos reales del mismo detector.
- Pruebas con webcam reales, condiciones nuevas y personas no participantes
  en el entrenamiento.
- Confirmar permisos de redistribución del modelo y dataset.

**No generar negativos sintéticos** ni convertir letras que sí pertenecen
al abecedario en NONE del abecedario completo.
