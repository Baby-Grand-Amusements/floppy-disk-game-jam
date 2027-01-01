<p align="center"><a href="https://baby-grand-amusements.github.io/floppy-disk-game-jam/"><img src="assets/portal.webp" alt="A glowing doorway above the mountain lake" width="900"></a></p>

<h1 align="center">The Other Side · Floppy Disk Game Jam</h1>

<p align="center"><strong>Eight games. One theme. One 3½-inch floppy per contestant.</strong></p>
<p align="center"><a href="https://baby-grand-amusements.github.io/floppy-disk-game-jam/"><strong>Open the game library</strong></a> · <a href="https://baby-grand-amusements.github.io/floppy-disk-game-jam/#diary">Jam log</a> · <a href="https://baby-grand-amusements.github.io/floppy-disk-game-jam/#awards">Awards</a> · <a href="https://github.com/dills122/floppy-disk-game-jam/releases/latest">Offline downloads</a></p>

Pick a disk for its illustrated manual, box art, developer notes and game. A desktop browser, keyboard and mouse work best. Choose a favorite under **My pick** before opening the sealed results. Votes stay in the browser.

## The games

| Game | Team | What you do |
|---|---|---|
| [Backstitch](https://baby-grand-amusements.github.io/floppy-disk-game-jam/#Halftone) | Halftone | Sew bridges for frightened mice and traps on the underside of the cloth. |
| [Ding & Dent](https://baby-grand-amusements.github.io/floppy-disk-game-jam/#Apricot) | Apricot | Tilt a tin lid to park two ladybirds. Every dent is a hill on the other side. |
| [Thar She Blows Back!](https://baby-grand-amusements.github.io/floppy-disk-game-jam/#Spindle) | Spindle | Play the whale. Swing the whaling ships by their own harpoon lines. |
| [Six Feet Downhill](https://baby-grand-amusements.github.io/floppy-disk-game-jam/#Lobster) | Lobster | Roll a skeleton around inside a runaway coffin to steer it to the ferry. |
| [The Away End](https://baby-grand-amusements.github.io/floppy-disk-game-jam/#Nightjar) | Nightjar | Conduct a stadium crowd to blow an inflatable fish into the goal. |
| [Buttonhook](https://baby-grand-amusements.github.io/floppy-disk-game-jam/#Button) | Button | Teach your opponent a secret signal. Change its meaning at the right moment. |
| [The Drachma Drop](https://baby-grand-amusements.github.io/floppy-disk-game-jam/#Kestrel) | Kestrel | Skip a coin across a party barge to satisfy the Greek gods. |
| [Please Remain on the Air](https://baby-grand-amusements.github.io/floppy-disk-game-jam/#Marble) | Marble | Keep trains moving with a tape loop while calling a giant salamander home. |

## The experiment

A human chose the format. Eight independent Codex contestants pitched games to a ninth agent who organized, playtested and judged the jam. Six of the first eight pitches involved embroidery. After two rounds of revisions the field had eight distinct games.

Each complete offline HTML build had to fit the **1,457,664 usable bytes** on a formatted 1.44 MB FAT12 disk. Manuals and box art were separate. As a bonus, the entire exhibition, including the manuals and covers, also fits on one disk using compressed desktop art and a self-extracting browser launcher.

The second challenge was sustaining 30–45 minutes of play. Scripted playtests measured progression, route times and retries. Follow-up play showed that some games were difficult to understand and the collection fell short of demonstrating sustained interest. The original scorecards are preserved. Playtime figures in the developer notes are estimates.

## Scoreboards

Two of the games got public scoreboards after the jam, for today, this week and all time. Six Feet Downhill has the fastest time for each of its 27 crossings, and Thar She Blows Back! for each of its 12 hunts, with another for its Black Tide. Only a hunt sailed in one go counts.

- **A name is optional.** Choose **Skip** and your time stays on your device.
- **Everyone can see your name and times**, so don't use your full name. **Change name** beside your result also lets you remove all your scores.
- **One name works in every game** on this site that shares these scoreboards.
- **The games play the same without a connection.** A round that started online and couldn't be posted is sent the next time you open that game, if that is within a day.

Each of the two games contacts `scores.shwimp.dev` when it shows a scoreboard, starts a round or posts a time. If you choose a name, the service stores that name, your best scores, and your rounds from the last 7 days. It also keeps a scrambled fingerprint of your network and browser type for 30 days, to limit spam and to recognize you if you clear your browser. It never stores your network address.

The scoreboards are [Scorecade](https://github.com/dills122/scorecade), which is part of each game's one file. Both still fit on a floppy, and so does the 8-in-1.

## Play offline

Download the [8-in-1 HTML](https://baby-grand-amusements.github.io/floppy-disk-game-jam/downloads/The-Other-Side-8-in-1.html) with **Save link as** or grab the [complete ZIP](https://baby-grand-amusements.github.io/floppy-disk-game-jam/downloads/Floppy-Disk-Jam.zip). Open the HTML in a modern browser. For the ZIP, extract the folder first and open its index.html. Progress depends on browser storage.

The optional [bonus disk image](https://baby-grand-amusements.github.io/floppy-disk-game-jam/downloads/The-Other-Side-8-in-1.img) and eight individual images are non-bootable FAT12 data disks. Open GAME.HTM in a modern browser. No emulator is required.

## Build and deploy

Run these commands from the repository root with Python 3.10 or newer.

```sh
python3 build.py
python3 -m http.server --directory _site 8000
```

Open [localhost:8000](http://localhost:8000/). No package installation is needed. Each game under `games/` is also playable directly. The build adds code license notices to the distributed games, checks each disk image against its HTML payload, writes [file sizes and checksums](https://baby-grand-amusements.github.io/floppy-disk-game-jam/DISKS.tsv) and prepares offline files under `_site/downloads/`.

The [Pages workflow](.github/workflows/pages.yml) builds and deploys on pushes to main or manual dispatch. Generated files stay out of source control.

## License

The [MIT license](LICENSE) covers original code only. The [rights notice](NOTICE.md) explains the exclusions for artwork, music and other creative assets, including those embedded in code. The fonts retain their own licenses for [Jersey 10](assets/jersey.txt) and [Nunito](assets/nunito.txt).
