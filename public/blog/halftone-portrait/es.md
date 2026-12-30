---
title: Convertir un selfie en puntos vivos
description: Cómo funciona el retrato de mi página de inicio y el formato de color que me convirtió en un negativo.
date: 2026-12-30
draft: true
---

El retrato de mi página de inicio es un selfie en un ascensor. Está dibujado con miles de puntos en un canvas, una onda lenta los recorre y, al pasar el cursor por encima, aparece la foto real.

![El retrato en semitono con un círculo que descubre la foto original](/blog/halftone-portrait/lens.webp)

No usa ninguna librería gráfica. Funciona así.

## Primero, recortar

En la foto original había una pared, una puerta y una pantalla de noticias detrás de mí. Convertido en puntos, todo eso es ruido. Así que el primer paso fue quitar el fondo con la detección de sujetos de Vision, el framework de Apple. El resultado es una imagen cuadrada con transparencia a mi alrededor.

## Un píxel por punto

El retrato es una cuadrícula de 144 por 144 puntos. Para saber lo oscuro que debe ser cada uno, el navegador dibuja la foto en un canvas oculto de ese mismo tamaño. Cada píxel de esa copia diminuta se convierte en un punto.

```ts
ctx.drawImage(photo, 0, 0, GRID, GRID);
const { data } = ctx.getImageData(0, 0, GRID, GRID);
```

Los píxeles transparentes se descartan. Del resto guardo un solo número, la luminosidad:

```ts
const luma = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
```

El verde pesa más porque es el color al que el ojo es más sensible. También aumento el contraste, porque una cara en blanco y negro puros necesita más que una foto.

## El tamaño es el único tono

Aquí no hay grises, solo puntos que crecen y encogen. Con puntos negros, las zonas oscuras llevan los más grandes. Con puntos blancos, las claras. Lo que el ojo interpreta como tono es el *área* de cada punto, y el área crece con el cuadrado del radio, así que el radio necesita una raíz cuadrada:

```ts
const radius = cell * 0.72 * Math.sqrt(ink + wave);
```

Sin ella, los puntos de los tonos medios quedan demasiado pequeños. `wave` es un pequeño valor de seno que depende de la posición del punto y del tiempo, y es toda la animación que hay.

## El día que me convertí en un negativo

En modo claro el panel es negro con puntos blancos, así que las zonas claras necesitan puntos grandes. En modo oscuro es al revés. El código tiene que saber con qué color está dibujando, y mi primera versión leía el primer número del color CSS y comprobaba si pasaba de 128.

Eso funciona con `rgb(255, 255, 255)`. Hasta que el navegador me dio un color en formato `lab()`, donde el blanco empieza por un número cercano a 100. De repente el blanco era "oscuro", y salió esto:

![El retrato con los tonos invertidos, como el negativo de una foto](/blog/halftone-portrait/negative.webp)

La solución fue dejar de leer el texto del color. Ahora pinto un píxel con él y miro qué sale:

```ts
ctx.fillStyle = color;
ctx.fillRect(0, 0, 1, 1);
const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
```

El navegador ya entiende todos los formatos de color, así que dejo que haga él la conversión.

## Sin molestar

Una animación que nunca para tiene un coste, así que hay unos límites:

- Dibuja a unos 30 fotogramas por segundo, de sobra para una onda lenta.
- Se detiene cuando el retrato sale de la pantalla.
- La onda se desactiva para quien haya pedido menos movimiento en su sistema.

El código completo está en [HalftonePortrait.tsx](https://github.com/j1-dev/portfolio-next/blob/main/src/components/HalftonePortrait.tsx).
