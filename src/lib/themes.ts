export type ThemeKind = 'dark' | 'light' | 'contrast'

export type ThemeUi = {
  app: string
  sidebar: string
  editor: string
  elevated: string
  tabs: string
  statusbar: string
  statusFg: string
  fg: string
  muted: string
  accent: string
  accentFg: string
}

export type ThemeSyntax = {
  fg: string
  comment: string
  keyword: string
  control: string
  string: string
  number: string
  regexp: string
  type: string
  fn: string
  variable: string
  constant: string
  punctuation: string
  tag: string
  component: string
  attr: string
  cssProperty: string
  cssSelector: string
  lineNumber: string
  lineNumberActive: string
  selection: string
  lineHighlight: string
  cursor: string
  indentGuide: string
}

export type ThemeDef = {
  id: string
  label: string
  kind: ThemeKind
  colorful?: boolean
  ui: ThemeUi
  syntax: ThemeSyntax
}

const DARK_PLUS: ThemeDef = {
  id: 'dark-plus',
  label: 'Dark+ (VS Code)',
  kind: 'dark',
  ui: { app: '#181818', sidebar: '#181818', editor: '#1f1f1f', elevated: '#252526', tabs: '#181818', statusbar: '#007acc', statusFg: '#ffffff', fg: '#cccccc', muted: '#9d9d9d', accent: '#0e8ae6', accentFg: '#ffffff' },
  syntax: {
    fg: '#d4d4d4', comment: '#6a9955', keyword: '#569cd6', control: '#c586c0', string: '#ce9178', number: '#b5cea8', regexp: '#d16969',
    type: '#4ec9b0', fn: '#dcdcaa', variable: '#9cdcfe', constant: '#4fc1ff', punctuation: '#808080', tag: '#569cd6', component: '#4ec9b0', attr: '#9cdcfe',
    cssProperty: '#9cdcfe', cssSelector: '#d7ba7d', lineNumber: '#6e7681', lineNumberActive: '#cccccc', selection: '#264f78', lineHighlight: '#ffffff0a', cursor: '#aeafad', indentGuide: '#404040',
  },
}

