# Flintknapping Floor

A bench game about shaping a stone point. Pick a stone and a tool, set the strike, then time two checks: accuracy and power.

A grading portfolio is in `portfolio/`. Open `portfolio/index.html` to see the screens. To have Gemini grade the game, paste `portfolio/GEMINI.md` into Gemini and attach the pictures in `portfolio/images`.

## Open in Xcode

1. On a Mac, clone this repository.
2. Open `FlintKnapping.xcodeproj` in Xcode. Open the project file, not just the folder.
3. Choose an iPhone simulator, or a connected iPhone.
4. If you use a physical iPhone, select the FlintKnapping target, open Signing & Capabilities, and choose your Team.
5. Press Run.

The iOS app already includes the built game, so you can run it from Xcode without installing Node. After changing the game code, rebuild the bundled copy with:

```bash
npm install
npm run build:ios
```

Then run the app from Xcode again.

## Play

1. At the quarry, tap a stone on the hide. The stone's info pops up, including its price with a clamshell. The left arrowhead closes it, and the right arrowhead uses that stone. Quartzite is free. Flint costs 10, Flint Ridge chert 16, Edwards chert 24, jasper 40, and obsidian 70. Obsidian flakes easily and breaks easily. Quartzite is stubborn.
2. In the woodland, tap the campfire to heat treat the stone, then tap the cobble or the spall. Spalls cost 20 for quartzite, 24 for flint, 26 for Flint Ridge chert, 30 for Edwards chert, 36 for jasper, and 50 for obsidian. Heat treating costs 16 for quartzite and flint, 18 for Flint Ridge chert, 20 for Edwards chert, and 24 for jasper. Obsidian is not heat treated. Heat changes the look and the flaking. Flint goes from dull and chalky to glossy and waxy, darkens with a pink-blue tint, and throws longer flakes. Flint Ridge turns pink and glossy. Edwards chert goes from flat tan to slick purple-rose and flakes crisply. Jasper goes from matte brown to porcelain red and stops hinging as readily. Quartzite goes from sugary grain to a smoother pink face and answers the strike more readily. A spall is a random irregular flake, a little larger than the point and never more than half again as large. A spall is used when you make a named point. Leave the fire unlit to keep the stone raw.
3. On the sheep skin, tap a point example: Stillbay, Aterian tanged, Levallois, Mousterian, Solutrean laurel-leaf, Clovis, Folsom, Dalton, Cahokia tri-notched, Fishtail, or Freestyle. The point's info pops up. The left arrowhead closes it, and the right arrowhead uses that point. Freestyle has no dashed outline. A finished freestyle piece can be read as a teardrop, leaf, crescent, fish, bird, turtle, or bear, including shapes that are not left-right symmetric.
4. Look into the tool pouch and tap a hammerstone, antler bopper, copper bopper, antler tine, or notching tool. The notching tool is a wooden dowel with a small horseshoe nail in the end. The tool's info pops up. The right arrowhead uses that tool. Then choose Easy, Moderate, or Expert. Each difficulty is written on a small white fur, and the three furs rest on a deer skin. Each new stone asks for that choice again. A game already underway keeps the difficulty chosen for that stone. A hammerstone opens the cobble. An antler tine finishes the edge by pressure. The notching tool uses that same pressure timing and cuts a notch as wide as a pressure flake. At the bench, the leather pouch opens the tools again.
5. Easy doubles the red band and shrinks the green band by 20%. On Easy and Moderate the ball is 25% slower and the bar is 15% faster. Moderate is also 15% faster overall, with the green band smaller than Easy and the red band doubled. Expert hides the center dot and turns the bar into a taper, weak and small on the left, strong and large on the right, with no marked place to aim. On Expert, a miss under about 8% can still come away clean. A miss from about 8% up to 20% leaves a major flaw, and that section's hit zone shrinks by 5%. A miss of 20% leaves a hinge fracture, a bad flake length, or an overshot flake. A miss over 35% breaks the point once it is within 15% of finished. Earlier than that, a miss over 35% still leaves the 20% mistake.
6. The first time you sit down, a short tutorial can be skipped. After that it stays out of the way. Settings, in the left corner of the quarry, holds a noise volume slider and a button to turn noise off.
7. Tap the edge of the stone to place a circle. On Easy and Moderate the circle has a dot in its center. An arrow swings along the outside of the circle, coming in from outside the stone. Where the arrow points when you tap the circle a second time is the direction the flake will travel.
8. After that second tap, a red ball slides up and down the arrow. On Easy and Moderate, tap when the ball covers the center spot. On Expert the center spot is hidden, so judge when the ball is in the middle. That sets accuracy.
9. On Easy and Moderate, a square slides along a bar with a green center, yellow on either side, and red at the ends. On Easy, green is 20% of the bar, yellow 60%, and red 20%. Tap in the green for a clean strike. Yellow leaves a step fracture, and the green band shrinks at that spot until the step is struck off. While a step is there, yellow takes 75% of the bar. Red can break the point. On Expert the bar is a plain taper with no colored aim spot.
10. With the antler tine, the bar returns for flake length. With the notching tool, that same bar sets how much the nail cuts out, up to three times the pressure-flake width. On Easy and Moderate that bar uses the same green, yellow, and red bands. On Expert it is the same tapered bar, with no marked place to aim.
11. The dashed outline is the point you are working toward, except in Freestyle. As the piece gets closer to finished, the arrow swings faster and the ball slides faster. The antler tine and the notching tool slow the ball by another 30% and leave narrow scars. A notch can cut inside the dashed outline, and that notch does not count as an overcut.

