# How we built a restaurant site that sells the table before the food

A guest can do three things in the first minute at Ember & Broth. Turn a bowl towards them, decide what they would share and picture the table where they would sit. We used those actions to plan the page. The booking pass brings the three decisions together.

## Write one order first

Try two bowls of tonkotsu at ₹695 and one plate of wagyu gyoza at ₹595. The wooden tray needs two slots. The receipt needs two lines and a ×2 mark. The pass needs three items and a total of ₹1,985. This small example tells us what the data has to represent.

In [data.js](data.js), each dish has an ID, name, price in whole rupees, chapter, vegetarian flag and description. The ID doubles as the image filename. The wheel holds eight IDs. The order is a map from ID to quantity. A single lookup supplies the name and price wherever the dish appears. Changing a chapter moves an item on the board and in the tray picker together.

We kept opening hours, the ten-day wheel’s closed weekday, seating, events and offers in that file too. Mondays are closed for reservations. Vinyl Mondays is a private event. The opening chip shows the concept’s evening service and reads its closing time from the same record.

## Direct one scene at a time

We started each section with an action, then described the frame at rest and the frame after that action. For the menu we asked for an overhead spiral, a single page lifting away, the next photograph underneath and crisp type when the sheet settles. We checked a frame partway through a turn as well as the chapter endpoints. That caught a gap where the next sheet had been hidden until halfway through the turn.

The phone needed a separate composition. In the [laptop hero](screenshots/top-desktop.jpg), the paper tag hangs beside the title. On the [phone](screenshots/top-phone.jpg) it hangs beside the button, leaving the full line for longer names. We generated a tall harbour illustration to keep the sun and the crest of the wave in view. We checked the layout with “Charred Corn Robata” and the longest drinks list. At the other end of the journey, a screenshot of the completed pass showed the stamp covering the guest details. We moved it onto the barcode.

### Keep the light consistent

We grouped food cutouts by tableware and camera angle. Every batch called for charcoal stoneware, a thin rust rim, warm light from the upper left and a short contact shadow. The angle matters when the same bowl sits on both a spinning table and a flat tray. The rooms use tungsten light and indigo shadows. The cocktail glasses stand upright so the shelf can tilt them in code.

We split the generated sheets into individual assets, trimmed transparent margins and exported a small preview and a large WebP for each of the 58 images. The [generation log](IMAGE-PROMPTS.md) maps each prompt to its filenames. The bowl mark and the paper grain are SVG. Text, prices and buttons remain browser elements.

## Give each movement a single control

### Spin the table

The position is measured in bowls. A position of 1.5 is halfway between two dishes. Keeping this number continuous lets the table turn through the last dish and into the first without reversing.

```text
while dragging
    position = starting position − horizontal drag / distance per bowl
on release
    target = round(position − limited release velocity × momentum)

each frame
    ease position towards target using elapsed seconds
    selected = round(position) wrapped to the dish count
    for each dish
        angle = (dish index − position) × one turn / dish count
        x = centre + radius × sin(angle)
        y = serving height + 0.74 × radius × (1 − cos(angle))
        enlarge the dish as cos(angle) approaches one
    rotate the wood by the opposite angle
```

For **Taste it**, we lift the selected bowl and grow the radius of a second circle. Eight ingredient cutouts make one turn before the radius collapses and the bowl returns.

### Turn a page

A sticky board holds its place while the visitor scrolls through a taller section. Each index button converts the chapter number back into a scroll position. That lets a visitor click a tab, then reverse direction with the wheel.

```text
progress = clamp((scroll top − section top) / available travel, 0, 1)
page = progress × (chapter count − 1)
index = floor(page)
turn = smooth the middle 74% of the fractional page

when turning
    show the next sheet flat underneath
    rotate the current sheet around its top by −178° × turn
    use sin(π × turn) for the corner curl and shadow
when settled
    show only the chosen sheet
    remove the transform entirely
```

The drinks shelf uses the same scroll fraction. Each card’s distance from the selected drink determines its height, angle and scale. A little scroll velocity leans the arc. The ribbon of names travels on a separate SVG layer.

## Measure the whole scroll

We ran a local Python server and opened a fresh headless Chromium page at each size. We skipped the intro, waited 2.1 seconds, then scrolled the full document over eight seconds. We counted animation frames and summed navigation and resource `encodedBodySize` entries, allowing another 1.6 seconds for pending downloads. Each column below reports a single pass in normal browsing mode. MB are decimal.

| Viewport | Initial MB | Full scroll MB | Average frames per second |
| --- | ---: | ---: | ---: |
| 1440 × 810, first pass | 1.558 | 3.539 | 24.6 |
| 1440 × 810, final | 1.344 | 3.274 | 49.5 |
| 390 × 844, first pass | 1.427 | 3.408 | 57.4 |
| 390 × 844, final | 1.114 | 2.935 | 59.7 |

We moved the grain into each scene, delayed offscreen dishes and garnishes, and trimmed the image preload margin to 120 pixels. The browser decodes the large image before swapping the preview. We also moved steam as a group and reused one soft canvas sprite for the fire. The frame loop reads cached section positions and skips offscreen scenes.

The desktop run still fell short of 60 fps. These are headless viewport measurements. Actual phones and laptops need separate testing. The complete runtime files take **5,052,351 bytes** including both sizes of every image. A reel uses the large files and skips the previews. The largest WebP is 191,066 bytes.

## Film a pass

Start the [local server](README.md#run-it-locally). Set a Playwright page to 1440 × 810 or 390 × 866, with motion enabled. Install the clock before navigation. Use the same calendar date, seed and sequence of scroll positions for each take. The calendar uses local dates. Movement uses elapsed browser time.

```js
// Start with a fresh Playwright page.
await page.clock.install({ time: new Date('2026-12-17T12:00:00') })
await page.clock.pauseAt(new Date('2026-12-17T12:01:00'))
await page.goto('http://127.0.0.1:8000/?reel=1&seed=7')
await page.waitForFunction(() => window.__siteReady === true)

let elapsed = 0
for (let frame = 0; frame < 150; frame++) {
  const next = Math.round(frame * 1000 / 30)
  if (next > elapsed) await page.clock.runFor(next - elapsed)
  elapsed = next
  await page.screenshot({ path: 'hero-' + String(frame).padStart(4, '0') + '.png' })
}
```

This records five seconds at 30 frames per second. The table advances every 2.4 seconds and tastes every second bowl. Continue by scrolling to `#tray` and holding for seven seconds. Five dishes arrive 1.2 seconds apart. Sweep through the entire travel of `#drinks` and `#menu` in small scroll increments. Hold on the kitchen and the night photos for four seconds each to catch a ticket or card coming forward. Leave three seconds for an offer to tear and six for the pass to fill and stamp. The demo uses “Guest” and a placeholder phone number.

## Want one for your restaurant?

Tell NowayTech which dish should take the first spin.

[WhatsApp +91 82480 54671](https://wa.me/918248054671?text=Hi%20NowayTech%2C%20I%20saw%20Ember%20%26%20Broth.%20I%20want%20a%20website%20like%20this%20for%20my%20restaurant.) · [Instagram @heynowaytech](https://www.instagram.com/heynowaytech/) · [nowaytech.com](https://nowaytech.com)
