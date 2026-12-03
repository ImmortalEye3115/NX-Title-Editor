# NX Title Editor
<img width="1280" height="320" alt="v1 1 0 Banner" src="https://github.com/user-attachments/assets/c1ceacfd-0ba0-4f97-84fd-3e8ebbd2350f" />

A homebrew app (`.nro`) that runs a small web server on your Switch, so you can
change the icons, names, publishers and version numbers of your installed games
and apps from a phone or PC browser.

Launch it from your homebrew launcher, then scan the QR code on screen or type the
address into a browser. Changes only appear on the console after a reboot,
which you can do from the app by pressing **`-`** twice, or from the web UI with
**`Reboot Switch`**. Press **`Y`** for the app's Settings on the Switch, and
**`+`** at any time to exit.

By [ImmortalEye](https://github.com/ImmortalEye3115).

## Requirements

**A Switch running [Atmosphère](https://github.com/Atmosphere-NX/Atmosphere)**
with a homebrew launcher.

**An icon sysmodule must be running on the Switch**, such as
[sys-ticon](https://github.com/masagrator/sys-ticon) or
[sys-tweak](https://github.com/p-sam/switch-sys-tweak). This app only saves
your custom icons and details to the SD card; the sysmodule is what reads them
and shows them on the Switch.

> [!NOTE]
> Currently, [sys-tweak](https://github.com/p-sam/switch-sys-tweak) doesn't support newer Atmosphère versions, and [sys-ticon](https://github.com/masagrator/sys-ticon) is archived, so for convenience I've included a build of sys-ticon in release [v1.1.0](https://github.com/ImmortalEye3115/NX-Title-Editor/releases/tag/v1.1.0) for anyone who needs an icon sysmodule on FW 23.5.0. It's an unmodified build from MasaGratoR's own repo ([build run](https://github.com/masagrator/sys-ticon/actions/runs/43219650940), source at commit [045c2a5](https://github.com/masagrator/sys-ticon/tree/045c2a5f4500f6bcf2499122a6ee76a1a9ebe887)). All credit for sys-ticon goes to MasaGratoR, and it's licensed under the GPL-2.0.
>
> To install it, download [sys-ticon-FW23.5.0.zip](https://github.com/ImmortalEye3115/NX-Title-Editor/releases/download/v1.1.0/sys-ticon-FW23.5.0.zip), extract it, and copy the `atmosphere` folder to the root of your SD card.

## Screenshots

<table>
  <tr>
    <th width="25%">Game List</th>
    <th width="25%">Editor</th>
    <th width="25%">Details Editor</th>
    <th width="25%">Backup</th>
  </tr>
  <tr>
    <td width="25%" align="center"><img width="100%" alt="Game List" src="https://github.com/user-attachments/assets/e768eb0b-b645-4fe2-874b-7fd99782c227" /></td>
    <td width="25%" align="center"><img width="100%" alt="Editor" src="https://github.com/user-attachments/assets/27662b15-6f33-42d4-a08d-f6ef6c8c2494" /></td>
    <td width="25%" align="center"><img width="100%" alt="Details Editor" src="https://github.com/user-attachments/assets/e8c3d3e6-7f4f-4683-8f1a-0af2cd92f568" /></td>
    <td width="25%" align="center"><img width="100%" alt="Backup" src="https://github.com/user-attachments/assets/3d39d96b-55ff-4a8c-8cfb-f01501888b89" /></td>
  </tr>
  <tr>
    <td align="center">View your installed Titles</td>
    <td align="center">Upload icons from SteamGridDB, your own device or a URL</td>
    <td align="center">Change the name, publisher, and version of a Title</td>
    <td align="center">Create backups that can be restored or downloaded</td>
  </tr>
</table>


| On the Switch |
|:---:|
| <img width="1280" height="720" alt="Switch" src="https://github.com/user-attachments/assets/6e5e96fc-9bd7-4a26-8614-eb785e872b81" /> |

## How to use

### Getting started

1. Download the latest `.nro` from [Releases](../../releases) and copy it to `/switch/` on your SD card.
2. Launch **NX Title Editor** from your homebrew launcher (the Homebrew Menu, Sphaira, etc.).
3. On your phone or PC, scan the QR code or type the address shown on the Switch.
   Your phone or PC must be on the **same network** as the Switch.
4. Make your changes in the web UI, press **`Save`**, then **`Reboot Switch`** to see them.
   (Changes only show after a reboot. The counter next to Save shows how many are waiting.)

> [!NOTE]
> NX Title Editor is designed to be used mainly via a browser with the **web UI**,
> where all features are available. However, a few features can also be used directly on the
> Switch via **`Y`** Settings.

### Changing icons

Tap a game to open its editor. Each game has two icons:

| Icon | Where it shows |
|---|---|
| **Home Screen** | The big icon on the Home menu |
| **All Software** | The smaller icon in the All Software list |

Pick new art in the **Icon Picker** in one of three ways:

- **SteamGridDB**: search for the game and tap a result (needs a free API key, see below).
- **Upload**: an image from your phone or PC.
- **Link**: the address of an image online.

The art is fitted to your **Icon Dimensions** (Settings) and only the finished icon is sent
to the Switch when **`Save`** is pressed.

### Changing a game's name, publisher and version

In the editor, tap the **`✎`** icon next to the game's name to open **Edit Details**. Changes are saved
when you press **`Done`** and are pushed to the Switch when **`Save`** is pressed; **`Reset to Defaults`** puts the originals back.

### SteamGridDB and Auto-fill

1. Get a free API key from your [SteamGridDB](https://www.steamgriddb.com/) account's preferences.
2. Paste it into **`Settings`** → **SteamGridDB** in the web UI and save.
3. Optional: **`Auto-fill Icons`** (same section) fills every game at once with the first SteamGridDB result:
   - Choose which icons to fill and whether to include games that are already customised.
   - Review the matches and untick any you don't want before anything is saved.
   - Games it couldn't fill appear under the red **`!`** filter on the game list, with the reason in each game's editor.
   - It shows progress and the time remaining, can be stopped at any point, and remembers its matches so running it again is quicker.

> **Tip:** games with similar names can be matched to the wrong game, so check the matches before saving.

### Backups

Backups save all 3 of the customisation files in each game's TitleID folder, so you
can restore them later or move them to another Switch. More on what those 3 files are [below](#how-it-works).

**Make a backup**
- Web UI: **`Backups`** (next to Settings) → **`Back Up Now`**
- Switch: **`Y`** Settings → **Back up now**

Each backup is a folder in `/config/nx-title-editor/backups/`, named by date and time.

**Restore a backup**
- Web UI: **`Backups`** → the **`⟲`** button next to each backup. You can see every game in it and choose:
  - **Restore all**: every game in the backup (tick **Include uninstalled** for games not on this Switch).
  - **Without customisations**: only games that are not currently customised.
  - Or untick games to leave them as they are.
- Switch: **`Y`** Settings → **Restore a backup** → pick one → press **`-`** to confirm. This restores every customisation in the backup;
  only the web UI can leave out specific titles.

Restoring puts each game back exactly as it was in the backup.

**Download and restore from a file**
- Web UI: **`Backups`** → the **`⤓`** button saves a backup as a `.zip` on your phone or PC.
- **`Restore from File`** restores a `.zip` on any Switch. It's also saved to that Switch's
  backups (unless it's already there).

**Delete backups**
- Web UI: the **`🗑`** button on a backup, or **`Delete All Backups`**.
- Switch: **`Y`** Settings → **Delete backups** → **`A`** deletes one, **`Y`** deletes all.

### Rescan

The game list is cached so the app starts quickly. To pick up newly installed games, press
the rescan button in the web UI, or **`Y`** Settings → **Rescan** on the Switch. It runs on its
own screen on the Switch, and the web UI keeps working meanwhile. **`B`** on the Switch, or the
**`✕`** button in the web UI, cancels it and keeps your current list.

### Reset All Titles

**`Settings`** → **Reset All Titles** (web UI or Switch) removes every title customisation on the Switch.
Other mods in the same folders are left alone. It asks twice before doing anything, so it's worth making a backup first.

### Where things are saved

| File | What it holds |
|---|---|
| `/config/nx-title-editor/settings.txt` | Your settings for the app |
| `/config/nx-title-editor/sgdb_key.txt` | Your SteamGridDB API key |
| `/config/nx-title-editor/backups/` | Your backups |
| `/config/nx-title-editor/log.txt` | Everything the app did this run, including full error messages (the previous run is kept as `log_old.txt`) |
| `/atmosphere/contents/<TitleID>/` | The icons and details themselves (`icon.jpg`, `icon174.jpg`, `config.ini`) |

## How it works

The app hosts a web server that your browser connects to. When you pick art or
edit a game's details, the browser converts everything into the exact formats
the icon sysmodules expect, then sends the finished files to the Switch, which
saves them in the folder for that game.

Each game or app has its own folder named after its TitleID, e.g.
`/atmosphere/contents/0100E46006708000/`. The sysmodules look for three files
there:

### `icon.jpg`
A 256×256 JPEG used as the game's icon across most of the Switch's interface,
including the Home Screen.

### `icon174.jpg`
A 174×174 JPEG shown only on the **All Software** page.

### `config.ini`
A text file holding a custom name, publisher and version number:

```ini
[override_nacp]
name=Minecraft
author=Mojang Studios
display_version=26.2
```
- `name=` and `author=` must **both** have values, or the sysmodule ignores
  them. If you only change one of them in the web editor, the app quietly fills in
  the other with the game's original value.
- `display_version=` is optional. Without it, the game shows its real version
  number, and the custom name and publisher still apply.

Any of these files can be left out. If one is missing, the Switch simply uses the game's original icon or details for that part.

---

## Building

Most people can just download the `.nro` from
[Releases](../../releases). Build it yourself only if you want to change the code.

### 1. Install devkitPro (one time)

devkitPro is the toolchain that builds Switch homebrew. Follow the official
[Getting Started guide](https://devkitpro.org/wiki/Getting_Started) for your
system (Windows installer, macOS package, or Linux), then install the Switch
packages:

| System | Command |
|--------|---------|
| Windows | In the **devkitPro MSYS2** shell: `pacman -S switch-dev switch-curl` |
| macOS / Debian / Ubuntu | `sudo dkp-pacman -S switch-dev switch-curl` |
| Arch / Fedora / other pacman setups | `sudo pacman -S switch-dev switch-curl` |

Accept the defaults when it asks which packages to install. Then open a new
terminal and check that `echo $DEVKITPRO` prints `/opt/devkitpro`. If it
doesn't, log out and back in.

### 2. Build

Download this repo (**`Code`** → **`Download ZIP`**, or `git clone`), open a terminal
in its folder and run:

```bash
make
```

This creates `nx-title-editor.nro`. Run `make clean` first if you ever need a
fresh build.

**Without installing devkitPro:** if you have
[Docker](https://www.docker.com/) or Podman, the official image has everything
built in:

```bash
docker run --rm -v "$PWD":/project -w /project devkitpro/devkita64 make
```

(Swap `docker` for `podman` if you use Podman; on Linux with SELinux, add `:Z`
after `/project` in the `-v` part. In Windows PowerShell, use `${PWD}` instead
of `"$PWD"`.)

**`curl-config: command not found`?** The `switch-curl` package is missing.
Install it with the command for your system above, then build again.

### 3. Copy it to the Switch

Copy `nx-title-editor.nro` to `/switch/` on your SD card. Use any method you like: an SD card reader, FTP, or MTP.

**Quick testing with nxlink:** devkitPro includes `nxlink`, which sends and
launches an `.nro` over the network in one step. On the Switch, open the
Homebrew Menu and press **`Y`**, then on your PC run:

```bash
nxlink -a <switch-ip> nx-title-editor.nro
```

---

## Project layout

| Path | What it is |
|---|---|
| `source/main.cpp` | Startup, URL routes, network watch, the Switch's Settings screens |
| `source/http.cpp/.hpp` | Minimal HTTP server polled from the main loop |
| `source/titles.cpp/.hpp` | Installed-title listing and icons via the `ns` service |
| `source/fetch.cpp/.hpp` | Outbound HTTPS via curl (SteamGridDB, links) |
| `source/storage.cpp/.hpp` | SD card files: settings and icon writes |
| `source/backups.cpp/.hpp` | Backups: create, list, delete, restore; Reset All Titles |
| `source/json.cpp/.hpp` | Small JSON reader for `backup.json` |
| `source/details.cpp/.hpp` | Custom name/publisher/version in `config.ini` |
| `source/screen.cpp/.hpp` | The Switch screen: status, QR code, activity log, menus, confirmations and `log.txt` |
| `source/qrcodegen.c/.h` | QR code encoder by Project Nayuki (MIT) |
| `licenses/` | Licences for the QR encoder and Tabler Icons (MIT) |
| `romfs/web/` | The web page, bundled into the `.nro` |
| `icon.jpg` | The app's icon in your homebrew launcher |
| `Makefile` | Standard devkitPro application Makefile. `APP_VERSION` here is the one place the version is set (Homebrew Menu, Sphaira, the Switch screen and the About popup all use it) |

### API

| Route | Does |
|---|---|
| `GET /api/titles` | Installed games as JSON (with `custom_name`, `custom_publisher`, `custom_version` from `config.ini`), plus `changes` (games changed since the app started). `?refresh=1` starts a full rescan and returns `{"rescanning":true}` |
| `GET /api/rescan` | Rescan progress: `active`, `done`, `total` |
| `DELETE /api/rescan` | Cancels a running rescan and keeps the current list |
| `GET /api/icon/<TitleID>` | The game's built-in icon (JPEG) |
| `GET /api/custom-icon/<TitleID>` | The custom `icon.jpg` on the SD card (`?size=174` for `icon174.jpg`) |
| `POST /api/custom-icon/<TitleID>?size=256\|174` | Body is a JPEG; writes `icon.jpg` / `icon174.jpg`. Returns `changes` |
| `DELETE /api/custom-icon/<TitleID>?size=256\|174\|all` | Removes custom icon file(s) |
| `POST /api/details/<TitleID>` | Form-encoded `name`, `publisher`, `version`. Name and publisher must be set together; version is optional. Writes the `[override_nacp]` section of `config.ini` |
| `DELETE /api/details/<TitleID>` | Removes that section (and the file, if nothing else is in it) |
| `GET/POST /api/settings` | Read / save settings (POST body is form-encoded: `sgdb_key`, `home_shape`, `all_shape`, `all_default`, `port`). An empty `sgdb_key` deletes the saved key |
| `GET /api/sgdb/search?q=` | SteamGridDB game search |
| `GET /api/sgdb/grids/<id>?style=square\|galaxy\|horizontal\|vertical` | SteamGridDB grids in that style's dimensions |
| `GET /api/fetch?url=` | Downloads an http(s) image for the browser |
| `GET /api/backups` | Backups on the SD card (`id`, `date`, `titles`, `bytes`) |
| `POST /api/backups` | Back up now |
| `DELETE /api/backups` | Deletes every backup |
| `DELETE /api/backups/<id>` | Deletes one backup |
| `GET /api/backups/<id>/backup.json` | A backup's list of Titles and their names, publishers and versions |
| `GET /api/backups/<id>/atmosphere/contents/<TitleID>/icon.jpg` | A backed-up icon (also `icon174.jpg`) |
| `POST /api/backups/import` | Starts saving a backup from a zip. Body is its `backup.json`; returns `id`, and `already: true` if the same backup (same `created` and Titles) is on the Switch |
| `POST /api/backups/<id>/atmosphere/contents/<TitleID>/icon.jpg` | One icon of that upload (also `icon174.jpg`) |
| `POST /api/backups/<id>/finish` | Finishes the upload; it then appears in the list |
| `POST /api/reboot` | Reboots the console |

## Credits

- Made by [ImmortalEye](https://github.com/ImmortalEye3115)
- Thanks to MasaGratoR for [sys-ticon](https://github.com/masagrator/sys-ticon) and Samuel P. for [sys-tweak](https://github.com/p-sam/switch-sys-tweak), which make this app possible
- QR codes: [QR Code generator library](https://www.nayuki.io/page/qr-code-generator-library) by Project Nayuki (MIT)
- Interface icons: [Tabler Icons](https://tabler.io/icons) (MIT)
- Art search: [SteamGridDB](https://www.steamgriddb.com/)
- Built with help from [Claude](https://www.anthropic.com/claude) by Anthropic

## Licence

NX Title Editor is free software by ImmortalEye, released under the
[GNU General Public License v3.0](LICENSE) or later. You can use, change and
share it; if you release a changed version, it must stay open source under the
same licence and keep the original credit.

The bundled QR code encoder (`source/qrcodegen.c/.h`) and Tabler Icons are
MIT-licensed; their licences are in `licenses/`.
