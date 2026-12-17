# Aix 4000

A small browser beat ’em up set on a stylized Cours Mirabeau. The level starts at the Fontaine de la Rotonde and ends beyond the statue of Roi René after five waves. The game uses Phaser 4 and Vite. Its art is drawn in code.

Along the way are unique stylized storefronts for Apple Store, Monoprix, Piadina, Sully, Brulerie, Armurerie, the fire-damaged Les Deux Garçons, Bloc Session, Yelloworking, the larger Cintra restaurant, Le Pacha kebab, Bar des PTT, and Chez Gilles hairdresser.

## Play locally

```sh
npm install
npm run dev
```

Open the address printed by Vite. Use the four keys in the **WASD** positions (**ZQSD** on AZERTY) or **arrow keys** to move, **J** or **Space** to punch, and **K** to jump. The keyboard reminder shows your layout when the browser provides it; otherwise it shows both common movement layouts and updates keys as you press them. Letter shortcuts follow the printed keys on your keyboard. Three quick punches make a heavier finishing hit. Pick up glowing Calissons along the route to restore 25 health and strengthen punches for 10 seconds. Beers along the route slow your movement for eight seconds; the HUD shows when the effect wears off. Watch for the elegant older ladies with handbag strikes in the later waves. Touch controls appear on smaller or touch screens.

Choose one of four difficulty levels on the title screen with **1–4** or by touching a level: Facile, Normal, Difficile, or Extrême. Normal keeps the original balance. Higher levels add enemies and increase their health, speed, damage, and attack frequency; Extrême also starts you with only 70 health. The selected level stays active when you retry.

Choose Jo (bald, in a full medical outfit), Cédric (green bonnet and dancing), Thomas (muscular, wearing shorts without a belt), John (diving suit), or Tom (bald with a moustache and green shoes) on the title or retry screen by tapping a card or using **Q/E**. The cards show head portraits drawn from the same character art as the game. Press **F** or the Full Screen button to expand the game; press **Esc**, **F**, or the close button to leave full screen mode.

After the final stretch, Aix's mayor walks in to meet the player and applauds. Press **J** or **Space** after she arrives to open the victory panel; the panel does not show the mayor.

Fight through five waves. Drunk enemies carry beer mugs, and later waves include a large rich man with a dollar on his suit. Some circle behind you, and wounded enemies turn red, move faster, and attack more often. Keep moving and use jumps to avoid their attacks.

Birds fly over the Cours and drop droppings onto the street. Watch the landing shadow and move or jump clear; a direct hit costs health. Diablines travel along the upper lane and hurt on contact, so dodge, jump, punch, or shoot them. A punch or shot stops a Diabline temporarily. More Calissons restore health along the extended route. The Rotonde and smaller fountains can be walked around; Roi René stands at the end, after all five waves.

The supplied *Fly Me to the Moon* MP3 plays and loops when you start the game. Press **M** or use the **Music** button to pause or resume it.

Run `npm run build` to create a production build in `dist/`.
The number in `VERSION` appears beside the keyboard reminders below the game.

## Project layout

- `src/main.js` starts Phaser.
- `src/game/model.js` holds level data, enemy stats, and testable game rules.
- `src/game/Input.js` handles keyboard and touch controls.
- `src/game/audio/GameAudio.js` plays the bundled MP3 and provides sound effects.
- `src/game/BrawlScene.js` runs the game and coordinates the other modules.
- `src/game/render/` draws the Cours, characters, and pickups.

Run `npm test` for the rules that govern pickups, combat damage, enemy setup, and the finish condition.

Add new waves and enemy stats in `model.js`, then add the enemy's appearance in `render/ActorArt.js`. New scenery belongs in `render/BackdropArt.js`; input changes belong in `Input.js`.
