# ufo-game

A browser game in Angular: steer a missile and shoot down the UFOs before the clock runs out.
Built for the web front-end course of the Master's in Web Engineering at UPM.

- Arrow keys move, space fires
- Number of UFOs and game length are set in Preferences
- Register, sign in (JWT) and see the records table

## Run it

```bash
npm install
npm start          # http://localhost:4200
```

Accounts and records use the course server at `fenw.etsisi.upm.es:10000`, so those screens only
work while it is up.

## What I would change

- The game moves DOM elements with timers. A `requestAnimationFrame` loop would be smoother.
- The UFO movement timer is not cleared when you leave the page.
- The server address is repeated in two services instead of living in the environment config.
- The spec files are the ones the CLI generated; the game logic has no real tests.
