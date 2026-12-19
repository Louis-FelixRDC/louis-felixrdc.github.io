# Louis-Félix Rodrigue-Del Castillo

[Visit my portfolio](https://louis-felixrdc.github.io/)

I built this site to show a few decisions behind my software. You can watch a run of Relic Rush, try the player search from Find Others, or switch accounts in an interactive example of the Ctrl+Eat user API.

| Project | Source | What to look for |
| --- | --- | --- |
| Relic Rush | [JavaScript game](https://github.com/Louis-FelixRDC/relic-rush) | How a 150 ms dash interacts with enemy fire |
| Find Others | [Multiplatform app](https://github.com/Louis-FelixRDC/find-others) | Filtering, identity and undo with duplicate names |
| Ctrl+Eat | [User service](https://github.com/Louis-FelixRDC/ctrleat-user-service) | Account isolation and separate read and write permissions |

The game has its own [playable build](https://louis-felixrdc.github.io/relic-rush/). The other two examples use fictional data in the browser. They run independently of the original Kotlin app and .NET service.

## Run locally

Use Node.js 22 or newer. From the project directory, run `npm ci` and `npm start` to preview the site.

[Eleventy](https://www.11ty.dev/) renders `src/index.njk` with the project list in `src/_data/projects.json`. Run `npm run build` after editing the source. Commit the source and generated `docs/` files together. GitHub Pages publishes [the docs folder on main](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Design and media

The lakeside and campsite share a little traveler in a red scarf. [The landscape script](src/landscape.js) draws the scenery on a pixel grid, caches the background, and animates details like the flag, waterfall, and campfire. It pauses offscreen, respects reduced motion, and switches to a moonlit palette with the theme button.

The featured image uses the [vault illustration from Relic Rush](https://github.com/Louis-FelixRDC/relic-rush/blob/main/assets/images/vault.png).

The illustrations are original pixel art made for this portfolio. The 30-second Find Others walkthrough uses real Compose test captures and fictional players. The one-minute Relic Rush clip shows a complete run with a WebVTT commentary track. See [the game credits](https://github.com/Louis-FelixRDC/relic-rush#credits) for the assets in the recording. DM Sans and IBM Plex Mono are served locally with their license files. I used AI assistance for the portfolio design, code, illustrations, copy and browser checks.
