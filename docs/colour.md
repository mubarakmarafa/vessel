# How we chose color for the examples

The hardest moment to grade is often the loudest. A quiet frame can look beautiful, then bass pushes every bright surface into the same flat white. We looked at neighboring colors, light against dark and the size of the brightest areas as the signal moved.

## A few practical rules

- **Judge the color in the scene.** Albers’s [Interaction of Color](https://www.albersfoundation.org/alberses/teaching/interaction-of-color) demonstrates how surroundings change what we see. Vellum’s cream reads as a light source against coral, wine and near-black. Alpenglow repeats the peach of the sky in the haze, with a cooler foreground to keep the ridges distinct.
- **Use a family of hues for repetition.** [Analogous colors](https://www.adobe.com/uk/creativecloud/design/discover/analogous-colours.html) sit together on the color wheel. Cardinal runs from dark oxblood to scarlet. Keystroke adds one amber crest. Porcelain stays in blue, violet and pale pink. In Torque the neutral silver edge separates the red fins.
- **Give the moving part a different value.** The Getty’s [visual vocabulary](https://www.getty.edu/education/k-12-learning/describe-listen-draw/vocabulary-for-describing-an-artwork/) distinguishes hue, value and intensity. In Spectrum, amber on the lit faces helps a moving pearl stand out from its blue neighbors. In Loom, coral, gold and jade separate three moving ribbons against warm paper.

## What changed

| At the same time and input | Earlier | Current |
| --- | --- | --- |
| Iris | ![An overbright ring](reference/iris-before.png) | ![Blue and amber threads separated by dark gaps](reference/iris-after.png) |
| After Hours | ![The dark turntable fades into a bright skyline](reference/after-hours-before.png) | ![Two amber meters and the pickup stand out against a quieter blue skyline](reference/after-hours-after.png) |
| Topograph | ![Closely spaced light columns](reference/topograph-before.png) | ![Mint ridges with deeper blue-green valleys](reference/topograph-after.png) |

We tried 72 combinations across Iris, Spectrum and Topograph. Each gallery graph also got six checks at fixed moments and input levels. These comparisons use MCP output at 864 × 540, 0.72 s, with active channels set to 1. For Spectrum data we supplied twelve bins with level `0.82 + 0.18 × sin(index)`.

- **After Hours** reserves the warmest amber for the two active meters and lamps after dark. We reduced the red in the distant windows, lifted the violet light around the moon and gave the foreground objects contact shadows. The two night frames above use the same 12.5 second playhead with audio off.
- **Iris** keeps warm filaments against cooler, darker gaps. The share of pixels with all three RGB channels at or above 250 fell from 1.052% to under 0.001%.
- **Topograph** keeps the bright ridges and deepens the valleys. The share of the image below lightness 0.4 rose from 26.7% to 68.3%.
- **Spectrum** uses a darker middle blue so the edge of a pearl stands out. The median lightness among pixels above 0.19 fell from 0.542 to 0.472 while the 90th percentile rose from 0.778 to 0.827.

The lightness measurements use [Oklab](https://www.w3.org/TR/css-color-4/#ok-lab) after decoding sRGB. They helped flag lost separation. The final choices came from watching the geometry move. Try changing just the middle stop of a Colour Ramp, then compare a quiet frame and a loud frame at the same time.
