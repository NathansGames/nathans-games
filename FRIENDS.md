# Making your own game on Starstruck Gaming

Welcome! Nathan's friends can make their own games here. Your game is yours: you design it, you change it whenever you want, and it goes online by itself every time you push.

## The house rules

- **Your folder is yours.** Make your game in your own folder, like `games/ethans-game/`. Change anything you want in it, any time, without asking.
- **Other people's folders are theirs.** Don't change someone else's game. If you have an idea for it, send it as an idea (see below).
- **The home page and `games.js` are shared.** Only add or change the line for your own game.

## Getting set up (once)

1. Get a GitHub account, with a parent's help if you need it. GitHub is for ages 13 and up.
2. Tell Nathan your GitHub username. He'll add you, and you'll get an email from GitHub with an invitation. Accept it.
3. Get the project on your computer:

   ```sh
   git clone https://github.com/NathansGames/nathans-games.git
   cd nathans-games
   npm ci
   npm run dev
   ```

   Then open http://127.0.0.1:5180/ to see Starstruck Gaming on your own computer.

## Making a new game

1. **Make your folder.** Copy `games/coin-quest/` to a new folder with your game's name, like `games/space-race/`. It already has an `index.html` and a `main.js` you can change.
2. **Add it to the drop-down.** In `games.js`, add one line for your game:

   ```js
   {
     folder: 'space-race',
     name: 'Space Race',
     by: 'Ethan',
     about: 'Fly through the asteroids and grab the fuel.',
   },
   ```

3. **Try it.** With `npm run dev` running, open http://127.0.0.1:5180/games/space-race/.
4. **Put it online.** Save your work and push it:

   ```sh
   git add games/space-race games.js
   git commit -m "Add Space Race"
   git pull --rebase
   git push
   ```

   About a minute later it's live at `https://nathansgames.github.io/nathans-games/games/space-race/`, and it's in the drop-down on the home page.

If you have an AI helper like Claude, you can ask it to do these steps for you. Just show it this page.

## Sending Nathan an idea

Have an idea for one of Nathan's games, or for the site? Go to https://github.com/NathansGames/nathans-games/issues, press **New issue**, and pick **Game idea**. Nathan reads them and picks the ones he wants to build.
