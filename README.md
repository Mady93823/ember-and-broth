# Ember & Broth

Spin a table of ramen, put dinner on a tray and bring the bill to a harbour-side reservation pass, all on one page.

![Tonkotsu ramen on the lazy susan in front of an illustrated harbour](screenshots/top-desktop.jpg)

Ember & Broth is a fictional ramen, robata and cocktail bar by [NowayTech](https://nowaytech.com). This is a front-end demo. The order and reservation live in the current tab. A reload clears them. The page sends no form data and takes no payments.

[Read the build guide](GUIDE.md) · [See the image prompts](IMAGE-PROMPTS.md) · [Browse the screenshots](screenshots/)

## Run it locally

```sh
git clone https://github.com/Mady93823/ember-and-broth.git
cd ember-and-broth
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the restaurant](http://127.0.0.1:8000/). You can also run `npx serve .` and open the address it prints. There is no build step.

Press a key or tap to skip the intro. Drag the table or use the arrow keys, then choose **Taste it**. Try adding the same dish twice. The receipt updates the quantity, and the minus button removes one serving. Choose **Add to my reservation** to carry the order to the pass. Use fictional details to try the final stamp.

### Film a reel

Open [reel mode with a fixed seed](http://127.0.0.1:8000/?reel=1&seed=7). The parameters work together.

| Parameter | Effect |
| --- | --- |
| `reel=1` | Skips the intro, decodes the full images, waits for the fonts and runs the demo as each scene comes into view. |
| `seed=<n>` | Sets the particle sequence. Reuse the same integer for matching takes. The default is 1729. |

Wait for `window.__siteReady === true` before recording. Scroll through the drinks and menu sections to drive their motion. Hold on the tray for seven seconds and the booking card for six. Reduced motion disables autoplay. The [filming guide](GUIDE.md#film-a-pass) includes a frame-stepping example.

## How it's made

- **One data file.** [data.js](data.js) holds the food, drinks, prices, events, hours and seating. Change a dish price there and the hero, menu and receipt all use it.
- **One browser page.** [index.html](index.html) supplies the structure. [style.css](style.css) lays it out with responsive grids, sticky sections and local fonts. [app.js](app.js) handles the controls and animation in vanilla JavaScript.
- **The lazy susan.** Each bowl has a position on a circle. Sine and cosine move the bowl across the table and change its size. The wood turns separately so the food stays upright. A second, smaller circle carries the garnishes.
- **The menu board.** Each chapter pivots around its top edge. The next page lies underneath while the outgoing page lifts. At rest the browser draws flat text without a 3D transform.
- **The drinks arc and ribbon.** The distance from the centre determines each card’s height, angle and size. A string of drink names follows a wave drawn with an SVG text path behind the cards.
- **Heat and steam.** The canvas draws one soft glow many times at different sizes. The same sprite makes the first ember, floating sparks and long flickers at the grill. Blurred SVG curves rise above the bowl and stockpot.

## Screenshots

Each link opens a full-size capture. The laptop viewport is 1440 × 810 and the phone viewport is 390 × 844.

| Section | Laptop | Phone |
| --- | --- | --- |
| Lighting the grill | [View laptop](screenshots/intro-desktop.jpg) | [View phone](screenshots/intro-phone.jpg) |
| The lazy susan | [View laptop](screenshots/top-desktop.jpg) | [View phone](screenshots/top-phone.jpg) |
| Build your tray | [View laptop](screenshots/tray-desktop.jpg) | [View phone](screenshots/tray-phone.jpg) |
| Behind the bar | [View laptop](screenshots/drinks-desktop.jpg) | [View phone](screenshots/drinks-phone.jpg) |
| The kitchen | [View laptop](screenshots/kitchen-desktop.jpg) | [View phone](screenshots/kitchen-phone.jpg) |
| Lift the board | [View laptop](screenshots/menu-desktop.jpg) | [View phone](screenshots/menu-phone.jpg) |
| Inside Ember & Broth | [View laptop](screenshots/inside-desktop.jpg) | [View phone](screenshots/inside-phone.jpg) |
| Charcoal and broth | [View laptop](screenshots/stations-desktop.jpg) | [View phone](screenshots/stations-phone.jpg) |
| Today’s tickets | [View laptop](screenshots/offers-desktop.jpg) | [View phone](screenshots/offers-phone.jpg) |
| Every night has a flavour | [View laptop](screenshots/nights-desktop.jpg) | [View phone](screenshots/nights-phone.jpg) |
| Reserve a table | [View laptop](screenshots/book-desktop.jpg) | [View phone](screenshots/book-phone.jpg) |
| NowayTech | [View laptop](screenshots/nowaytech-desktop.jpg) | [View phone](screenshots/nowaytech-phone.jpg) |
| Footer | [View laptop](screenshots/footer-desktop.jpg) | [View phone](screenshots/footer-phone.jpg) |

## The prompts we used

We started with a fictional harbour restaurant, a cream paper surface, indigo shadows and orange accents. We used these short directions to build and review each scene. The [complete generation prompts](IMAGE-PROMPTS.md) cover every photo, cutout and illustration.

- **Lighting the grill** — Light a single ember, trace the bowl in orange and let sparks rise. Give the visitor a way to skip the reveal.
- **The lazy susan** — Set eight dishes on a dark wooden wheel against an illustrated harbour. Snap the nearest bowl into place after a drag. On Taste it, lift the dish and orbit its garnishes once.
- **Build your tray** — Print a torn paper receipt beside a six-slot tray. Stamp repeat orders with their quantity and carry the total to the pass.
- **Behind the bar** — Arrange eight cocktails on a curving shelf. Scroll them past the centre, change the handwritten word above them and move a ribbon of names behind them.
- **The kitchen** — Push slowly into the fire. Hang four dinner combinations on a rail, with prices, savings and a description on each ticket.
- **Lift the board** — Bind six chapters along the top edge. Turn the pages upward as the visitor scrolls and let them jump straight to dessert with a tab.
- **Inside Ember & Broth** — Cut eight room photos into slanted panels. Straighten the selected one. On phones, stack the panels and follow the centre of the screen.
- **Charcoal and broth** — Draw a diagonal line through the grill and stockpot. Let a guest pull the handle to trade sparks for steam.
- **Today’s tickets** — Stack three offers with perforated ends. Let a swipe or a button tear away the top offer.
- **Every night has a flavour** — Clip six photos to a string of lights. Pause the line when a guest picks a photo and unfold the event details beneath it.
- **Reserve a table** — Offer ten dates, six arrival times and four seats. Update a boarding pass as the guest chooses. Validate locally and stamp the pass over the barcode.
- **NowayTech** — Put the studio invitation on an indigo card with a tilted MENU sticker. Open a prefilled WhatsApp chat from the orange button.
- **Footer** — Finish with opening hours, navigation and the fictional restaurant disclaimer.

## License

The code is under the [MIT License](LICENSE). The generated artwork in `assets/img/` and its appearances in screenshots are for this demo only. The [font files](assets/fonts/) have their own licenses.

## Want one for your restaurant?

Tell NowayTech which dish should take the first spin.

[WhatsApp +91 82480 54671](https://wa.me/918248054671?text=Hi%20NowayTech%2C%20I%20saw%20Ember%20%26%20Broth.%20I%20want%20a%20website%20like%20this%20for%20my%20restaurant.) · [Instagram @heynowaytech](https://www.instagram.com/heynowaytech/) · [nowaytech.com](https://nowaytech.com)
