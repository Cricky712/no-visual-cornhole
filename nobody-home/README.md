# Dontae's Playhouse

A first-person shooter for phones and computers, set in Brackwater on Halloween 2003. Play against bots or with up to five friends. Contains gore and jump scares.

There are four ways to play, all on the title screen.

## Team matches

Two teams, one on one up to three on three. The first team to the number of kills wins. Bots fill any empty spots.

| Size | First to | Time limit |
| --- | --- | --- |
| 1 v 1 | 10 | 5 minutes |
| 2 v 2 | 25 | 7 minutes |
| 3 v 3 | 40 | 10 minutes |

| Map | Upstairs | Below |
| --- | --- | --- |
| Container Yard | Walkways across the container tops, a two-floor office | Drain tunnels |
| Downtown | Hotel, arcade, shops and a car park, joined by three bridges | Underpass |
| The Fab Shop | Offices, and catwalks over the shop floor | Store rooms |

The small map shows the floor you are on. A triangle is somebody on the floor above or below. Orange stripes are stairs.

Bots can be easy, normal or hard. Pick a main gun, a second weapon and something to throw. A new kit takes effect the next time you respawn. Character powers are off in matches.

| Kills in a row | What you get |
| --- | --- |
| 3 | Radar: shows the enemy on the map |
| 5 | Airstrike: lands where you aim |
| 7 | Sentry gun |

## Evacuation

The city is overrun. Fight from the loading dock to the container yard and get on the last helicopter out.

1. Cross the streets to the safe house. It is a checkpoint: if everybody dies later, the host can restart from there.
2. Cross the yard and start the generator. It powers the landing lights.
3. Hold out until the helicopter lands, and get in.

Pick up guns, ammo, throwables, medkits and pills on the way. You carry one main gun and one sidearm or melee weapon. Each character has a power that charges up, plus a perk. If a friend goes down, stand next to them and use E. Alone, computer teammates come with you.

| Weapons | |
| --- | --- |
| Main | Pump shotgun, combat shotgun, SMG, assault rifle, hunting rifle, Grinder LMG, Boom Tube |
| Second slot | 9mm pistol, chrome 9mm, magnum, fire axe, spiked bat |
| Thrown | Pipe bomb (draws them in, then explodes), molotov, boombox |

| Infected | What it is |
| --- | --- |
| Walkers | Three kinds. They come in crowds |
| Phantasm, Wraith, Riot, Banshee | Special infected. The Riot is armoured in front |
| The Butcher, The Revenant | Bosses |

## Ghost hunt

Clear the streets over seven waves. Everybody carries a laser zapper and a ghost catcher.

1. Hold the zapper on a ghost to drain it. The zapper overheats if you hold it too long.
2. When the ghost turns gold, throw the catcher under it.
3. Between waves, spend the money on upgrades. Candy heals you.

If a friend goes down, stand next to them and use E to get them up. Alone, you get two extra lives. The Hostess comes in the last wave and has to be caught twice.

## Escape the house

The front door has locked and the car in the garage is in pieces.

1. Find seven parts: battery, gas, front wheel, spark plugs, fan belt, the keys and the garage door opener. They are put away in cupboards, with one heavy part on each floor. The keys are in the safe. Half the code is on the phone and half is on the computer.
2. Fit each part to the car, turn on the breaker in the garage, get in and press the opener.
3. The Hostess hunts you. One pistol shot sends her away for about half a minute, and so does holy water. You start with 20 rounds and can carry 100.
4. If she gets you, you are locked in a basement closet with a guard outside. A friend has to kill it to let you out.

## Controls

### Team matches

| Computer | Phone | What it does |
| --- | --- | --- |
| WASD, mouse, Shift | Left thumb, right thumb, Run | Move, look, run |
| Left click, right click | Fire, Aim | Shoot or swing, aim down the sights |
| Space, C | Jump, Crouch | Jump, crouch |
| R | Reload | Reload |
| V or middle click | Melee | Hit somebody close |
| 1, 2 or wheel | Swap | Switch weapon |
| 3 or G | Bomb or Molotov | Throw |
| Q | Streak | Use what your streak earned |
| B | Pause, then Change kit | Change your kit |
| Tab, M | Tap the score, tap the map | Scores, big map |

### Evacuation

| Computer | Phone | What it does |
| --- | --- | --- |
| WASD, mouse, Shift | Left thumb, right thumb, Run | Move, look, run |
| Left click, right click | Fire, Aim | Shoot or swing, aim down the sights |
| Space, C | | Jump, crouch |
| R | Reload | Reload |
| V or middle click | Shove | Push the infected back |
| 1, 2 or wheel | Swap | Switch weapon |
| 3 or G | Throw | Throw what you carry |
| 4, 5 | Heal | Medkit, pills |
| Q | Power | Your character's power |
| E | Use | Pick up, open, help a friend |
| F, M, H | | Flashlight, big map, key list |

### Ghost hunt and escape

| Computer | Phone | Ghost hunt | Escape |
| --- | --- | --- | --- |
| WASD, mouse | Left thumb, right thumb | Move and look | Move and look |
| Shift | Run | Run | Run |
| Space, C | | Jump, crouch | Jump, crouch |
| Left click | Zap / Fire | Hold to zap | Shoot |
| R or middle click | Catch / Splash | Throw the catcher | Holy water |
| E | Use | Doors, candy, help a friend | Take, search, open, hide |
| Right click or F | Light | Flashlight (computer only) | Flashlight |
| Q | Cam | | Camcorder with night vision |
| G | Drop | | Put down a part |
| 1 to 4 | Tap | Buy upgrades between waves | |
| N | Tap | Start the next wave | |
| M | Tap the map | Big map | Big map |
| H | | Show or hide the key list | Show or hide the key list |
| Esc or P | Pause button | Pause | Pause |

## Play

With GitHub Pages on, the game is at `nobody-home/` under the site's address. The folder keeps the game's old name so that shared links still work. To run it on your own computer, start a web server in the repo's top folder (`python3 -m http.server`) and open `http://localhost:8000/nobody-home/`.

## Playing together

Open the party screen from the title, start a party and share the 4-letter code. Up to six can play. The host picks the mode, and the host's device runs the game, so the host has to keep it open. Devices connect straight to each other through PeerJS (`../lib/peerjs.min.js`), the same library Cornhole Legends uses. When the page runs inside Claude it uses Claude's own party room instead.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The whole game: house, city, match maps, sound and party play |
| `crew.js` | The character portraits, made from the drawings in `../people/` |
| `crew/` | The 19 characters as 3D models, wrapped in the same front and back drawings |
| `tex.js` | Wall, floor, cloth and skin textures |
| `ghost.js`, `guard.js` | The Hostess and the Warden |
| `zed.js` | The infected and the bosses |
| `arms.js` | The gloved hands |
| `voice.js` | The voices of the infected |
| `source/` | The scripts that made the textures and models |

## Credits

- Characters: from this repo.
- three.js r160 (MIT), loaded from jsDelivr.
- PeerJS (MIT).
- Fonts from Google Fonts (SIL Open Font License).
- The car, textures, ghosts, gear and sounds are generated by code written for this game.
