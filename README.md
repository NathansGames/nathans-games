# Starstruck Gaming

Games made by Nathan and friends. The home page has a drop-down menu of every game: pick one and press **Play**.

**Play them:** https://nathansgames.github.io/nathans-games/

| Game | Folder | Link |
| --- | --- | --- |
| Coin Quest | `games/coin-quest/` | https://nathansgames.github.io/nathans-games/games/coin-quest/ |
| Adventures of Bob | `games/adventures-of-bob/` | https://nathansgames.github.io/nathans-games/games/adventures-of-bob/ |

## How publishing works

Every time someone pushes to the `main` branch, GitHub builds the site and puts the new version online, about a minute later. The steps are in `.github/workflows/publish.yml`. You can watch them in the repository's **Actions** tab.

## For friends

Friends can make their own games here. Read **[FRIENDS.md](FRIENDS.md)** for how, and send Nathan ideas on the [Issues page](https://github.com/NathansGames/nathans-games/issues) with the **Game idea** form.

## Adding a new game

1. Make a new folder in `games/`, like `games/my-new-game/`, with an `index.html` and the game's code. Copy `games/coin-quest/` to start.
2. Add a line for it in `games.js` (folder, name, and a short sentence about it).
3. Push. The new game shows up in the drop-down menu automatically.

## Working on it

```sh
npm ci
npm run dev
```

Then open http://127.0.0.1:5180/. To help make games, ask Nathan to add you as a collaborator in **Settings → Collaborators**.
