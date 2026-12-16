# cute-themes 🧡

Cute looks for the Claude desktop app, plus **Mochi**, a little mascot that sits beside your chat, reacts while Claude works, and keeps stats tied to your usage limits and your day.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install cute-themes --marketplace OGMonK/mochi
```

Answer `y` to add the marketplace, then pick a scope (user scope is first).

From a shell:

```bash
claude plugin install cute-themes --marketplace OGMonK/mochi
```

In the desktop app: click **+** next to the prompt box → **Plugins** → **Add marketplace** with `OGMonK/mochi` → **Add plugin**.

## Themes

| Command | Look |
|---|---|
| `/tema pastel` | ☁️ **Pastel Cloud**: pink and lavender, drifting clouds, round bubbles, soft chimes |
| `/tema retro` | 👾 **Pixel Retro**: pixel-art night, striped sun, grid floor, CRT scanlines, chiptune cues |
| `/tema off` | Back to the app's own look |
| `/tema default` | Forget your pick and go back to the default theme |
| `/tema` | Show the current theme and the choices |

Your pick is remembered across sessions; until you pick one, the `defaultTheme` option stands. Themes draw in the desktop and mobile apps; the terminal keeps its own look. Turn the theme's sound on with the speaker in the session's title bar.

## Mochi

Mochi is a small coral blob with a sparkle antenna, drawn soft in Pastel Cloud and as a 16×16 sprite in Pixel Retro.

| Claude is… | Mochi |
|---|---|
| idle | relaxing |
| thinking | looking up, thought bubbles |
| using a tool | focused, a drop of sweat, names the tool |
| done | ^ ^ and sparkles |
| hitting an error | > < and dizzy |

### Stats

| Stat | Reads | When low |
|---|---|---|
| ⚡ Energi | 100 − the 5-hour limit's use. On a plan with no 5-hour limit, the weekly one | sleepy |
| 🍙 Kenyang | 100 − the weekly limit's use (hidden when Energi already reads it) | hungry |
| ❤️ Sehat | Context-window room, less a little per recent error | sick, suggests `/compact` |
| 😊 Bahagia | Up with finished tasks, passing tests, commits and your daily streak; drifts down slowly when idle, never below 30 | — |

Mochi never dies and never scolds. Usage-limit toasts appear once at 80% and once at 95% of each window.

| Command | What it does |
|---|---|
| `/mochi` | Today's recap: stats, tasks, edited files, tests, commits, active hours, streak |
| `/maskot` | Show or hide Mochi (`/maskot on`, `/maskot off`) |

Usage limits are only reported on a Claude subscription, after Claude's first reply in a session. Everything Mochi counts stays on your machine. The counts are a rough picture of activity in Claude, not a measure of your work.

## Options

| Option | Values | Default | What it does |
|---|---|---|---|
| `defaultTheme` | `pastel`, `retro`, `off` | `pastel` | The look every session starts with until `/tema` picks another |
| `showMascot` | `true`, `false` | `true` | Whether Mochi opens by itself; `/maskot` still shows or hides it |
| `motion` | `on`, `off` | `on` | `on`: gentle movement on a slow beat. `off`: the same pictures, still, for the lightest load |

Set them when installing:

```bash
claude plugin install cute-themes@mochi --config defaultTheme=retro --config showMascot=false
```

or later in `/config`.

## Light on your computer

The backdrops and Mochi move in small steps on a shared slow beat (Pixel Retro about once a second, Pastel Cloud twice a second, Mochi 8 times a second) instead of every frame, so the window redraws far less often. Moving things are grouped, so only a handful animate. Set `motion` to `off` for still pictures.

The mod runs no timers of its own; its hooks wake only on Claude Code events, and only the session on screen is drawn.

## Developing

```bash
claude --plugin-dir .
claude plugin validate .
claude plugin test .
```

`hooks/make-colors.js` and `hooks/make-colors.d.ts` are copied unchanged from Claude Code's mod authoring kit, which asks that they be left as they are.

## License

MIT, see [LICENSE](LICENSE). Mochi is an original character.
