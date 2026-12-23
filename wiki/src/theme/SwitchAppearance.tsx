import { useContext } from "react"
import { flushSync } from "react-dom"
import { ThemeContext } from "@rspress/core/runtime"
import { IconMoon, IconSun, SvgWrapper } from "@rspress/core/theme"
import "@rspress/core/dist/theme/components/SwitchAppearance/index.css"

// The four corners of the XRAY ray relative to its tip in the wordmark.
const ray = [[-143, 124.06], [-63, 124.06], [21.6, -21.94], [15.6, -21.94]]

function changeTheme(control: HTMLElement, apply: () => void) {
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    apply()
    return
  }

  const rect = control.getBoundingClientRect()
  const x = rect.left + rect.width / 2
  const y = rect.top + rect.height / 2
  const points = (scale: number) => ray.map(([dx, dy]) => [x + dx * scale, y + dy * scale])
  const polygon = (scale: number) =>
    "polygon(" + points(scale).map(([a, b]) => `${a.toFixed(1)}px ${b.toFixed(1)}px`).join(",") + ")"

  // Grow the ray until all four corners of the viewport are inside it.
  const corners = [[0, 0], [innerWidth, 0], [0, innerHeight], [innerWidth, innerHeight]]
  const covers = (shape: number[][]) => shape.every(([ax, ay], i) => {
    const [bx, by] = shape[(i + 1) % shape.length]
    return corners.every(([cx, cy]) => (bx - ax) * (cy - ay) <= (by - ay) * (cx - ax))
  })
  let scale = 1
  while (!covers(points(scale))) scale *= 1.25

  const root = document.documentElement
  const clipPath = [polygon(0), polygon((innerHeight * 0.9) / 146), polygon(scale)]
  root.classList.add("rp-appearance-transition")
  const transition = document.startViewTransition(() => flushSync(apply))
  // A second switch can skip the animation while the theme update still completes.
  transition.ready.then(() => {
    root.animate(
      { clipPath, offset: [0, 0.42, 1] },
      { duration: 960, easing: "cubic-bezier(.7, 0, .2, 1)", pseudoElement: "::view-transition-new(root)" }
    )
  }, () => {})
  transition.finished.then(() => root.classList.remove("rp-appearance-transition"))
}

// Rspress also renders this control inside a menu button at intermediate widths.
export function SwitchAppearance({ onClick }: { onClick?: () => void }) {
  const { theme, setTheme } = useContext(ThemeContext)
  const next = theme === "dark" ? "light" : "dark"
  const toggle = (control: HTMLElement) => changeTheme(control, () => {
    setTheme?.(next)
    onClick?.()
  })

  return (
    <div
      role="button"
      tabIndex={0}
      className="rp-switch-appearance"
      aria-label={next === "light" ? "Light theme" : "Dark theme"}
      onClick={event => toggle(event.currentTarget)}
      onKeyDown={event => {
        if (event.key !== "Enter" && event.key !== " ") return
        event.preventDefault()
        event.stopPropagation()
        toggle(event.currentTarget)
      }}
    >
      <SvgWrapper className="rp-switch-appearance__icon rp-switch-appearance__icon--sun" icon={IconSun} fill="currentColor" />
      <SvgWrapper className="rp-switch-appearance__icon rp-switch-appearance__icon--moon" icon={IconMoon} fill="currentColor" />
    </div>
  )
}
