export type ChangeEntry = {
  version: string
  date: string
  title: string
  items: string[]
}

export const APP_VERSION = '2.1.0'

export const CHANGELOG: ChangeEntry[] = [
  {
    version: '2.1.0',
    date: '2026-12-02',
    title: 'JavaScript workspace: run plain JS with no web page',
    items: [
      'New JavaScript workspace: main.js runs in a background worker, with no HTML or CSS. Output shows on the right with the line that printed it (click to jump)',
      'Each console.log result also shows at the end of its line in the editor, with a count for loops',
      'alert(), confirm() and prompt() open a dialog in the output pane; prompt() returns what you type',
      'Big loops stay fast: thousands of lines show without freezing the app. Endless loops are stopped after 5 s on auto-run, and Stop ends any run',
      'Output pane: run time, line count, filter, copy and an auto-run switch',
      '11 new themes: Ayu Dark, Bespin, Blackboard, ColorCode, Duotone Dark, Lesser Dark, Lucario, Material, Neo, Tomorrow Night Bright and Visual Studio (34 in total)',
      'Output keeps the last 2,000 lines instead of 400',
    ],
  },
  {
    version: '2.0.0',
    date: '2026-12-01',
    title: 'Source Control: Git in your browser',
    items: [
      'Source Control view (Ctrl+Shift+G): changed files with M/U/D, commit with a message (Ctrl+Enter), discard changes, undo the last commit',
      'Compare any changed file with the last commit, or any file in an older commit with your code now',
      'Change bars in the editor gutter: green for added lines, blue for changed, red for deleted. Click one to see the diff',
      'Explorer shows M and U next to changed and new files; the status bar shows the branch (main* when there are changes)',
      'Terminal git: status, diff (--stat), add, commit -m, log (--oneline), restore, reset --soft HEAD~1',
      'Two new achievements: Ship It (first commit) and Committed (25 commits)',
    ],
  },
  {
    version: '1.9.0',
    date: '2026-12-01',
    title: 'Timeline: local history for every file',
    items: [
      'Timeline (clock icon in the activity bar): saved versions of each file, kept when you pause typing, on Ctrl+S, and before resets, uploads, restores and deletes',
      'Compare any version with your current code side by side or inline, and restore it with one click (Ctrl+Z undoes it)',
      'Deleted files can be brought back from the Timeline',
      'Focus tasks: write what you will work on before a session and check it off at the end for +20 XP. A new achievement, Finisher, for 10 tasks',
      'Streak freezes: earn one for every 7 days in a row (hold up to 2). A missed day uses a freeze instead of resetting your streak',
      'Bookmark jumps (Ctrl+Alt+L / Ctrl+Alt+J) now go across files',
    ],
  },
  {
    version: '1.8.0',
    date: '2026-11-27',
    title: 'Bookmarks, a 5-minute start and typing speed',
    items: [
      'Bookmarks: Ctrl+Alt+K marks a line, Ctrl+Alt+L / Ctrl+Alt+J jump between them. They move with your edits, stay after a reload, and are listed in the TODOs tab',
      '"Just 5 minutes" in the Focus menu: a short session for days you don\'t feel like starting, with a 1-minute break',
      'The daily challenge has a Focus button that starts a session for it',
      'Typing speed (WPM) for today and your best, in the streak card',
      'Session recap: the message at the end of a focus session tells you how many edits you made',
    ],
  },
  {
    version: '1.7.0',
    date: '2026-11-27',
    title: 'Daily challenges, focus sounds and a 12-week heatmap',
    items: [
      'Daily coding challenge: a new small project every day (28 in rotation, Easy to Hard). Mark it done for +75 XP',
      'Focus sounds: rain, brown noise or white noise while a focus session runs. Made in your browser, so it works offline, with a volume slider in the Focus menu',
      'A 12-week activity heatmap in the streak card shows every day you coded',
      '2 new achievements: Challenger and Daily Grinder (18 in total)',
      'The welcome-back message now tells you today\'s challenge',
    ],
  },
  {
    version: '1.6.0',
    date: '2026-11-25',
    title: 'Focus timer, levels and 8 new themes',
    items: [
      'Focus timer in the status bar: start a 15, 25 or 50 minute session (Ctrl+K F). A short break starts after it, and a chime, a notification and the tab title tell you when time is up',
      'Optional Zen Mode while focusing hides everything but the editor and preview, and shows the time left',
      'Levels and XP: typing, fixing build errors, finishing focus sessions and reaching your daily goal all earn XP. Click the streak in the status bar to see your level',
      'Daily coding goal (10, 20, 30 or 60 minutes, Settings → Focus) with a progress ring and +100 XP when you reach it',
      '16 achievements to unlock, from Bug Squasher to Habit Formed. A pop-up celebrates each one',
      'A welcome-back message shows your streak and level when you return on a new day',
      'New TODOs tab in the bottom panel lists every TODO, FIXME, HACK, BUG, NOTE and XXX in the project. Click one to jump to it',
      '8 new themes: Nord, Gruvbox Dark, Rosé Pine, Ayu Mirage, Everforest Dark, Kanagawa Wave, Cobalt2 and Catppuccin Latte',
      'Faster start: the home page and docs load without the editor, and the editor is fetched in the background while you read',
    ],
  },
  {
    version: '1.5.0',
    date: '2026-11-25',
    title: 'Spelling and grammar checks',
    items: [
      'Spell check: misspelled words get a blue underline in comments, strings, JSX and HTML text, and Markdown or .txt files. Variable names, imports, class names, URLs and code blocks are left alone. It runs offline with an English dictionary',
      'Grammar check: catches repeated words, a/an mistakes, "could of", "more then", "alot", a lowercase "i", a missing capital after a full stop, and stray spaces around commas',
      'Press Ctrl+. on an underlined word to pick a suggestion, apply the grammar fix, or add the word to your dictionary',
      'Custom Dictionary in Settings → Editor lists the words you added. You can add or remove words there',
      'The status bar shows how many spelling and grammar notes the file has. Click it to jump to the next one with its fixes open',
      'TODO, FIXME, HACK, BUG, NOTE and XXX in comments are now colored so they stand out (Settings → Editor → Highlight TODOs)',
      'Spelling and grammar notes are listed in Problems with a blue info icon, after errors and warnings. They wait until you stop typing, like errors do',
    ],
  },
  {
    version: '1.4.0',
    date: '2026-11-24',
    title: 'Readable suggestions, Power Mode and coding streaks',
    items: [
      'Fixed: the selected row in the suggestion list no longer hides the letters you typed. Matched letters are bold and readable in every theme, including High Contrast',
      'The suggestion list has rounded corners, a soft shadow and a quick fade-in',
      'Each tab remembers its cursor and scroll position, so switching files puts you back where you left off',
      'When you fix the last error the header pill turns green and says Fixed for a moment before going back to Live',
      'Coding streak in the status bar: click it for your current and best streak, today\'s typing time and edits, and a 7-day chart. It is stored only in this browser',
      'Power Mode (Settings → Editor, off by default): colored sparks come off the cursor as you type and a combo counter counts fast runs. It turns itself off when your system asks for reduced motion',
    ],
  },
  {
    version: '1.3.0',
    date: '2026-11-22',
    title: 'Error Lens and calm error checking',
    items: [
      'Fixed: Output no longer logs a new error on every keystroke. Build errors wait until you stop typing (0.9 s by default) and appear once, as a card that updates in place',
      'Error Lens: each error and warning is printed at the end of its line, with a tinted line and a gutter marker. It hides on the line you are editing and returns when you pause',
      'While code is half-typed the last working preview keeps running, and the header pill shows Typing instead of flashing Error',
      'Click a file:line in the Output error card, the preview error banner, or the red Error pill to jump straight to the problem',
      'Python reruns once you pause instead of on every keystroke',
      'New settings: Error Lens and Error Check Delay (Fast 0.4 s, Balanced 0.9 s, Relaxed 1.5 s) under Settings → Editor',
      'Brighter squiggles and scrollbar marks for errors and warnings in every theme; F8 / Shift+F8 jump between problems',
    ],
  },
  {
    version: '1.2.0',
    date: '2026-10-04',
    title: 'TypeScript workspace, dimmed dead code, more languages',
    items: [
      'New TypeScript workspace: a standalone main.ts tab with full type-checking — bundled and run in the preview, or via node main.ts in the Terminal. Pick it in the header or let Ctrl+K W cycle through all workspaces',
      'Language workspaces in the header — Python runs locally via Pyodide (real CPython in WASM, print() lands in Output), and C++, Java, C#, Go, and Rust compile and run on the Wandbox cloud runner when you press Run; all six ship keyword/snippet IntelliSense and starter templates',
      'Script and language workspaces get a terminal-style output window as their preview, and the Debug Console is a live REPL — real Python state via Pyodide, expression eval for the compiled languages via Wandbox',
      'Unused variables, imports, parameters, and unreachable code are dimmed in JavaScript files too, matching VS Code (they were already dimmed in TypeScript)',
      'Downloading an HTML · CSS · JS project transpiles any linked .ts/.tsx files to .js and rewrites the <script> tags, so the exported folder opens straight in a browser',
      'Editor tabs with syntax highlighting and file icons for 70+ file types: Objective-C, Kotlin, Swift, Dart, Lua, R, Perl, Elixir, Julia, Scala, Clojure, F#, VB, PowerShell, Batch, Dockerfile, Terraform/HCL, Protobuf, Solidity, Pascal, Scheme, Tcl, Razor, CoffeeScript, Pug, Handlebars, Twig, Liquid, Assembly, WGSL, INI/TOML/.env, and more',
      'New templates: TypeScript Playground plus Python, C++, Java, C#, Go, and Rust starters',
    ],
  },
  {
    version: '1.1.0',
    date: '2026-10-03',
    title: 'VS Code parity update',
    items: [
      'Open Folder: upload or drop a single folder and it becomes the project — the Explorer root takes its name and the preview runs it right away (src/ layouts work too)',
      'Drag and drop files and folders inside the Explorer to move them; imports are rewritten automatically',
      'Right-click menus in the Explorer and the editor with new, rename, delete, copy path, download, and more',
      'Type a tag name like p and press Enter to get <p></p> — works with classes and ids too (p.note, main#app)',
      'Word-based suggestions on top of the JavaScript and Tailwind class completions',
      'Panel layouts: dock the console at the bottom, on the right, or full screen',
      'Rebuilt settings toggles and a What\u2019s New log in the header',
      'Updates: Settings → Updates checks for a newer version and applies it with Update now',
      'Format After Delay auto-formats the open file about a second after you stop typing, and Format On Save is on by default',
      'Images: PNG, JPG, GIF, WebP, AVIF, ICO and BMP files open in a VS Code-style viewer with zoom, and render in the preview when referenced from HTML or CSS',
      'Tag expansion on Enter now only fires for real element names — words like hi no longer become tags',
    ],
  },
  {
    version: '1.0.0',
    date: '2026-09-14',
    title: 'Initial release',
    items: [
      'Two workspaces: HTML · CSS · JS and React + TypeScript, each with its own files and preview',
      'Monaco editor with IntelliSense, auto-imports, Tailwind completions, Emmet, and React snippets',
      'Live preview with device sizes, pop-out window, and problems reporting',
      'Bottom panel with Problems, Output, Debug Console, and a project Terminal',
      'Themes, keyboard shortcuts, command palette, search, and Zen mode',
      'Installable as an offline PWA',
    ],
  },
]
