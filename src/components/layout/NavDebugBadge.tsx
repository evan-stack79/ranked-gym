import { useEffect, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import type { TabId } from '../../types'

export interface NavDebugBadgeProps {
  activeTab: TabId
  showBottomNav: boolean
  chromeHidden: boolean
  hideBottomNav: boolean
  keyboardOpen: boolean
  streakCelebrationActive: boolean
  bottomNavObscured: boolean
  edgeToEdge: boolean
}

const BADGE_STYLE: CSSProperties = {
  position: 'fixed',
  top: 'calc(env(safe-area-inset-top) + 64px)',
  left: 8,
  right: 8,
  zIndex: 2147483647,
  pointerEvents: 'none',
  background: 'rgba(200,0,0,.9)',
  color: '#fff',
  font: '11px/1.3 monospace',
  padding: 6,
  whiteSpace: 'pre-wrap',
}

function roundRect(rect: DOMRect) {
  return {
    top: Math.round(rect.top),
    bottom: Math.round(rect.bottom),
    left: Math.round(rect.left),
    width: Math.round(rect.width),
    height: Math.round(rect.height),
  }
}

function measureSafeBottomPx(): number {
  const probe = document.createElement('div')
  probe.setAttribute('aria-hidden', 'true')
  probe.style.cssText =
    'position:fixed;left:0;bottom:0;width:0;height:env(safe-area-inset-bottom);visibility:hidden;pointer-events:none;'
  document.body.appendChild(probe)
  const height = probe.getBoundingClientRect().height
  probe.remove()
  return height
}

function dataAttrs(el: Element): string {
  return Array.from(el.attributes)
    .filter((attr) => attr.name.startsWith('data-'))
    .map((attr) => `${attr.name}=${JSON.stringify(attr.value)}`)
    .join(' ')
}

function collectLines(props: NavDebugBadgeProps): string {
  const sha = import.meta.env.VITE_GIT_SHA?.slice(0, 7) ?? '?'
  const {
    activeTab,
    showBottomNav,
    chromeHidden,
    hideBottomNav,
    keyboardOpen,
    streakCelebrationActive,
    bottomNavObscured,
    edgeToEdge,
  } = props

  const host = document.querySelector('[data-bottom-nav-host]')
  let hostLine = 'host= : missing'
  if (host instanceof HTMLElement) {
    const cs = getComputedStyle(host)
    hostLine = `host= : yes display=${cs.display} visibility=${cs.visibility} opacity=${cs.opacity} transform=${cs.transform}`
  }

  const nav = document.querySelector('[data-bottom-nav-variant]')
  let navLine = 'nav= : missing'
  if (nav instanceof HTMLElement) {
    const r = roundRect(nav.getBoundingClientRect())
    const cs = getComputedStyle(nav)
    navLine = `nav= : yes top=${r.top} bottom=${r.bottom} left=${r.left} width=${r.width} height=${r.height} display=${cs.display} visibility=${cs.visibility} opacity=${cs.opacity}`
  }

  const shell = document.querySelector('[data-app-shell]')
  const shellH =
    shell instanceof HTMLElement ? Math.round(shell.getBoundingClientRect().height) : '?'
  const vv = window.visualViewport?.height
  const vhLine = `vh= : innerHeight=${window.innerHeight} vv=${vv ?? '?'} clientHeight=${document.documentElement.clientHeight} shellH=${shellH} body.scrollHeight=${document.body.scrollHeight} scrollY=${window.scrollY}`

  const safeB = measureSafeBottomPx()
  const cold = document.documentElement.dataset.coldLaunchLanding ?? ''

  const hitX = window.innerWidth / 2
  const hitY = window.innerHeight - 50
  const hit = document.elementFromPoint(hitX, hitY)
  let topLine = `top@nav= : none @(${Math.round(hitX)},${Math.round(hitY)})`
  if (hit) {
    const className = String((hit as HTMLElement).className ?? hit.getAttribute('class') ?? '').slice(
      0,
      40,
    )
    topLine = `top@nav= : ${hit.tagName} class=${JSON.stringify(className)} ${dataAttrs(hit)}`
  }

  return [
    `build=${sha}`,
    `tab= activeTab=${activeTab} showBottomNav=${showBottomNav} chromeHidden=${chromeHidden} hideBottomNav=${hideBottomNav} keyboardOpen=${keyboardOpen} streakCelebrationActive=${streakCelebrationActive} bottomNavObscured=${bottomNavObscured} edgeToEdge=${edgeToEdge}`,
    hostLine,
    navLine,
    vhLine,
    `safeB= : ${safeB}px`,
    `cold=${cold}`,
    topLine,
  ].join('\n')
}

export function NavDebugBadge(props: NavDebugBadgeProps) {
  const [text, setText] = useState('')

  useEffect(() => {
    const tick = () => {
      try {
        setText(collectLines(props))
      } catch (err) {
        setText(`NavDebugBadge error: ${err instanceof Error ? err.message : String(err)}`)
      }
    }
    tick()
    const id = window.setInterval(tick, 500)
    return () => window.clearInterval(id)
  }, [
    props.activeTab,
    props.showBottomNav,
    props.chromeHidden,
    props.hideBottomNav,
    props.keyboardOpen,
    props.streakCelebrationActive,
    props.bottomNavObscured,
    props.edgeToEdge,
  ])

  if (typeof document === 'undefined') return null

  return createPortal(
    <div data-nav-debug-badge="1" style={BADGE_STYLE}>
      {text || 'NavDebugBadge…'}
    </div>,
    document.body,
  )
}
