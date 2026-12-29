# jiidusoft

Free browser games by JP Hakoluoto (Jiidu), a game and software developer who values Linux, the open source world and the games of the 90s.

👉 **[Play the games](https://jiidu.github.io/games/)**

💾 See also: **[jiidusoft software](https://jiidu.github.io/software/)** ([source](https://github.com/jiidu/software))

## Games

| Game | Description | Source |
| --- | --- | --- |
| [Sisu Rally](https://sisurally.net) | Finnish rally through forest stages | [jiidu/sisurally](https://github.com/jiidu/sisurally) |
| [LibreWild](https://librewild.org) | An open source nature quiz with real photos and recordings | [jiidu/librewild](https://github.com/jiidu/librewild) |
| [Arkeol](https://jiidu.github.io/arkeol/) | An archaeology game inspired by Spelunky and Minecraft | [jiidu/arkeol](https://github.com/jiidu/arkeol) |
| [LokiChess](https://lokichess.com) | Chess with a few twists, with Stockfish analysis | [jiidu/lokichess](https://github.com/jiidu/lokichess) |
| [NetHack 4D](https://jiidu.github.io/nethack-4d/) | NetHack in 3D, on its way to real time. Early work in progress | [jiidu/nethack-4d](https://github.com/jiidu/nethack-4d) |
| [GnuHL](https://jiidu.github.io/gnuhl/) | Slow, heavy 2-on-2 open source hockey with pixel art. Early prototype | [jiidu/gnuhl](https://github.com/jiidu/gnuhl) |
| [Spotti](https://jiidu.github.io/spotti/) | 3D skateboarding on one spot: ten stairs, a handrail and replays | [jiidu/spotti](https://github.com/jiidu/spotti) |
| [ReTux-web](https://jiidu.github.io/retux-web/) | The open source penguin platformer by The Diligent Circle, ported to the browser | [jiidu/retux-web](https://github.com/jiidu/retux-web) |

The `software` folder on the desktop leads to [the software page](https://jiidu.github.io/software/).

## About this repository

This repository holds the page that lists the games. It is a single static page with no build step: open `index.html` in a browser to see it.

The theme (dark or light) and the memory of the choices are in `js/settings.js`, and the wallpapers are drawn in `js/wallpaper.js`. Both files are the same in [jiidu/software](https://github.com/jiidu/software), so copy a change there too. To add one, write a function that draws it and add it to the `WALLPAPERS` list.

To add a game, copy one `<article>` block in `index.html`, edit it, and put a 16:10 screenshot in `img/`. Add the game to the structured data and the descriptions in `<head>` too, and update the date in `sitemap.xml`.

## Contributing

Ideas, code and media are all welcome! I make my projects in the hope that others will enjoy them and find them useful too, so feel free to join in. See [CONTRIBUTING.md](CONTRIBUTING.md) to get started.

## License

Copyright (C) 2026 JP Hakoluoto. The code of this page is free software, released under the [GNU General Public License version 3](LICENSE) or any later version.

The screenshots in `img/` show the listed games and follow the licenses of those games.