A clean strike needs the ball near the center and the square in the green. The antler tine also needs the length square in the green. The notching tool needs that second square in the green as well.

Each strike plays a sound cut from a real knapping recording. On iPhone the sounds play even when the Ring/Silent switch is on. Turn the volume up if the strikes are quiet. After pulling this change, run the app from Xcode again so the bundled game includes the sound files. The hammerstone is a glassy clack. The antler bopper and copper bopper are a duller clack and thud. The antler tine is a short hollow click. The notching tool is a short metal tick. The recording is Video S1 from Uomini and Meyer, PLOS ONE, 2013, DOI 10.1371/journal.pone.0072693, used under Creative Commons Attribution 3.0. The clips were trimmed and filtered for each tool.

When the piece is far enough along, use the check mark to set the point down and grade it. Grading is strict: leftover stone, overcuts, uneven edges, thickness, and flaws all pull the score down. Easy uses the full penalty. Moderate eases those penalties, and Expert eases them further, so the same piece grades higher on a harder difficulty. A perfect score on a cobble needs the hammerstone, the antler tine, and either the antler bopper or the copper bopper. A spall does not need the hammerstone. A perfect score on a spall needs one bopper and the antler tine. Freestyle grading compares the finished outline with a teardrop, leaf, crescent, fish, bird, turtle, and bear. The check can turn or flip the piece, so a bear or other uneven outline can still match. A closer match raises the grade. A plain round blank does not match those outlines. Sell a finished point for shells. At a grade of 90 on quartzite, Mousterian sells for 15, Levallois 19, Stillbay 26, Aterian 31, Clovis 36, Dalton 43, Folsom 49, Fishtail 58, Cahokia 64, and Solutrean 72. Flint raises that sale by 10%, Flint Ridge by 20%, Edwards chert by 35%, jasper by 55%, and obsidian by 80%. Quartzite keeps the base sale. A freestyle piece sells from 1 shell up to 144 on quartzite, twice the Solutrean price, according to the finished outline and the grade. A plain unmatched piece stays at the low end. A close bear or turtle sits near the top. The same stone markup then applies. On Easy the grade moves the price by up to 7% either way. Moderate moves it by up to 10%, and Expert by up to 20%. A finished point can also be sold for double by watching a test ad. A broken piece can be saved by watching a test ad. Easy and Moderate saves have no price penalty. An Expert save cuts that point's sale price by 25%, and the game warns you before the ad. A saved broken point cannot use the double-shell ad. The purse is kept on this device. If you close the app during a game, the piece is saved and comes back when you open it again. Leaving the bench on purpose starts a new stone.

Every page except the bench shows a banner ad. After 3 to 5 minutes of knapping, a full-screen ad waits until that game is finished. The iPhone app uses your AdMob app ID and Google's test ad units only, so every request returns a test ad. The browser preview still shows the drawn test-ad placeholders, because AdMob runs in the iPhone app. A real AdMob banner is 50 points tall. `GoogleMobileAds.xcframework` and `UserMessagingPlatform.xcframework` (Google Mobile Ads SDK 13.13.0) are included in `FlintKnapping/Frameworks` and wired into `FlintKnapping.xcodeproj` with Embed & Sign, `/usr/lib/swift`, and `-ObjC`. Open `FlintKnapping.xcodeproj` in Xcode and run the app with a network connection for the test ads.

## iPhone

Open the game in Safari. Tap Share, then Add to Home Screen. From the Home Screen it opens full screen and plays with taps.

## Run locally

```bash
npm install
npm run dev
```

The dev server listens on [http://127.0.0.1:4721](http://127.0.0.1:4721).

```bash
npm run build
npm run preview
```
