# Palette Studio

[Open Palette Studio](https://flupup.github.io/palette-studio/)

Create a five-color palette and see it applied to a coastal illustration, a sample brand mark, and a revenue chart. Start with **Coastal Sunset**, explore 16 curated palettes, or sample colors from a local image.

## Create and refine a palette

1. Lock the colors you want to keep, then select **Generate** to vary the others.
2. Select a swatch to edit its HEX or RGB value. Select the HEX label to copy it. Drag a grip to reorder a swatch, or activate the grip and choose its new position.
3. Use **Contrast** to compare two swatches or **Gradient** to adjust the angle and copy CSS.
4. Preview different color vision conditions. The simulations leave the original codes, contrast results, and exports unchanged.
5. Select **Save** to keep the palette in your browser, or export a PNG, CSS variables, JSON, HEX values, or RGB values.

Press Space while the page has focus to generate a palette. Use Ctrl+Z or Command+Z to undo and add Shift to redo.

## Images and saved palettes

**Image to palette** accepts JPEG, PNG, and WebP files up to 20 MB and 32 megapixels. Sampling runs in the browser. The app scales the longest side to at most 128 pixels, ignores low-opacity pixels, and groups similar colors. It adds shades when an image has fewer than five distinct colors.

Images stay on your device. Saved palettes use local storage for the current browser and origin. Clearing site data removes them. Export a copy to move a palette between devices.

## Run locally

Open [docs/index.html](docs/index.html) directly, or serve the site from the repository root with Python 3.

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Visit [localhost](http://127.0.0.1:8000/). A local server provides a consistent origin for browser storage and clipboard permissions. The app has no build step or runtime dependencies. GitHub Pages serves the `docs` directory on `main`.

## Tests

Run the test suite with Node.js 22 or later.

```sh
node --test tests/studio.test.cjs
```

The tests cover color conversion, contrast, generation, locking, image parsing and sampling, stored palette validation, and preview rendering.

## Methods and license

Contrast uses relative luminance for opaque sRGB colors. The color vision previews approximate the full-severity matrices published by Machado, Oliveira, and Fernandes in [A Physiologically-based Model for Simulation of Color Vision Deficiency](https://doi.org/10.1109/TVCG.2009.113). The chart and brand mark are illustrative.

Palette Studio is available under the [MIT License](LICENSE).
