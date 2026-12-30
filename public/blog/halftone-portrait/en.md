---
title: Turning a selfie into live dots
description: How the portrait on my home page works, and the color format that turned me into a negative.
date: 2026-12-30
draft: true
---

The portrait on my home page is an elevator selfie. It's drawn as thousands of dots on a canvas, a slow wave runs through them, and moving the cursor over it uncovers the real photo.

![The halftone portrait with a circle uncovering the original photo](/blog/halftone-portrait/lens.webp)

It uses no graphics library. This is how it works.

## Start with a cutout

The original photo had a wall, a door and a news screen behind me. As dots, all of that turns to noise. So the first step was removing the background, using the subject detection in Apple's Vision framework. The result is a square image with transparency around me.

## One pixel per dot

The portrait is a grid of 144 by 144 dots. To know how dark each one should be, the browser draws the photo onto a hidden canvas of exactly that size. Each pixel of the tiny copy becomes one dot.

```ts
ctx.drawImage(photo, 0, 0, GRID, GRID);
const { data } = ctx.getImageData(0, 0, GRID, GRID);
```

Transparent pixels are skipped. For the rest, I keep a single number for lightness:

```ts
const luma = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
```

Green counts the most because our eyes are most sensitive to it. I also stretch the contrast, because a face in only black and white needs more of it than a photo does.

## Size is the only shade

There are no grays here, only dots that grow and shrink. With black dots, darker areas get bigger ones. With white dots, brighter areas do. What the eye reads as tone is the *area* of each dot, and area grows with the square of the radius, so the radius needs a square root:

```ts
const radius = cell * 0.72 * Math.sqrt(ink + wave);
```

Without it, the dots in the midtones come out too small. `wave` is a small sine value that depends on the dot's position and the time, and it's all the animation there is.

## The day I became a negative

In light mode the panel is black with white dots, so bright areas need big dots. In dark mode it's the other way around. The code has to know which color it's drawing with, and my first version read the first number of the CSS color and checked if it was above 128.

That works for `rgb(255, 255, 255)`. Then the browser gave me a color in `lab()` format, where white starts with a number close to 100. White was now "dark", and I got this:

![The portrait with its tones inverted, like a photo negative](/blog/halftone-portrait/negative.webp)

The fix was to stop reading the text of the color. Now I paint one pixel with it and look at what comes out:

```ts
ctx.fillStyle = color;
ctx.fillRect(0, 0, 1, 1);
const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
```

The browser already understands every color format, so I let it do the conversion.

## Being polite about it

An animation that never stops has a cost, so there are a few limits:

- It draws at about 30 frames per second, which is plenty for a slow wave.
- It stops when the portrait scrolls off the screen.
- The wave is off for anyone who has asked their system for reduced motion.

The full code is in [HalftonePortrait.tsx](https://github.com/j1-dev/portfolio-next/blob/main/src/components/HalftonePortrait.tsx).
