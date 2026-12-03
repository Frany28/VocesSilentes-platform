# Evaluación geométrica externa de 735 gestos de mano

**Origen:** [GestureFlow](https://github.com/Laidwin/GestureFlow),
revisión `0a0a53849deb0ca83cbe8327b21f67207ebfe3c5`,
licencia MIT. Dataset `vocessilentes-candidatos-world-reales` con
735 posturas WORLD de cuatro participantes (solo mano derecha).

**Modelo:** SVM UNIMET de 19 consonantes estáticas y sus umbrales de
rechazo calibrados previamente **sin utilizar GestureFlow**. Se
normalizan los 21 puntos WORLD mediante centroide y radio máximo;
se aplica StandardScaler y la distancia euclidiana estandarizada
al vector de soporte más cercano de la consonante predicha.

## Resultados de medición independiente del origen (no lingüística)

| Gesto GestureFlow | Posturas | Rechazos geométricos | Dentro del umbral |
|---|---:|---:|---:|
| CloseFist (puño) | 140 | 136 | 4 |
| IndexUp (índice) | 197 | 195 | 2 |
| OkSign (OK) | 129 | 112 | 17 |
| OpenHand (mano abierta) | 141 | 139 | 2 |
| ThumbsUp (pulgar levantado) | 128 | 128 | 0 |
| **Total** | **735** | **710 (96,60 %)** | **25 (3,40 %)** |

De las 17 muestras `OkSign` que pasaron el filtro,
**16 fueron clasificadas geométricamente como F** y una como C.
Esto puede ser superposición legítima con una configuración LSV:
NO se debe tratar como un error confirmado, ni etiquetar esas
posturas como `NONE` sin revisión lingüística competente.

**Por tanto el 96,60 % NO es una tasa de acierto en negativos
NONE verificados.** Es solo una proporción de rechazos sobre
un conjunto de desafío con gestos externos. La muestra no
satisface el requisito de evaluación de la mano izquierda,
participantes independientes completos, ni de `NONE` LSV
revisadas; no autoriza activación pública de consonantes.

## Reproducir

Con Python, NumPy, scikit-learn y joblib instalados:

```sh
python Backend/scripts/evaluate-external-world-challenge.py \
  --candidates VocesSilentes_gestos_WORLD_candidatos_NONE.zip \
  --model VocesSilentes_entrenamiento_consonantes_UNIMET.zip \
  --calibration VocesSilentes_rechazo_consonantes_UNIMET_calibrado.zip \
  --output .local/external-world-challenge.json
```

El comando conserva la clase original, mide cada clase y
**no transforma muestras en NONE**. El modelo `.joblib`
debe provenir de una fuente propia y confiable, ya que es
un archivo pickle que puede ejecutar código.

### Qué exige la activación de Práctica

Se mantienen los requisitos de evaluación LSV original,
capturas NONE auténticas, ambas manos y participantes no
presentes en el entrenamiento. Los pesos UNIMET no se
publican sin comprobar los permisos de redistribución.
