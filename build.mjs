/* Makes dist, the React components, from the drawings in svg: one drawing, one component.
   npm run build */
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

const here = fileURLToPath(new URL(".", import.meta.url))
const read = (...path) => readFileSync(join(here, ...path), "utf8").replaceAll("\r\n", "\n")
const write = (name, text) => writeFileSync(join(here, "dist", name), text)
const stop = (text) => { console.error(text); process.exit(1) }

const pascal = (name) => name.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join("") + "Icon"
const drawings = readdirSync(join(here, "svg")).map((file) => file.slice(0, -4)).sort((a, b) => (a < b ? -1 : 1)).map((name) => {
  const [, stroke, body] = read("svg", `${name}.svg`).match(/^<svg [^>]*stroke-width="([\d.]+)"[^>]*>([\s\S]*)<\/svg>\n$/) ?? stop(`svg/${name}.svg is not like the others`)
  return { name, id: pascal(name), stroke, body }
})
const strokes = [...new Set(drawings.map((d) => d.stroke))]
if (strokes.length > 1) stop(`The icons have different strokes: ${strokes}`)
rmSync(join(here, "dist"), { recursive: true, force: true })
mkdirSync(join(here, "dist"))
write("index.js", `import { createElement } from "react"

const icon = (name, body) => {
  const Icon = (props) => createElement("svg", { viewBox: "0 0 24 24", width: 16, height: 16, fill: "none", stroke: "currentColor", strokeWidth: ${strokes[0]}, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true, ...props, dangerouslySetInnerHTML: { __html: body } })
  Icon.displayName = name
  return Icon
}

${drawings.map(({ id, body }) => `export const ${id} = /*#__PURE__*/ icon("${id}", ${JSON.stringify(body)})`).join("\n")}
`)
write("index.d.ts", `import type { ReactElement, SVGProps } from "react"

export type IconProps = Omit<SVGProps<SVGSVGElement>, "children" | "dangerouslySetInnerHTML">
export type Icon = { (props: IconProps): ReactElement; displayName?: string }

${drawings.map(({ id }) => `export declare const ${id}: Icon`).join("\n")}
`)
console.log(`@marmur/icons: ${drawings.length} icons.`)