export const THEMES: ThemeDef[] = [
  DARK_PLUS,
  {
    id: 'light-plus',
    label: 'Light+ (VS Code)',
    kind: 'light',
    ui: { app: '#f8f8f8', sidebar: '#f8f8f8', editor: '#ffffff', elevated: '#ffffff', tabs: '#f8f8f8', statusbar: '#007acc', statusFg: '#ffffff', fg: '#3b3b3b', muted: '#6b6b6b', accent: '#005fb8', accentFg: '#ffffff' },
    syntax: {
      fg: '#000000', comment: '#008000', keyword: '#0000ff', control: '#af00db', string: '#a31515', number: '#098658', regexp: '#811f3f',
      type: '#267f99', fn: '#795e26', variable: '#001080', constant: '#0070c1', punctuation: '#800000', tag: '#800000', component: '#267f99', attr: '#e50000',
      cssProperty: '#e50000', cssSelector: '#800000', lineNumber: '#6e7681', lineNumberActive: '#171184', selection: '#add6ff', lineHighlight: '#0000000a', cursor: '#000000', indentGuide: '#d3d3d3',
    },
  },
  {
    id: 'midnight',
    label: 'Playground Midnight',
    kind: 'dark',
    ui: { app: '#090b10', sidebar: '#0c0f16', editor: '#0e1117', elevated: '#141924', tabs: '#0c0f16', statusbar: '#10141d', statusFg: '#a3acbd', fg: '#e7eaf0', muted: '#8a93a6', accent: '#8b7cff', accentFg: '#ffffff' },
    syntax: {
      fg: '#e7eaf0', comment: '#6d7588', keyword: '#c4b5fd', control: '#f0abfc', string: '#c6e7c2', number: '#f0c989', regexp: '#fda4af',
      type: '#7dd3fc', fn: '#93c5fd', variable: '#e7eaf0', constant: '#fcd34d', punctuation: '#6d7588', tag: '#f472b6', component: '#7dd3fc', attr: '#c4b5fd',
      cssProperty: '#7dd3fc', cssSelector: '#f472b6', lineNumber: '#4c5568', lineNumberActive: '#c4b5fd', selection: '#8b7cff40', lineHighlight: '#ffffff0a', cursor: '#d8d2ff', indentGuide: '#222838',
    },
  },
  {
    id: 'one-dark-pro',
    label: 'One Dark Pro',
    kind: 'dark',
    ui: { app: '#21252b', sidebar: '#21252b', editor: '#282c34', elevated: '#2c313a', tabs: '#21252b', statusbar: '#21252b', statusFg: '#9da5b4', fg: '#d7dae0', muted: '#8b929f', accent: '#528bff', accentFg: '#ffffff' },
    syntax: {
      fg: '#abb2bf', comment: '#7f848e', keyword: '#c678dd', control: '#c678dd', string: '#98c379', number: '#d19a66', regexp: '#56b6c2',
      type: '#e5c07b', fn: '#61afef', variable: '#e06c75', constant: '#d19a66', punctuation: '#abb2bf', tag: '#e06c75', component: '#e5c07b', attr: '#d19a66',
      cssProperty: '#abb2bf', cssSelector: '#e06c75', lineNumber: '#495162', lineNumberActive: '#abb2bf', selection: '#3e4451', lineHighlight: '#2c313c', cursor: '#528bff', indentGuide: '#3b4048',
    },
  },
  {
    id: 'dracula',
    label: 'Dracula',
    kind: 'dark',
    colorful: true,
    ui: { app: '#191a21', sidebar: '#21222c', editor: '#282a36', elevated: '#343746', tabs: '#191a21', statusbar: '#bd93f9', statusFg: '#191a21', fg: '#f8f8f2', muted: '#a4a8c4', accent: '#bd93f9', accentFg: '#191a21' },
    syntax: {
      fg: '#f8f8f2', comment: '#6272a4', keyword: '#ff79c6', control: '#ff79c6', string: '#f1fa8c', number: '#bd93f9', regexp: '#ff5555',
      type: '#8be9fd', fn: '#50fa7b', variable: '#f8f8f2', constant: '#bd93f9', punctuation: '#f8f8f2', tag: '#ff79c6', component: '#8be9fd', attr: '#50fa7b',
      cssProperty: '#8be9fd', cssSelector: '#50fa7b', lineNumber: '#6272a4', lineNumberActive: '#f8f8f2', selection: '#44475a', lineHighlight: '#44475a75', cursor: '#f8f8f0', indentGuide: '#3b3f51',
    },
  },
  {
    id: 'monokai',
    label: 'Monokai',
    kind: 'dark',
    colorful: true,
    ui: { app: '#1e1f1c', sidebar: '#1e1f1c', editor: '#272822', elevated: '#34352f', tabs: '#1e1f1c', statusbar: '#414339', statusFg: '#f8f8f2', fg: '#f8f8f2', muted: '#a59f85', accent: '#a6e22e', accentFg: '#1e1f1c' },
    syntax: {
      fg: '#f8f8f2', comment: '#88846f', keyword: '#f92672', control: '#f92672', string: '#e6db74', number: '#ae81ff', regexp: '#e6db74',
      type: '#66d9ef', fn: '#a6e22e', variable: '#f8f8f2', constant: '#ae81ff', punctuation: '#f8f8f2', tag: '#f92672', component: '#66d9ef', attr: '#a6e22e',
      cssProperty: '#66d9ef', cssSelector: '#a6e22e', lineNumber: '#90908a', lineNumberActive: '#c2c2bf', selection: '#878b9180', lineHighlight: '#3e3d32', cursor: '#f8f8f0', indentGuide: '#464741',
    },
  },
  {
    id: 'github-dark',
    label: 'GitHub Dark',
    kind: 'dark',
    ui: { app: '#010409', sidebar: '#010409', editor: '#0d1117', elevated: '#161b22', tabs: '#010409', statusbar: '#0d1117', statusFg: '#7d8590', fg: '#e6edf3', muted: '#8b949e', accent: '#2f81f7', accentFg: '#ffffff' },
    syntax: {
      fg: '#e6edf3', comment: '#8b949e', keyword: '#ff7b72', control: '#ff7b72', string: '#a5d6ff', number: '#79c0ff', regexp: '#7ee787',
      type: '#ffa657', fn: '#d2a8ff', variable: '#ffa657', constant: '#79c0ff', punctuation: '#e6edf3', tag: '#7ee787', component: '#7ee787', attr: '#79c0ff',
      cssProperty: '#79c0ff', cssSelector: '#7ee787', lineNumber: '#6e7681', lineNumberActive: '#e6edf3', selection: '#264f78', lineHighlight: '#6e76811a', cursor: '#e6edf3', indentGuide: '#21262d',
    },
  },
  {
    id: 'github-light',
    label: 'GitHub Light',
    kind: 'light',
    ui: { app: '#f6f8fa', sidebar: '#f6f8fa', editor: '#ffffff', elevated: '#ffffff', tabs: '#f6f8fa', statusbar: '#f6f8fa', statusFg: '#57606a', fg: '#1f2328', muted: '#656d76', accent: '#0969da', accentFg: '#ffffff' },
    syntax: {
      fg: '#1f2328', comment: '#6e7781', keyword: '#cf222e', control: '#cf222e', string: '#0a3069', number: '#0550ae', regexp: '#116329',
      type: '#953800', fn: '#8250df', variable: '#953800', constant: '#0550ae', punctuation: '#1f2328', tag: '#116329', component: '#116329', attr: '#0550ae',
      cssProperty: '#0550ae', cssSelector: '#116329', lineNumber: '#8c959f', lineNumberActive: '#1f2328', selection: '#0969da33', lineHighlight: '#eaeef280', cursor: '#0969da', indentGuide: '#d0d7de',
    },
  },
  {
    id: 'night-owl',
    label: 'Night Owl',
    kind: 'dark',
    colorful: true,
    ui: { app: '#011627', sidebar: '#011627', editor: '#011627', elevated: '#0b2942', tabs: '#01111d', statusbar: '#011627', statusFg: '#5f7e97', fg: '#d6deeb', muted: '#89a4bb', accent: '#7e57c2', accentFg: '#ffffff' },
    syntax: {
      fg: '#d6deeb', comment: '#637777', keyword: '#c792ea', control: '#c792ea', string: '#ecc48d', number: '#f78c6c', regexp: '#5ca7e4',
      type: '#ffcb8b', fn: '#82aaff', variable: '#d6deeb', constant: '#82aaff', punctuation: '#7fdbca', tag: '#caece6', component: '#ffcb6b', attr: '#c5e478',
      cssProperty: '#80cbc4', cssSelector: '#c5e478', lineNumber: '#4b6479', lineNumberActive: '#c5e4fd', selection: '#1d3b53', lineHighlight: '#0b2942', cursor: '#80a4c2', indentGuide: '#5e81ce52',
    },
  },
  {
    id: 'tokyo-night',
    label: 'Tokyo Night',
    kind: 'dark',
    colorful: true,
    ui: { app: '#16161e', sidebar: '#16161e', editor: '#1a1b26', elevated: '#1f2335', tabs: '#16161e', statusbar: '#16161e', statusFg: '#787c99', fg: '#c0caf5', muted: '#8089b3', accent: '#7aa2f7', accentFg: '#16161e' },
    syntax: {
      fg: '#a9b1d6', comment: '#565f89', keyword: '#bb9af7', control: '#bb9af7', string: '#9ece6a', number: '#ff9e64', regexp: '#b4f9f8',
      type: '#2ac3de', fn: '#7aa2f7', variable: '#c0caf5', constant: '#ff9e64', punctuation: '#89ddff', tag: '#f7768e', component: '#2ac3de', attr: '#bb9af7',
      cssProperty: '#7dcfff', cssSelector: '#9ece6a', lineNumber: '#3b3f5c', lineNumberActive: '#737aa2', selection: '#515c7e4d', lineHighlight: '#1e202e', cursor: '#c0caf5', indentGuide: '#292e42',
    },
  },
  {
    id: 'catppuccin-mocha',
    label: 'Catppuccin Mocha',
    kind: 'dark',
    colorful: true,
    ui: { app: '#11111b', sidebar: '#181825', editor: '#1e1e2e', elevated: '#313244', tabs: '#181825', statusbar: '#181825', statusFg: '#bac2de', fg: '#cdd6f4', muted: '#a6adc8', accent: '#cba6f7', accentFg: '#11111b' },
    syntax: {
      fg: '#cdd6f4', comment: '#7f849c', keyword: '#cba6f7', control: '#cba6f7', string: '#a6e3a1', number: '#fab387', regexp: '#f5c2e7',
      type: '#f9e2af', fn: '#89b4fa', variable: '#cdd6f4', constant: '#fab387', punctuation: '#94e2d5', tag: '#89b4fa', component: '#f9e2af', attr: '#f9e2af',
      cssProperty: '#89b4fa', cssSelector: '#f5c2e7', lineNumber: '#6c7086', lineNumberActive: '#b4befe', selection: '#585b7066', lineHighlight: '#313244aa', cursor: '#f5e0dc', indentGuide: '#313244',
    },
  },
  {
    id: 'synthwave',
    label: "SynthWave '84",
    kind: 'dark',
    colorful: true,
    ui: { app: '#171520', sidebar: '#1e1a2e', editor: '#262335', elevated: '#2a2139', tabs: '#1e1a2e', statusbar: '#ff7edb', statusFg: '#171520', fg: '#ffffff', muted: '#b6b1d4', accent: '#ff7edb', accentFg: '#171520' },
    syntax: {
      fg: '#ffffff', comment: '#848bbd', keyword: '#fede5d', control: '#fede5d', string: '#ff8b39', number: '#f97e72', regexp: '#f97e72',
      type: '#fe4450', fn: '#36f9f6', variable: '#ff7edb', constant: '#f97e72', punctuation: '#36f9f6', tag: '#72f1b8', component: '#fe4450', attr: '#fede5d',
      cssProperty: '#72f1b8', cssSelector: '#ff7edb', lineNumber: '#ffffff73', lineNumberActive: '#ffffffcc', selection: '#ffffff20', lineHighlight: '#ffffff0d', cursor: '#f97e72', indentGuide: '#444251',
    },
  },
  {
    id: 'shades-of-purple',
    label: 'Shades of Purple',
    kind: 'dark',
    colorful: true,
    ui: { app: '#1e1e3f', sidebar: '#222244', editor: '#2d2b55', elevated: '#28284e', tabs: '#222244', statusbar: '#1e1e3f', statusFg: '#a599e9', fg: '#ffffff', muted: '#a599e9', accent: '#fad000', accentFg: '#1e1e3f' },
    syntax: {
      fg: '#ffffff', comment: '#b362ff', keyword: '#ff9d00', control: '#ff9d00', string: '#a5ff90', number: '#ff628c', regexp: '#fb94ff',
      type: '#9effff', fn: '#fad000', variable: '#9effff', constant: '#ff628c', punctuation: '#e1efff', tag: '#9effff', component: '#fad000', attr: '#ffb454',
      cssProperty: '#9effff', cssSelector: '#fad000', lineNumber: '#a599e9', lineNumberActive: '#ffffff', selection: '#b362ff88', lineHighlight: '#1f1f41', cursor: '#fad000', indentGuide: '#a599e94d',
    },
  },
  {
    id: 'solarized-light',
    label: 'Solarized Light',
    kind: 'light',
    ui: { app: '#eee8d5', sidebar: '#eee8d5', editor: '#fdf6e3', elevated: '#fdf6e3', tabs: '#eee8d5', statusbar: '#eee8d5', statusFg: '#586e75', fg: '#073642', muted: '#657b83', accent: '#268bd2', accentFg: '#fdf6e3' },
    syntax: {
      fg: '#657b83', comment: '#93a1a1', keyword: '#859900', control: '#859900', string: '#2aa198', number: '#d33682', regexp: '#dc322f',
      type: '#b58900', fn: '#268bd2', variable: '#268bd2', constant: '#cb4b16', punctuation: '#93a1a1', tag: '#268bd2', component: '#b58900', attr: '#93a1a1',
      cssProperty: '#859900', cssSelector: '#268bd2', lineNumber: '#93a1a1', lineNumberActive: '#567983', selection: '#eee8d5', lineHighlight: '#eee8d5', cursor: '#657b83', indentGuide: '#93a1a180',
    },
  },
  {
    id: 'nord',
    label: 'Nord',
    kind: 'dark',
    ui: { app: '#2e3440', sidebar: '#2e3440', editor: '#2e3440', elevated: '#3b4252', tabs: '#2e3440', statusbar: '#3b4252', statusFg: '#d8dee9', fg: '#d8dee9', muted: '#a3adbf', accent: '#88c0d0', accentFg: '#2e3440' },
    syntax: { fg: '#d8dee9', comment: '#7b88a1', keyword: '#81a1c1', control: '#81a1c1', string: '#a3be8c', number: '#b48ead', regexp: '#ebcb8b', type: '#8fbcbb', fn: '#88c0d0', variable: '#d8dee9', constant: '#b48ead', punctuation: '#eceff4', tag: '#81a1c1', component: '#8fbcbb', attr: '#8fbcbb', cssProperty: '#88c0d0', cssSelector: '#81a1c1', lineNumber: '#4c566a', lineNumberActive: '#d8dee9', selection: '#434c5e', lineHighlight: '#3b4252', cursor: '#d8dee9', indentGuide: '#434c5e' },
  },
  {
    id: 'gruvbox-dark',
    label: 'Gruvbox Dark',
    kind: 'dark',
    ui: { app: '#1d2021', sidebar: '#1d2021', editor: '#282828', elevated: '#32302f', tabs: '#1d2021', statusbar: '#3c3836', statusFg: '#ebdbb2', fg: '#ebdbb2', muted: '#a89984', accent: '#fe8019', accentFg: '#1d2021' },
    syntax: { fg: '#ebdbb2', comment: '#928374', keyword: '#fb4934', control: '#fb4934', string: '#b8bb26', number: '#d3869b', regexp: '#b8bb26', type: '#fabd2f', fn: '#b8bb26', variable: '#83a598', constant: '#d3869b', punctuation: '#a89984', tag: '#8ec07c', component: '#fabd2f', attr: '#fabd2f', cssProperty: '#83a598', cssSelector: '#fabd2f', lineNumber: '#7c6f64', lineNumberActive: '#fabd2f', selection: '#504945', lineHighlight: '#3c383680', cursor: '#ebdbb2', indentGuide: '#3c3836' },
  },
  {
    id: 'rose-pine',
    label: 'Rosé Pine',
    kind: 'dark',
    colorful: true,
    ui: { app: '#191724', sidebar: '#191724', editor: '#191724', elevated: '#1f1d2e', tabs: '#191724', statusbar: '#1f1d2e', statusFg: '#e0def4', fg: '#e0def4', muted: '#908caa', accent: '#ebbcba', accentFg: '#191724' },
    syntax: { fg: '#e0def4', comment: '#6e6a86', keyword: '#31748f', control: '#31748f', string: '#f6c177', number: '#ebbcba', regexp: '#eb6f92', type: '#9ccfd8', fn: '#ebbcba', variable: '#e0def4', constant: '#ebbcba', punctuation: '#908caa', tag: '#9ccfd8', component: '#9ccfd8', attr: '#c4a7e7', cssProperty: '#9ccfd8', cssSelector: '#ebbcba', lineNumber: '#6e6a86', lineNumberActive: '#e0def4', selection: '#403d52', lineHighlight: '#21202e', cursor: '#e0def4', indentGuide: '#26233a' },
  },
  {
    id: 'ayu-mirage',
    label: 'Ayu Mirage',
    kind: 'dark',
    ui: { app: '#1f2430', sidebar: '#1f2430', editor: '#242936', elevated: '#1c212b', tabs: '#1f2430', statusbar: '#1f2430', statusFg: '#707a8c', fg: '#cccac2', muted: '#8a9199', accent: '#ffcc66', accentFg: '#1f2430' },
    syntax: { fg: '#cccac2', comment: '#6c7a8b', keyword: '#ffad66', control: '#ffad66', string: '#d5ff80', number: '#dfbfff', regexp: '#95e6cb', type: '#73d0ff', fn: '#ffd173', variable: '#cccac2', constant: '#dfbfff', punctuation: '#cccac2b3', tag: '#5ccfe6', component: '#73d0ff', attr: '#ffd173', cssProperty: '#5ccfe6', cssSelector: '#ffd173', lineNumber: '#8a919966', lineNumberActive: '#8a9199', selection: '#409fff40', lineHighlight: '#1a1f29', cursor: '#ffcc66', indentGuide: '#8a91992e' },
  },
  {
    id: 'everforest-dark',
    label: 'Everforest Dark',
    kind: 'dark',
    ui: { app: '#232a2e', sidebar: '#232a2e', editor: '#2d353b', elevated: '#343f44', tabs: '#232a2e', statusbar: '#2d353b', statusFg: '#d3c6aa', fg: '#d3c6aa', muted: '#9da9a0', accent: '#a7c080', accentFg: '#2d353b' },
    syntax: { fg: '#d3c6aa', comment: '#859289', keyword: '#e67e80', control: '#e67e80', string: '#a7c080', number: '#d699b6', regexp: '#e69875', type: '#dbbc7f', fn: '#a7c080', variable: '#7fbbb3', constant: '#d699b6', punctuation: '#9da9a0', tag: '#e69875', component: '#dbbc7f', attr: '#83c092', cssProperty: '#7fbbb3', cssSelector: '#e69875', lineNumber: '#7a8478', lineNumberActive: '#9da9a0', selection: '#475258', lineHighlight: '#343f44', cursor: '#d3c6aa', indentGuide: '#4f585e' },
  },
  {
    id: 'kanagawa',
    label: 'Kanagawa Wave',
    kind: 'dark',
    ui: { app: '#16161d', sidebar: '#181820', editor: '#1f1f28', elevated: '#223249', tabs: '#16161d', statusbar: '#16161d', statusFg: '#c8c093', fg: '#dcd7ba', muted: '#a6a69c', accent: '#7e9cd8', accentFg: '#16161d' },
    syntax: { fg: '#dcd7ba', comment: '#727169', keyword: '#957fb8', control: '#957fb8', string: '#98bb6c', number: '#d27e99', regexp: '#e46876', type: '#7aa89f', fn: '#7e9cd8', variable: '#dcd7ba', constant: '#ffa066', punctuation: '#9cabca', tag: '#7e9cd8', component: '#7aa89f', attr: '#e6c384', cssProperty: '#7fb4ca', cssSelector: '#e6c384', lineNumber: '#54546d', lineNumberActive: '#ff9e3b', selection: '#2d4f67', lineHighlight: '#2a2a37', cursor: '#c8c093', indentGuide: '#363646' },
  },
  {
    id: 'cobalt2',
    label: 'Cobalt2',
    kind: 'dark',
    colorful: true,
    ui: { app: '#15232d', sidebar: '#15232d', editor: '#193549', elevated: '#1f4662', tabs: '#15232d', statusbar: '#15232d', statusFg: '#ffffff', fg: '#ffffff', muted: '#aaaaaa', accent: '#ffc600', accentFg: '#15232d' },
    syntax: { fg: '#ffffff', comment: '#0088ff', keyword: '#ff9d00', control: '#ff9d00', string: '#a5ff90', number: '#ff628c', regexp: '#80ffbb', type: '#80ffbb', fn: '#ffc600', variable: '#9effff', constant: '#ff628c', punctuation: '#e1efff', tag: '#9effff', component: '#80ffbb', attr: '#ffc600', cssProperty: '#9effff', cssSelector: '#ffc600', lineNumber: '#aaaaaa', lineNumberActive: '#ffffff', selection: '#0050a4', lineHighlight: '#1f4662', cursor: '#ffc600', indentGuide: '#3b5364' },
  },
  {
    id: 'bespin',
    label: 'Bespin',
    kind: 'dark',
    ui: { app: '#1e1915', sidebar: '#1e1915', editor: '#28211c', elevated: '#36312c', tabs: '#1e1915', statusbar: '#36312c', statusFg: '#d4d0ab', fg: '#d4d0ab', muted: '#8a8986', accent: '#cf7d34', accentFg: '#1e1915' },
    syntax: { fg: '#bdae9d', comment: '#937121', keyword: '#cf6a4c', control: '#cf6a4c', string: '#f9ee98', number: '#9b859d', regexp: '#e9c062', type: '#cf7d34', fn: '#e9c062', variable: '#7587a6', constant: '#9b859d', punctuation: '#bdae9d', tag: '#cf6a4c', component: '#cf7d34', attr: '#9b703f', cssProperty: '#7587a6', cssSelector: '#cf6a4c', lineNumber: '#666666', lineNumberActive: '#d4d0ab', selection: '#4c4a49', lineHighlight: '#ffffff0a', cursor: '#a7a7a7', indentGuide: '#3a332d' },
  },
  {
    id: 'blackboard',
    label: 'Blackboard',
    kind: 'dark',
    ui: { app: '#080b18', sidebar: '#080b18', editor: '#0c1021', elevated: '#161b33', tabs: '#080b18', statusbar: '#161b33', statusFg: '#f8f8f8', fg: '#f8f8f8', muted: '#8b90a8', accent: '#fbde2d', accentFg: '#0c1021' },
    syntax: { fg: '#f8f8f8', comment: '#aeaeae', keyword: '#fbde2d', control: '#fbde2d', string: '#61ce3c', number: '#d8fa3c', regexp: '#e9c062', type: '#8da6ce', fn: '#ff6400', variable: '#f8f8f8', constant: '#d8fa3c', punctuation: '#f8f8f8', tag: '#8da6ce', component: '#ff6400', attr: '#8da6ce', cssProperty: '#8da6ce', cssSelector: '#fbde2d', lineNumber: '#888888', lineNumberActive: '#f8f8f8', selection: '#253b76', lineHighlight: '#ffffff0f', cursor: '#a7a7a7', indentGuide: '#22283f' },
  },
  {
    id: 'colorcode',
    label: 'ColorCode',
    kind: 'dark',
    ui: { app: '#14161f', sidebar: '#14161f', editor: '#1a1c27', elevated: '#232634', tabs: '#14161f', statusbar: '#232634', statusFg: '#e6e6f0', fg: '#e6e6f0', muted: '#8c90a8', accent: '#ff79c6', accentFg: '#14161f' },
    syntax: { fg: '#e6e6f0', comment: '#6a7090', keyword: '#ff79c6', control: '#ff5c8a', string: '#7ee787', number: '#ffb86c', regexp: '#ff8a65', type: '#5ad4e6', fn: '#82aaff', variable: '#e6e6f0', constant: '#bd93f9', punctuation: '#a0a4c0', tag: '#ff79c6', component: '#5ad4e6', attr: '#ffd866', cssProperty: '#82aaff', cssSelector: '#ffd866', lineNumber: '#4e5270', lineNumberActive: '#e6e6f0', selection: '#3b3f5c', lineHighlight: '#ffffff08', cursor: '#ff79c6', indentGuide: '#2b2e40' },
  },
  {
    id: 'duotone-dark',
    label: 'Duotone Dark',
    kind: 'dark',
    ui: { app: '#221f2b', sidebar: '#221f2b', editor: '#2a2734', elevated: '#363342', tabs: '#221f2b', statusbar: '#363342', statusFg: '#eeebff', fg: '#d6d1f2', muted: '#8b86a5', accent: '#ffcc99', accentFg: '#2a2734' },
    syntax: { fg: '#eeebff', comment: '#6c6783', keyword: '#ffcc99', control: '#ffcc99', string: '#ffb870', number: '#ffcc99', regexp: '#ffb870', type: '#e09142', fn: '#eeebff', variable: '#9a86fd', constant: '#ffcc99', punctuation: '#6c6783', tag: '#eeebff', component: '#e09142', attr: '#9a86fd', cssProperty: '#9a86fd', cssSelector: '#ffcc99', lineNumber: '#545167', lineNumberActive: '#eeebff', selection: '#4e4a63', lineHighlight: '#ffffff08', cursor: '#ffad5c', indentGuide: '#363342' },
  },
  {
    id: 'lesser-dark',
    label: 'Lesser Dark',
    kind: 'dark',
    ui: { app: '#1e1e1e', sidebar: '#1e1e1e', editor: '#262626', elevated: '#303030', tabs: '#1e1e1e', statusbar: '#303030', statusFg: '#ebefe7', fg: '#ebefe7', muted: '#999999', accent: '#599eff', accentFg: '#ffffff' },
    syntax: { fg: '#ebefe7', comment: '#666666', keyword: '#599eff', control: '#599eff', string: '#bcd279', number: '#b35e4d', regexp: '#f1c436', type: '#92a75c', fn: '#d9bf8c', variable: '#d9bf8c', constant: '#c2b470', punctuation: '#ebefe7', tag: '#669199', component: '#92a75c', attr: '#81a4d5', cssProperty: '#92a75c', cssSelector: '#669199', lineNumber: '#777777', lineNumberActive: '#ebefe7', selection: '#45443b', lineHighlight: '#ffffff08', cursor: '#ffffff', indentGuide: '#3a3a3a' },
  },
  {
    id: 'lucario',
    label: 'Lucario',
    kind: 'dark',
    ui: { app: '#24354a', sidebar: '#24354a', editor: '#2b3e50', elevated: '#34495e', tabs: '#24354a', statusbar: '#34495e', statusFg: '#f8f8f2', fg: '#f8f8f2', muted: '#9aa8b5', accent: '#ff6541', accentFg: '#ffffff' },
    syntax: { fg: '#f8f8f2', comment: '#5c98cd', keyword: '#ff6541', control: '#ff6541', string: '#e6db74', number: '#ca94ff', regexp: '#e6db74', type: '#66d9ef', fn: '#72c05d', variable: '#f8f8f2', constant: '#ca94ff', punctuation: '#66d9ef', tag: '#ff6541', component: '#72c05d', attr: '#66d9ef', cssProperty: '#66d9ef', cssSelector: '#72c05d', lineNumber: '#6c8396', lineNumberActive: '#f8f8f2', selection: '#243443', lineHighlight: '#243443', cursor: '#e6c845', indentGuide: '#3d5468' },
  },
  {
    id: 'material',
    label: 'Material',
    kind: 'dark',
    ui: { app: '#212b30', sidebar: '#212b30', editor: '#263238', elevated: '#2e3c43', tabs: '#212b30', statusbar: '#212b30', statusFg: '#b0bec5', fg: '#eeffff', muted: '#8a9ba3', accent: '#80cbc4', accentFg: '#263238' },
    syntax: { fg: '#eeffff', comment: '#546e7a', keyword: '#c792ea', control: '#c792ea', string: '#c3e88d', number: '#f78c6c', regexp: '#89ddff', type: '#decb6b', fn: '#82aaff', variable: '#eeffff', constant: '#f78c6c', punctuation: '#89ddff', tag: '#f07178', component: '#ffcb6b', attr: '#c792ea', cssProperty: '#b2ccd6', cssSelector: '#c792ea', lineNumber: '#37474f', lineNumberActive: '#b0bec5', selection: '#80cbc433', lineHighlight: '#00000050', cursor: '#ffcc00', indentGuide: '#37474f' },
  },
  {
    id: 'neo',
    label: 'Neo',
    kind: 'light',
    ui: { app: '#f4f4f4', sidebar: '#f4f4f4', editor: '#ffffff', elevated: '#ffffff', tabs: '#f4f4f4', statusbar: '#e6e6e6', statusFg: '#2e383c', fg: '#2e383c', muted: '#75787b', accent: '#1d75b3', accentFg: '#ffffff' },
    syntax: { fg: '#2e383c', comment: '#75787b', keyword: '#1d75b3', control: '#1d75b3', string: '#b35e14', number: '#75438a', regexp: '#b35e14', type: '#047d65', fn: '#047d65', variable: '#2e383c', constant: '#75438a', punctuation: '#2e383c', tag: '#9f2f7f', component: '#047d65', attr: '#047d65', cssProperty: '#1d75b3', cssSelector: '#9f2f7f', lineNumber: '#a0a5a8', lineNumberActive: '#2e383c', selection: '#cfe2f3', lineHighlight: '#f3f6f8', cursor: '#4cc1ff', indentGuide: '#e3e6e8' },
  },
  {
    id: 'tomorrow-night-bright',
    label: 'Tomorrow Night Bright',
    kind: 'dark',
    ui: { app: '#000000', sidebar: '#000000', editor: '#000000', elevated: '#1a1a1a', tabs: '#000000', statusbar: '#1a1a1a', statusFg: '#eaeaea', fg: '#eaeaea', muted: '#969896', accent: '#7aa6da', accentFg: '#000000' },
    syntax: { fg: '#eaeaea', comment: '#969896', keyword: '#c397d8', control: '#d54e53', string: '#b9ca4a', number: '#e78c45', regexp: '#70c0b1', type: '#e7c547', fn: '#7aa6da', variable: '#eaeaea', constant: '#e78c45', punctuation: '#eaeaea', tag: '#d54e53', component: '#e7c547', attr: '#e78c45', cssProperty: '#7aa6da', cssSelector: '#d54e53', lineNumber: '#4b4b4b', lineNumberActive: '#eaeaea', selection: '#424242', lineHighlight: '#2a2a2a', cursor: '#eaeaea', indentGuide: '#2a2a2a' },
  },
  {
    id: 'visual-studio',
    label: 'Visual Studio',
    kind: 'light',
    ui: { app: '#eeeef2', sidebar: '#f5f5f5', editor: '#ffffff', elevated: '#ffffff', tabs: '#eeeef2', statusbar: '#007acc', statusFg: '#ffffff', fg: '#1e1e1e', muted: '#6d6d6d', accent: '#007acc', accentFg: '#ffffff' },
    syntax: { fg: '#000000', comment: '#008000', keyword: '#0000ff', control: '#0000ff', string: '#a31515', number: '#098658', regexp: '#811f3f', type: '#2b91af', fn: '#000000', variable: '#000000', constant: '#0000ff', punctuation: '#000000', tag: '#800000', component: '#2b91af', attr: '#ff0000', cssProperty: '#ff0000', cssSelector: '#800000', lineNumber: '#2b91af', lineNumberActive: '#0b216f', selection: '#add6ff', lineHighlight: '#00000000', cursor: '#000000', indentGuide: '#d3d3d3' },
  },
  {
    id: 'ayu-dark',
    label: 'Ayu Dark',
    kind: 'dark',
    ui: { app: '#0b0e14', sidebar: '#0b0e14', editor: '#0d1017', elevated: '#131721', tabs: '#0b0e14', statusbar: '#0b0e14', statusFg: '#565b66', fg: '#bfbdb6', muted: '#6c7380', accent: '#e6b450', accentFg: '#0b0e14' },
    syntax: { fg: '#bfbdb6', comment: '#636a72', keyword: '#ff8f40', control: '#ff8f40', string: '#aad94c', number: '#d2a6ff', regexp: '#95e6cb', type: '#59c2ff', fn: '#ffb454', variable: '#bfbdb6', constant: '#d2a6ff', punctuation: '#bfbdb6b3', tag: '#39bae6', component: '#59c2ff', attr: '#ffb454', cssProperty: '#39bae6', cssSelector: '#ffb454', lineNumber: '#6c738099', lineNumberActive: '#6c7380', selection: '#409fff4d', lineHighlight: '#131721', cursor: '#e6b450', indentGuide: '#6c738033' },
  },
  {
    id: 'catppuccin-latte',
    label: 'Catppuccin Latte',
    kind: 'light',
    ui: { app: '#e6e9ef', sidebar: '#e6e9ef', editor: '#eff1f5', elevated: '#eff1f5', tabs: '#e6e9ef', statusbar: '#dce0e8', statusFg: '#4c4f69', fg: '#4c4f69', muted: '#6c6f85', accent: '#8839ef', accentFg: '#eff1f5' },
    syntax: { fg: '#4c4f69', comment: '#8c8fa1', keyword: '#8839ef', control: '#8839ef', string: '#40a02b', number: '#fe640b', regexp: '#ea76cb', type: '#df8e1d', fn: '#1e66f5', variable: '#4c4f69', constant: '#fe640b', punctuation: '#7c7f93', tag: '#1e66f5', component: '#df8e1d', attr: '#df8e1d', cssProperty: '#1e66f5', cssSelector: '#8839ef', lineNumber: '#8c8fa1', lineNumberActive: '#7287fd', selection: '#acb0be80', lineHighlight: '#e6e9ef', cursor: '#dc8a78', indentGuide: '#ccd0da' },
  },
  {
    id: 'high-contrast',
    label: 'High Contrast',
    kind: 'contrast',
    ui: { app: '#000000', sidebar: '#000000', editor: '#000000', elevated: '#0c0c0c', tabs: '#000000', statusbar: '#000000', statusFg: '#ffffff', fg: '#ffffff', muted: '#d0d0d0', accent: '#f38518', accentFg: '#000000' },
    syntax: {
      fg: '#ffffff', comment: '#7ca668', keyword: '#569cd6', control: '#c586c0', string: '#ce9178', number: '#b5cea8', regexp: '#d16969',
      type: '#4ec9b0', fn: '#dcdcaa', variable: '#9cdcfe', constant: '#4fc1ff', punctuation: '#ffffff', tag: '#569cd6', component: '#4ec9b0', attr: '#9cdcfe',
      cssProperty: '#9cdcfe', cssSelector: '#d7ba7d', lineNumber: '#ffffff', lineNumberActive: '#f38518', selection: '#ffffff40', lineHighlight: '#ffffff00', cursor: '#ffffff', indentGuide: '#ffffff40',
    },
  },
]

