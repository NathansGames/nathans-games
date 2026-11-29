# Coin Quest

A starter game by Nathan and friends. Move the hero with the arrow keys or WASD, collect coins, and dodge the bouncing slimes. Every 5 coins, another slime joins in.

**Play it:** https://nathansgames.github.io/nathans-games/

## How publishing works

Every time someone pushes to the `main` branch, GitHub builds the game and puts the new version online at the link above, about a minute later. The steps are in `.github/workflows/publish.yml`. You can watch them in the repository's **Actions** tab.

## Working on it

```sh
npm ci
npm run dev
```

Then open http://127.0.0.1:5180/. Easy-to-change numbers (speeds, lives, how often slimes join) are at the top of `src/main.js`.

To help make the game, ask Nathan to add you as a collaborator in **Settings → Collaborators**.
