# Assets and licenses

This file lists every third-party asset used (or planned to be used) in **Lost Days of Spring**,
together with its source and license. The game code itself is covered by the [LICENSE](./LICENSE)
in this repository; the third-party assets below remain under their authors' licenses.

Legend:

| Status  | Meaning                                       |
| ------- | --------------------------------------------- |
| Used    | Already included in the game (`public/`)      |
| Planned | Owned, but not used in the game yet           |
| Source  | Working file kept locally in `assets-src/`, not shipped |

| Type    | Meaning                                                                  |
| ------- | ------------------------------------------------------------------------ |
| CC0     | Creative Commons Zero v1.0 – public domain, no attribution required      |
| Bought  | Purchased; commercial use allowed, redistribution/resale as assets is not |

## Summary

| #   | Source (pack)                                                                                   | Author     | License                  | Acquired |
| --- | ----------------------------------------------------------------------------------------------- | ---------- | ------------------------ | -------- |
| 1   | [Legacy Collection](https://ansimuz.itch.io/gothicvania-patreon-collection)                     | ansimuz    | CC0                      | Free     |
| 2   | [Warped Caves](https://ansimuz.itch.io/warped-caves)                                            | ansimuz    | CC0                      | Free     |
| 3   | [Warped Caves Expansion Pack 1](https://ansimuz.itch.io/warped-caves-expansion-pack)            | ansimuz    | Bought (itch.io)         | Bought   |
| 4   | [Warped Space Marine](https://ansimuz.itch.io/warped-space-marine)                              | ansimuz    | Bought (itch.io)         | Bought   |
| 5   | [Super Grotto Escape Pack](https://ansimuz.itch.io/super-grotto-escape-pack)                    | ansimuz    | CC0                      | Free     |
| 6   | [Spaceship Shooter Environment](https://ansimuz.itch.io/spaceship-shooter-environment)          | ansimuz    | CC0                      | Free     |
| 7   | [Warped Space Shooter](https://ansimuz.itch.io/warped-space-shooter)                            | ansimuz    | CC0                      | Free     |
| 8   | [Sci-Fi Icon and Items](https://ansimuz.itch.io/sci-fi-icon-and-items)                          | ansimuz    | Bought (itch.io)         | Bought   |
| 9   | [465+ 16x16 Modern Items](https://runninblood.itch.io/465-16x16-modern-items)                   | RunninBlood | Bought (itch.io)        | Bought   |
| 10  | [460+ Futuristic Items](https://runninblood.itch.io/460-futuristic-items)                       | RunninBlood | Bought (itch.io)        | Bought   |
| 11  | Fonts: Jacquard 12, Silkscreen, Permanent Marker ([Google Fonts](https://fonts.google.com/))    | see below  | OFL 1.1 / Apache 2.0     | Free     |

> All ansimuz packs are published under one author's license policy: free packs are CC0, paid
> packs allow personal and commercial use but not redistribution or resale of the assets themselves.

---

## 1. Legacy Collection (ansimuz)

- Source: <https://ansimuz.itch.io/gothicvania-patreon-collection>
- License: **CC0 1.0** – free to use in personal and commercial projects, no attribution required,
  modification and redistribution allowed.

| Status  | Pack folder                                                               | Used for                          |
| ------- | ------------------------------------------------------------------------- | --------------------------------- |
| Source  | `Assets\Warped\Environments\alien-environment`                            | Working file for `tilesets.png` (`assets-src/tilesets-3.png`, not shipped) |
| Used    | `Assets\Misc\gems\spritesheets`                                           | Splinters (`gems-spritesheet.png`) |
| Used    | `Assets\Gothicvania\Environments\Living-Tissue-Platform-Files`            | Spikes                            |
| Used    | `Assets\Warped\Environments\space_background_pack\Blue Version`           | Space background                  |
| Used    | `Assets\Warped\Environments\sci-fi-environment-background-files`          | Desert background, terminals, pipes |
| Used    | `Legacy Collection\Assets\Packs\SpaceShooter\Space Shooter files\background\layered` | Space wallpaper (Warped Space Shooter) |
| Planned | `Assets\Warped\Environments\another-world`                                | Future levels                     |

## 2. Warped Caves (ansimuz)

- Source: <https://ansimuz.itch.io/warped-caves>
- License: **CC0 1.0**
- Status: Used – the majority of the game's tilesets, props and backgrounds.

| Status | File                      | Used for |
| ------ | ------------------------- | -------- |
| Used   | `textures/walls.png`      | Walls    |
| Used   | `textures/props.png`      | Props    |
| Used   | `textures/tilesets.png`   | Main tileset (composite, mostly packs 2 + 3, plus other sources) |

## 3. Warped Caves Expansion Pack 1 (ansimuz)

- Source: <https://ansimuz.itch.io/warped-caves-expansion-pack>
- License: purchased on itch.io – use in free and commercial projects, no redistribution or resale
  of the assets themselves.
- Status: Used.

| Status | File                      | Used for                |
| ------ | ------------------------- | ----------------------- |
| Used   | `textures/all-props.png`  | Props                   |
| Used   | `textures/tilesets.png`   | Main tileset (composite, mostly packs 2 + 3, plus other sources) |
| Source | `assets-src/tilesets-2.png` | Working file for `tilesets.png` (not shipped) |
| Planned | `textures/skull.png`    | Skull (formerly the title screen decoration) |

## 4. Warped Space Marine (ansimuz)

- Source: <https://ansimuz.itch.io/warped-space-marine>
- License: purchased on itch.io – use in free and commercial projects, no redistribution or resale
  of the assets themselves.

| Status | Pack folder                      | Used for                                |
| ------ | -------------------------------- | --------------------------------------- |
| Used   | `Assets\Characters\space-marine` | Player character (`textures/player/*`)  |

## 5. Super Grotto Escape Pack (ansimuz)

- Source: <https://ansimuz.itch.io/super-grotto-escape-pack>
- License: **CC0 1.0** – free to use in personal and commercial projects, no attribution required,
  no restrictions on use, modification or redistribution.

| Status  | Asset                | Notes                         |
| ------- | -------------------- | ----------------------------- |
| Used    | Parallax rocks       | Backgrounds                   |
| Used    | Hills                | `textures/hills.png`          |
| Used    | All enemies          | `textures/enemies/*` (incl. evil eye, sludge) |
| Used    | `plant007`           | Props                         |
| Used    | `plant008`           | Props                         |
| Planned | Bat                  | Not used yet                  |
| Planned | Skeleton             | Not used yet                  |

## 6. Spaceship Shooter Environment (ansimuz)

- Source: <https://ansimuz.itch.io/spaceship-shooter-environment>
- License: **CC0 1.0**

| Status | Asset            | Used for                      |
| ------ | ---------------- | ----------------------------- |
| Used   | Turrets          | Cannons (shooting turrets)    |
| Used   | Jetpack          | Jetpack pickup (`jetpack.png`) |

## 7. Warped Space Shooter (ansimuz)

- Source: <https://ansimuz.itch.io/warped-space-shooter>
- License: **CC0 1.0** – free to use in personal and commercial projects, no attribution required,
  no restrictions on use, modification or redistribution.

| Status | Asset                | Used for         |
| ------ | -------------------- | ---------------- |
| Used   | Layered background   | Space wallpaper  |

## 8. Sci-Fi Icon and Items (ansimuz)

- Source: <https://ansimuz.itch.io/sci-fi-icon-and-items>
- License: purchased – personal and commercial use allowed, modification allowed; redistribution
  or resale as standalone assets is **not** permitted.
- Status: Used (`textures/icons-sf*.png`).

## 9. 465+ 16x16 Modern Items (RunninBlood)

- Source: <https://runninblood.itch.io/465-16x16-modern-items>
- License: purchased – free to use in free and commercial projects and to edit; credit is not
  required but appreciated. The assets may **not** be re-uploaded or re-sold.
- Status: Used (`textures/icons*.png`).

## 10. 460+ Futuristic Items (RunninBlood)

- Source: <https://runninblood.itch.io/460-futuristic-items>
- License: same as above (purchased; free and commercial use, editing allowed, no re-upload or resale).
- Status: Used (`textures/icons*.png`).

## 11. Fonts

Fonts are self-hosted from `public/fonts/` (`fonts.css`).

| Font                                                              | Author               | License     |
| ----------------------------------------------------------------- | -------------------- | ----------- |
| [Jacquard 12](https://fonts.google.com/specimen/Jacquard+12)      | Sarah Cadigan-Fried  | SIL OFL 1.1 |
| [Silkscreen](https://fonts.google.com/specimen/Silkscreen)        | Jason Kottke         | SIL OFL 1.1 |
| [Permanent Marker](https://fonts.google.com/specimen/Permanent+Marker) | Font Diner (Stuart Sandler) | Apache 2.0 |

---

## Redistribution note

Bought assets (packs 3, 4, 8, 9, 10) must not be re-uploaded or resold as standalone assets. The
sprite sheets in `public/textures/` are modified, game-ready files that are part of the compiled
game. Original and working files (`*-src.png`) are kept locally in `assets-src/`, which is
git-ignored, and must not be published in this repository.