export const DEFAULT_THEME_ID = DARK_PLUS.id

const LEGACY_IDS: Record<string, string> = { dark: DARK_PLUS.id, light: 'light-plus', contrast: 'high-contrast' }

export function resolveThemeId(id: unknown) {
  if (typeof id !== 'string') return DEFAULT_THEME_ID
  const mapped = LEGACY_IDS[id] ?? id
  return THEMES.some((theme) => theme.id === mapped) ? mapped : DEFAULT_THEME_ID
}

export function themeById(id: string) {
  return THEMES.find((theme) => theme.id === id) ?? DARK_PLUS
}

function hexToRgb(hex: string) {
  const raw = hex.replace('#', '')
  const full = raw.length === 3 ? raw.split('').map((c) => c + c).join('') : raw.slice(0, 6)
  const value = Number.parseInt(full, 16)
  return `${(value >> 16) & 255} ${(value >> 8) & 255} ${value & 255}`
}

export function applyThemeVariables(theme: ThemeDef, root: HTMLElement = document.documentElement) {
  const { ui, syntax } = theme
  const vars: Record<string, string> = {
    '--c-app': hexToRgb(ui.app),
    '--c-sidebar': hexToRgb(ui.sidebar),
    '--c-editor': hexToRgb(ui.editor),
    '--c-elevated': hexToRgb(ui.elevated),
    '--c-tabs': hexToRgb(ui.tabs),
    '--c-statusbar': hexToRgb(ui.statusbar),
    '--c-status-fg': hexToRgb(ui.statusFg),
    '--c-fg': hexToRgb(ui.fg),
    '--c-muted': hexToRgb(ui.muted),
    '--c-accent': hexToRgb(ui.accent),
    '--c-accent-fg': hexToRgb(ui.accentFg),
    '--syn-fg': syntax.fg,
    '--syn-tag': syntax.tag,
    '--syn-component': syntax.component,
    '--syn-attr': syntax.attr,
    '--syn-punctuation': syntax.punctuation,
    '--syn-fn': syntax.fn,
    '--syn-control': syntax.control,
    '--syn-variable': syntax.variable,
  }
  for (const [key, value] of Object.entries(vars)) root.style.setProperty(key, value)
  root.dataset.theme = theme.kind
  root.dataset.themeId = theme.id
  root.style.colorScheme = theme.kind === 'light' ? 'light' : 'dark'
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', ui.app)
}

