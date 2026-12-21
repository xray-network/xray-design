import type { ElementContent, Root } from "hast"

// Transform prose after Rspress has assigned heading IDs. Keep code, samples and source downloads intact.
export function rehypeArrows(this: { data(key: "pageMeta"): { toc: { text: string }[] } }) {
  const meta = this.data("pageMeta")
  return (tree: Root) => {
    const visit = (node: ElementContent): ElementContent[] => {
      if (node.type === "element" && !["code", "pre", "script", "style", "svg"].includes(node.tagName)) {
        node.children = node.children.flatMap(visit)
      }
      if (node.type !== "text" || !node.value.includes("→")) return [node]
      const result: ElementContent[] = []
      for (const [i, part] of node.value.split("→").entries()) {
        if (i) result.push({
          type: "element", tagName: "span", children: [],
          properties: { className: ["wiki-inline-right"], role: "img", ariaLabel: "to" }
        })
        if (part) result.push({ type: "text", value: part })
      }
      return result
    }
    tree.children = tree.children.flatMap<Root["children"][number]>(node => node.type === "doctype" ? [node] : visit(node))
    // The outline renders its own copy of heading text.
    for (const entry of meta?.toc ?? []) {
      entry.text = entry.text.replaceAll("→", '<span class="wiki-inline-right" role="img" aria-label="to"></span>')
    }
  }
}
