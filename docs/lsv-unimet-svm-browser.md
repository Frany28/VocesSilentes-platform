# Inferencia de consonantes UNIMET en navegador (investigación)

El paquete proporcionado de 2026-12-03 contiene una SVM RBF `scikit-learn`
para 19 consonantes estáticas: B, C, D, F, G, H, K, L, M, N,
P, Q, R, S, T, V, W, X, Y.

**No es un reconocedor listo para producción.** La prueba interna del
dataset no separa participantes y carecemos de la clase negativa `NONE`,
identidades, lateralidad verificable y evaluación con cámara nueva. El resultado
de la SVM es **una candidata geométrica**, no una confirmación de LSV.

## Exportación desde el modelo entrenado

Solo sobre un `.joblib` que hayas generado tú y cuya procedencia sea confiable:
los archivos pickle/joblib de procedencia desconocida pueden ejecutar código.

```sh
python Backend/scripts/export-unimet-svm-browser.py .local/modelo_investigacion.joblib --output .local/unimet-consonantes-browser.json
```

La exportación incluye `StandardScaler`, 303 vectores de soporte,
coeficientes libsvm, sesgos, orden de clases y gamma. Es un JSON portable
`VOCESSILENTES_UNIMET_SVM_RBF_RESEARCH_V1` que se puede interpretar con
`shared/lsv/unimet-svm-research.js`.

Ejemplo técnico, **no conectar a la interfaz educativa**:

```js
import { validatePortableSvm, predictUnimetSvmResearch } from './shared/lsv/unimet-svm-research.js';
const model = validatePortableSvm(JSON.parse(jsonFromTrustedLocalFile));
const result = predictUnimetSvmResearch(model, worldPointsFromMediapipe);
console.log(result.candidate, result.accepted); // accepted siempre false
```

Importante: `worldPointsFromMediapipe` son 21 triples `[x,y,z]`
extraídos de `worldLandmarks`, sin reflejos, no los puntos `landmarks`
normalizados por ancho/alto. El clasificador de la plataforma utiliza otra
convención y **no puede cargar este modelo** por el contrato de seguridad.
No publicar pesos/dataset en repositorio o Netlify sin comprobar permisos.

## Requisitos para la integración final en Práctica

1. Confirmar derechos de reutilización/distribución de datos y pesos.
2. Recopilar negativos `NONE` y muestras de signos diferentes con ambas manos.
3. Separar personas y sesiones entre train, validation y test.
4. Calibrar un criterio de rechazo con positivos y negativos nuevos.
5. Comprobar predicciones en cámara real, incluidas manos fuera del encuadre,
   diferente orientación y participantes nuevos.
6. Activar las letras solo cuando pasen evaluación por letra/lateralidad.
7. Capturar movimientos completos para J, Ñ, Z.

La comparación de 120 muestras con Python reprodujo las etiquetas de SVM
sin discrepancias en el cálculo de investigación. Esto es una prueba de
compatibilidad computacional, **no** exactitud en uso real ni aprobación de LSV.

La interfaz de Práctica no agrega paneles de distancias ni comparaciones técnicas.
