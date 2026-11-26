import type { editor as EditorApi } from 'monaco-editor'
import { settingsStore } from './settings'

const COLORS = ['#ff6b9d', '#ffd166', '#06d6a0', '#4cc9f0', '#b388ff', '#ff9f1c']
const MAX_PARTICLES = 80

export function attachPowerMode(editor: EditorApi.IStandaloneCodeEditor) {
  const root = editor.getContainerDomNode()
  if (getComputedStyle(root).position === 'static') root.style.position = 'relative'
  const layer = document.createElement('div')
  layer.className = 'power-layer'
  const combo = document.createElement('div')
  combo.className = 'power-combo'
  combo.setAttribute('data-testid', 'power-combo')
  layer.appendChild(combo)
  root.appendChild(layer)
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  let count = 0
  let comboTimer = 0
  let alive = 0

  const burst = () => {
    const position = editor.getPosition()
    if (!position) return
    const point = editor.getScrolledVisiblePosition(position)
    if (!point) return
    const amount = Math.min(10, 4 + Math.floor(count / 15))
    for (let index = 0; index < amount && alive < MAX_PARTICLES; index += 1) {
      const particle = document.createElement('span')
      particle.className = 'power-particle'
      const angle = Math.random() * Math.PI * 2
      const distance = 14 + Math.random() * 26
      particle.style.left = `${point.left}px`
      particle.style.top = `${point.top + point.height / 2}px`
      particle.style.background = COLORS[(count + index) % COLORS.length]
      particle.style.setProperty('--dx', `${Math.cos(angle) * distance}px`)
      particle.style.setProperty('--dy', `${Math.sin(angle) * distance - 10}px`)
      alive += 1
      particle.addEventListener('animationend', () => {
        particle.remove()
        alive -= 1
      })
      layer.appendChild(particle)
    }
  }

  const subscription = editor.onDidChangeModelContent((event) => {
    if (!settingsStore.get().powerMode || event.isFlush || !editor.hasTextFocus()) return
    if (!event.changes.some((change) => change.text.length > 0 && change.text.length < 4)) return
    count += 1
    window.clearTimeout(comboTimer)
    comboTimer = window.setTimeout(() => {
      count = 0
      combo.classList.remove('power-combo-on')
    }, 1600)
    if (count >= 5) {
      combo.textContent = `${count}× combo`
      combo.classList.add('power-combo-on')
      combo.classList.remove('power-combo-bump')
      void combo.offsetWidth
      combo.classList.add('power-combo-bump')
    }
    if (!reduced.matches) burst()
  })

  return () => {
    subscription.dispose()
    window.clearTimeout(comboTimer)
    layer.remove()
  }
}
