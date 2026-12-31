# Gió hoa đăng (Lantern Wind): game design document

**Genre:** one-gesture sliding puzzle · **Platform:** mobile web, portrait · **Session:** short levels, one mechanic at a time · **Status:** playable prototype, 12 levels

## Core idea

Swipe to call the wind. *Every* lantern drifts at once until something stops it. Bring each lantern to the dock of its colour. The puzzle is that one gesture moves everything: a good wind for one lantern may be a bad wind for another.

## Rules

| Element | Behaviour | Design role |
|---|---|---|
| Lantern | Slides until blocked by an edge, a rock or another lantern | The player controls all of them with one input |
| Rock | Blocks movement | Creates stopping points |
| Dock | Catches its own colour, then the lantern stays and blocks others; other colours pass over | Makes the *order* of arrival matter |
| Lotus leaf | Stops a lantern for one turn | Puts two lanterns out of step |
| Whirlpool | Sinks a lantern | Adds risk; undo removes the punishment |

## Level structure

Levels come in groups of three: teach the mechanic, combine it, then test it. The fewest-moves count drops when a new mechanic appears (levels 4, 7, 10), so the player learns one hard thing at a time.

| # | Level | Fewest moves | Shortest solutions | Positions | Dead ends | Sinking moves | Random bot wins |
|---|---|---|---|---|---|---|---|
| 1 | First wind | 2 | 2 | 4 | 0.0% | 0.0% | 88.1% |
| 2 | The rock | 3 | 1 | 16 | 0.0% | 0.0% | 39.9% |
| 3 | The long way | 5 | 1 | 22 | 0.0% | 0.0% | 29.2% |
| 4 | Two lanterns | 3 | 1 | 80 | 0.0% | 0.0% | 20.5% |
| 5 | In line | 5 | 1 | 88 | 0.0% | 0.0% | 21.5% |
| 6 | Narrow dock | 7 | 1 | 82 | 0.0% | 0.0% | 7.8% |
| 7 | Lotus leaf | 5 | 1 | 18 | 0.0% | 0.0% | 26.7% |
| 8 | Lotus pond | 6 | 1 | 137 | 0.0% | 0.0% | 21.4% |
| 9 | Off beat | 9 | 2 | 237 | 0.0% | 0.0% | 4.5% |
| 10 | Whirlpool | 4 | 1 | 17 | 0.0% | 17.8% | 9.3% |
| 11 | Fast water | 7 | 1 | 58 | 3.4% | 9.7% | 9.3% |
| 12 | Full moon | 8 | 1 | 81 | 0.0% | 18.1% | 1.8% |

*Fewest moves, solutions and positions are exact (full search). "Random bot wins" is a bot swiping at random with three times the fewest moves (2,000 runs). These are bot numbers, not player data.*

What the numbers say:
- Level 9 needs more moves than level 12, but the bot wins level 12 less often. Move count alone does not describe difficulty.
- Levels 10 and 11 are equal for the bot (9.3%) although their move counts are 4 and 7. Playtests should check whether level 10 feels too harsh as an introduction to whirlpools.
- Dead ends are almost absent, so a stuck player can always recover without restarting.

## Player-friendly choices

- Unlimited undo, including after sinking. Failure should cost a thought, not a restart.
- Hints give the next move only, and say so when no solution is left.
- Each colour also has its own shape, for colour-blind players.
- Stars compare moves with the solver's best: 3 stars at the minimum, 2 within two moves, 1 for any win.

## Playtest plan

The Data tab logs attempts, wins, moves, time, undos and hints per level on the device, with CSV export.

| Question | Signal | Change if true |
|---|---|---|
| Where do players stop? | Level with many attempts and few wins | Add an easier level before it |
| Is a mechanic unclear? | High undos on its first level (4, 7, 10) | Simplify that level |
| Is a level only trial and error? | Many moves, few hints, long time | Reduce positions or add a rock as a landmark |

**Results:** no playtest has been run yet.

## Not in this version

Sound, monetisation, live retention data and a Unity build. The rules are separate from the screen (`src/core.ts`) and levels are plain text, so both can be ported to C#.
