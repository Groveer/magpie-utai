import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import test from "node:test"

const pkg = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"))

test("the package is the plugin magpie loads", () => {
  assert.equal(pkg.type, "module")
  assert.equal(pkg.main, "./src/index.mjs")
  assert.equal(pkg.exports["."], "./src/index.mjs")
  assert.ok(pkg.files.includes("src"))
})

test("the card magpie shows is within its limits", () => {
  assert.ok(Buffer.byteLength(pkg.magpie.name, "utf8") <= 80)
  assert.ok(!pkg.magpie.name.includes("\n"))
  for (const language of ["en", "zh"]) {
    assert.ok(pkg.magpie.summary[language], language)
    assert.ok(Buffer.byteLength(pkg.magpie.summary[language], "utf8") <= 300, language)
  }
  const icon = pkg.magpie.icon
  assert.match(icon, /^data:image\/(png|jpeg|gif|webp|x-icon|svg\+xml);base64,/)
  assert.ok(Buffer.from(icon.split(",")[1], "base64").length <= 1024 * 1024)
})

test("the module default export is the plugin factory", async () => {
  const module = await import("../src/index.mjs")
  assert.equal(typeof module.default, "function")
  assert.equal(module.default, module.UtaiPlugin)
})
