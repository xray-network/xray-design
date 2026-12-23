import { useEffect, useRef, useState } from "react"
import { useLocation, useSidebarDynamic } from "@rspress/core/runtime"
import { Link, SidebarList } from "@rspress/core/theme-original"
import { Icon } from "@protocol/components/icon/icon"
import { arrowLeft, magnifyingGlass, squares2x2, xMark } from "@protocol/components/icon/icons.js"
import "@protocol/components/input/input.css"

type Menu = ReturnType<typeof useSidebarDynamic>[0]

// Search page and section names together. Only include a heading once its first page matches.
function filterPages(pages: Menu, words: string[], parent = ""): Menu {
  const matches: Menu = []
  let heading: Menu[number] | undefined
  let section = parent
  for (const page of pages) {
    if ("sectionHeaderText" in page) {
      heading = page
      section = page.sectionHeaderText
    } else if ("items" in page) {
      const items = filterPages(page.items, words, page.text)
      if (items.length) matches.push({ ...page, items, collapsed: false })
    } else if ("text" in page) {
      const label = (section + " " + page.text).toLowerCase()
      if (!words.every((word) => label.includes(word))) continue
      if (heading) matches.push(heading)
      heading = undefined
      matches.push(page)
    }
  }
  return matches
}

// Group toggles use list indices. Keep them local to the current results.
function FilteredPages({ pages, query }: { pages: Menu; query: string }) {
  const [results, setResults] = useState(() => filterPages(pages, query.split(/\s+/)))
  return results.length
    ? <SidebarList sidebarData={results} setSidebarData={setResults} />
    : <p className="wiki-sidebar-filter-empty" role="status">No matching pages.</p>
}

export function Sidebar() {
  const [data, setData] = useSidebarDynamic()
  const { pathname } = useLocation()
  const [query, setQuery] = useState("")
  const input = useRef<HTMLInputElement>(null)
  // Inner menus have one return link before the first section heading.
  const first = data[0]
  const back = first && "link" in first && first.link ? first : null
  const pages = back ? data.slice(1) : data
  const filter = query.trim().toLowerCase()

  useEffect(() => setQuery(""), [pathname])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.isComposing) return
      if (event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable]")) return
      const field = input.current
      if (!field || field.getBoundingClientRect().right <= 0 || getComputedStyle(field).visibility === "hidden") return
      event.preventDefault()
      field.focus()
      field.select()
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [])

  function clearFilter() {
    setQuery("")
    input.current?.focus()
  }

  return (
    <>
      <div className="wiki-sidebar-controls">
        <Link
          href={back?.link ?? "https://wiki.xraynetwork.io/"}
          target={back ? undefined : "_self"}
          className="x-input wiki-sidebar-back"
          data-size="sm"
        >
          <Icon icon={back ? arrowLeft : squares2x2} size="sm" />
          {back?.text ?? "Go to XRAY/Wiki"}
        </Link>
        <div className="x-input wiki-sidebar-filter" data-size="sm" role="search" aria-label="Wiki menu">
          <Icon icon={magnifyingGlass} size="sm" />
          <input
            ref={input}
            type="text"
            aria-label="Filter pages"
            placeholder="Filter pages"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape" && query) {
                event.stopPropagation()
                clearFilter()
              }
            }}
          />
          {query ? (
            <button type="button" className="wiki-sidebar-filter-clear" aria-label="Clear filter" onClick={clearFilter}>
              <Icon icon={xMark} size="sm" />
            </button>
          ) : (
            <kbd className="wiki-sidebar-filter-key" aria-hidden="true">/</kbd>
          )}
        </div>
      </div>
      {filter
        ? <FilteredPages key={filter} pages={pages} query={filter} />
        : <SidebarList sidebarData={pages} setSidebarData={setData} />}
    </>
  )
}