const strip = (color: string) => color.replace('#', '')

export function monacoThemeData(theme: ThemeDef) {
  const s = theme.syntax
  const ui = theme.ui
  const rules = [
    { token: '', foreground: strip(s.fg) },
    { token: 'comment', foreground: strip(s.comment), fontStyle: 'italic' },
    { token: 'comment.doc', foreground: strip(s.comment), fontStyle: 'italic' },
    { token: 'keyword', foreground: strip(s.keyword) },
    { token: 'keyword.flow', foreground: strip(s.control) },
    { token: 'string', foreground: strip(s.string) },
    { token: 'string.escape', foreground: strip(s.constant) },
    { token: 'string.html', foreground: strip(s.string) },
    { token: 'number', foreground: strip(s.number) },
    { token: 'regexp', foreground: strip(s.regexp) },
    { token: 'type', foreground: strip(s.type) },
    { token: 'type.identifier', foreground: strip(s.type) },
    { token: 'identifier', foreground: strip(s.variable) },
    { token: 'delimiter', foreground: strip(s.fg) },
    { token: 'delimiter.bracket', foreground: strip(s.fg) },
    { token: 'operator', foreground: strip(s.fg) },
    { token: 'tag', foreground: strip(s.tag) },
    { token: 'tag.html', foreground: strip(s.tag) },
    { token: 'metatag', foreground: strip(s.keyword) },
    { token: 'metatag.content.html', foreground: strip(s.string) },
    { token: 'metatag.html', foreground: strip(s.keyword) },
    { token: 'delimiter.html', foreground: strip(s.punctuation) },
    { token: 'attribute.name', foreground: strip(s.attr) },
    { token: 'attribute.name.html', foreground: strip(s.attr) },
    { token: 'attribute.value', foreground: strip(s.string) },
    { token: 'attribute.value.html', foreground: strip(s.string) },
    { token: 'attribute.name.css', foreground: strip(s.cssProperty) },
    { token: 'attribute.value.css', foreground: strip(s.string) },
    { token: 'attribute.value.number.css', foreground: strip(s.number) },
    { token: 'attribute.value.unit.css', foreground: strip(s.number) },
    { token: 'attribute.value.hex.css', foreground: strip(s.constant) },
    { token: 'tag.css', foreground: strip(s.cssSelector) },
    { token: 'keyword.css', foreground: strip(s.control) },
    { token: 'delimiter.css', foreground: strip(s.fg) },
    { token: 'string.key.json', foreground: strip(s.variable) },
    { token: 'string.value.json', foreground: strip(s.string) },
  ]
  const match = theme.kind === 'light' ? '#0066bf' : theme.kind === 'contrast' ? '#ffd08a' : s.constant
  return {
    base: (theme.kind === 'light' ? 'vs' : theme.kind === 'contrast' ? 'hc-black' : 'vs-dark') as 'vs' | 'vs-dark' | 'hc-black',
    inherit: true,
    rules,
    colors: {
      'editor.background': ui.editor,
      'editor.foreground': s.fg,
      'editorLineNumber.foreground': s.lineNumber,
      'editorLineNumber.activeForeground': s.lineNumberActive,
      'editor.selectionBackground': s.selection,
      'editor.inactiveSelectionBackground': `${s.selection.slice(0, 7)}80`,
      'editor.lineHighlightBackground': s.lineHighlight,
      'editor.lineHighlightBorder': '#00000000',
      'editorCursor.foreground': s.cursor,
      'editorIndentGuide.background1': s.indentGuide,
      'editorIndentGuide.activeBackground1': s.lineNumberActive,
      'editorWidget.background': ui.elevated,
      'editorWidget.border': `${ui.fg}26`,
      'editorSuggestWidget.background': ui.elevated,
      'editorSuggestWidget.border': `${ui.fg}26`,
      'editorSuggestWidget.foreground': ui.fg,
      'editorSuggestWidget.selectedBackground': theme.kind === 'contrast' ? '#f3851833' : `${ui.accent}40`,
      'editorSuggestWidget.selectedForeground': ui.fg,
      'editorSuggestWidget.selectedIconForeground': ui.fg,
      'editorSuggestWidget.highlightForeground': match,
      'editorSuggestWidget.focusHighlightForeground': match,
      'list.highlightForeground': match,
      'list.focusHighlightForeground': match,
      'list.focusOutline': theme.kind === 'contrast' ? ui.accent : '#00000000',
      'editorHoverWidget.background': ui.elevated,
      'editorHoverWidget.border': `${ui.fg}26`,
      'editorStickyScroll.background': ui.editor,
      'scrollbarSlider.background': `${ui.muted}33`,
      'scrollbarSlider.hoverBackground': `${ui.muted}55`,
      'minimap.background': ui.editor,
      'editorBracketHighlight.foreground1': s.tag,
      'editorBracketHighlight.foreground2': s.control,
      'editorBracketHighlight.foreground3': s.fn,
      'editorBracketHighlight.foreground4': s.component,
      'editorBracketHighlight.foreground5': s.string,
      'editorBracketHighlight.foreground6': s.attr,
      'editorBracketHighlight.unexpectedBracket.foreground': '#f14c4c',
      'editorError.foreground': theme.kind === 'light' ? '#e51400' : '#f14c4c',
      'editorWarning.foreground': theme.kind === 'light' ? '#bf8803' : '#e2b93d',
      'editorInfo.foreground': theme.kind === 'light' ? '#1a85ff' : '#3794ff',
      'editorOverviewRuler.errorForeground': '#f14c4ccc',
      'editorOverviewRuler.warningForeground': '#e2b93dcc',
      'focusBorder': `${ui.accent}00`,
    },
  }
}
