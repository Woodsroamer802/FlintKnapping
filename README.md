# Flintknapping Floor

A bench game about shaping a stone point. Pick a stone and a tool, set the strike, then time two checks: accuracy and power.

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

1. Choose a stone. Obsidian flakes easily and breaks easily. Quartzite is stubborn.
2. Choose the point to make: Stillbay, Aterian tanged, Levallois, Mousterian, Solutrean laurel-leaf, Clovis, Folsom, Dalton, Cahokia tri-notched, Fishtail, or Freestyle. Freestyle has no dashed outline.
3. Choose a tool. A hammerstone opens the cobble. A pressure flaker finishes the edge. You can change tools at the bench.
4. The first time you sit down, a short tutorial can be skipped. After that it stays out of the way.
5. Tap the edge of the stone to place a circle with a dot in its center. The strike starts on its own. Tap when the red dot covers the center spot. That sets accuracy.
6. A square slides along a bar. Tap when it sits on the colored band. That sets power.
7. With the pressure flaker, the bar returns for flake length. Tap while the square is on that band. A short tap leaves a short flake. A late tap lets the flake run long.
8. The dashed outline is the point you are working toward, except in Freestyle. As the piece gets closer to finished, the red dot moves faster and the colored band gets smaller. Pressure flaking slows the dot by another 30% and leaves narrow scars.

A clean strike needs both checks, and pressure flaking also needs the length check. A light blow leaves a step. A heavy blow can hinge, overshoot the line, or break the stone.

When the piece is far enough along, use the check mark to set the point down and grade it.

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
