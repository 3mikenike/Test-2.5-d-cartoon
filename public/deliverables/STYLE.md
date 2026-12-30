# Style bible: Ghar Kahani

Written from all 100 reference frames. Style only is copied: no reference character, logo or watermark is used.

## What the reference frames do
- Thin, dark warm-brown outline around every character; slightly thicker on the outer silhouette.
- Flat base colour + one soft shadow tone + small highlights. Faces are smooth with rosy cheeks.
- Large readable eyes (white, brown iris, catch-light), thick brows, small nose line, clear mouth shapes.
- Adult proportions, about 5.5-6 heads tall. Standing figure fills 60-70% of a wide frame.
- Painted backgrounds: plaster walls with mottling, beam ceilings, barred windows with shutters,
  lamp niches, wooden cupboards, blue-sheeted cots, leafy trees, misty distance.
- Framing: mostly front-on wide shots, hard cuts to waist-up close-ups of the speaker.
- Warm fire in a shallow metal pan, throwing a yellow glow on legs and faces.

## Our rules
| Item | Rule |
|---|---|
| Canvas | 1280x720, 24 fps |
| Outline | `#3b1f18`, 2.6 px at character design size 600x1000 |
| Shading | base, shadow (multiply-like darker tone), highlight; soft gradient on cloth and skin |
| Floor | feet rest on the floor line with a soft elliptical contact shadow |
| Camera | wide or close-up, gentle push-in (3-7%), parallax between layers |
| Shot length | 4-15 s |
| Grades | day warm, winter cool blue with mist and snow, night blue-violet, fire adds orange light |

## Characters (identical in every shot: one vector source, only pose/expression parts change)
| Name | Role | Look |
|---|---|---|
| Amma | old mother | deep-blue saree, gold border, dark-green blouse, black bun with grey streaks |
| Baba | old father | mustard kurta, white stole and dhoti, red turban, grey-black moustache |
| Rani | rich daughter-in-law | purple saree, magenta blouse, high bun, more jewellery |
| Meena | poor daughter | coral-pink saree, yellow blouse, long black braid |
| Ramu | son-in-law | blue kurta, white dhoti, black hair, moustache |

## Layers (back to front)
1. `bg` wall / sky  2. `back` cot, cupboard, trees  3. characters and contact shadows
4. `front` fire pan, plates  5. `fg` leaves, pillar, beam (slightly soft)  6. light, mist, snow

## Reference sheets (story-illustrator workflow, without any API)
Bible -> one locked character sheet per character (`images/reference/`) -> every scene is composed from
those exact parts -> a still of every shot is reviewed against the bible.
