# Aix 4000

A small browser beat ’em up set on a stylized Cours Mirabeau. The level starts at the Fontaine de la Rotonde and continues beyond the statue of Roi René after three waves. The game uses Phaser 4 and Vite. Its art is drawn in code.

Along the way are unique stylized storefronts for Apple Store, Monoprix, Piadina, Sully, Brulerie, Armurerie, the fire-damaged Les Deux Garçons, Bloc Session, Yelloworking, and the larger Cintra restaurant.

## Play locally

```sh
npm install
npm run dev
```

Open the address printed by Vite. Use **WASD** or **arrow keys** to move, **J** or **Space** to punch, and **K** to jump. Three quick punches make a heavier finishing hit. Pick up the single glowing Calisson behind the final wave to restore 25 health and strengthen punches for 10 seconds. Beers along the route slow your movement for eight seconds; the HUD shows when the effect wears off. Watch for the elegant older ladies with handbag strikes in the later waves. Touch controls appear on smaller or touch screens.

Choose one of four difficulty levels on the title screen with **1–4** or by touching a level: Facile, Normal, Difficile, or Extrême. Normal keeps the original balance. Higher levels add enemies and increase their health, speed, damage, and attack frequency; Extrême also starts you with only 70 health. The selected level stays active when you retry.

Choose John (diving suit), Cédric (bonnet and dancing), or Thomas (muscular) on the title or retry screen by tapping a card or using **Q/E**. Press **F** or the Full Screen button to expand the game; press **Esc**, **F**, or the close button to leave full screen mode.

Later waves have more enemies. Some circle behind you, and wounded enemies turn red, move faster, and attack more often. Keep moving and use jumps to avoid their attacks.

Birds fly over the Cours and drop droppings onto the street. Watch the landing shadow and move or jump clear; a direct hit costs health. Diablines travel along the upper lane and hurt on contact, so dodge or jump over them. The Rotonde, smaller fountains, and Roi René statue can be walked around.

The supplied *Place au soleil* MIDI plays when you start the game. Press **M** or use the **Music** button to mute or play it.

Run `npm run build` to create a production build in `dist/`.

## Project layout

- `src/main.js` starts Phaser.
- `src/game/model.js` holds level data, enemy stats, and testable game rules.
- `src/game/Input.js` handles keyboard and touch controls.
- `src/game/audio/MidiScore.js` reads the bundled MIDI; `MidiMusic.js` plays it and provides sound effects.
- `src/game/BrawlScene.js` runs the game and coordinates the other modules.
- `src/game/render/` draws the Cours, characters, and pickups.

Run `npm test` for the rules that govern pickups, combat damage, enemy setup, and the finish condition.

Add new waves and enemy stats in `model.js`, then add the enemy's appearance in `render/ActorArt.js`. New scenery belongs in `render/BackdropArt.js`; input changes belong in `Input.js`.
