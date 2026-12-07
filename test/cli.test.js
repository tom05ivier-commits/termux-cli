// SPDX-License-Identifier: GPL-3.0-only
import test from "node:test"
import assert from "node:assert/strict"
import { execFileSync, spawnSync } from "node:child_process"
import { fileURLToPath } from "node:url"
import { isTermux } from "../lib/env.js"

const CLI = fileURLToPath(new URL("../bin/termux-cli.js", import.meta.url))
const run = (...args) => spawnSync(process.execPath, [CLI, ...args], { encoding: "utf8" })
const ok = (...args) => execFileSync(process.execPath, [CLI, ...args], { encoding: "utf8" })

test("version menampilkan versi CLI", () => {
  assert.match(ok("version"), /termux-cli 1\.0\.0/)
})

test("help menampilkan perintah utama", () => {
  const out = ok("help")
  assert.match(out, /doctor/)
  assert.match(out, /battery/)
  assert.match(out, /install <paket/)
})

test("doctor berjalan dan menyebut lingkungan", () => {
  const r = run("doctor")
  assert.equal(r.status, 0)
  assert.match(r.stdout, /Termux\s+:/)
  assert.match(r.stdout, /node\s+:/)
})

test("api tanpa nama menampilkan katalog", () => {
  const out = ok("api")
  assert.match(out, /termux-battery-status/)
  assert.match(out, /termux-clipboard-get/)
  assert.match(out, /termux-dialog/)
  assert.match(out, /termux-sensor/)
  assert.match(out, /termux-media-player/)
})

test("dialog tanpa tipe ditolak", () => {
  const r = run("dialog")
  assert.equal(r.status, 1)
  assert.match(r.stderr, /Pakai: termux-cli dialog/)
})

test("tts tanpa teks ditolak", () => {
  const r = run("tts")
  assert.equal(r.status, 1)
  assert.match(r.stderr, /Pakai: termux-cli tts/)
})

test("brightness di luar 0-255 ditolak", () => {
  for (const value of ["-1", "300", "abc"]) {
    const r = run("brightness", value)
    assert.equal(r.status, 1)
    assert.match(r.stderr, /Pakai: termux-cli brightness <0-255>/)
  }
})

test("media-scan tanpa file ditolak", () => {
  const r = run("media-scan")
  assert.equal(r.status, 1)
  assert.match(r.stderr, /Pakai: termux-cli media-scan/)
})

test("api dengan nama tak dikenal ditolak", () => {
  const r = run("api", "tidak-ada")
  assert.equal(r.status, 1)
  assert.match(r.stderr, /tidak dikenal/)
})

test("clipboard set tanpa teks ditolak", () => {
  const r = run("clipboard", "set")
  assert.equal(r.status, 1)
  assert.match(r.stderr, /Pakai: termux-cli clipboard set/)
})

test("camera tanpa file ditolak", () => {
  const r = run("camera")
  assert.equal(r.status, 1)
  assert.match(r.stderr, /Pakai: termux-cli camera/)
})

test("perintah tak dikenal ditolak", () => {
  const r = run("xyz")
  assert.equal(r.status, 1)
  assert.match(r.stderr, /Perintah tidak dikenal: xyz/)
})

test("isTermux mendeteksi PREFIX/Termux", () => {
  assert.equal(isTermux({ PREFIX: "/data/data/com.termux/files/usr" }), true)
  assert.equal(isTermux({ TERMUX_VERSION: "0.118" }), true)
  assert.equal(isTermux({ PREFIX: "/usr" }), false)
  assert.equal(isTermux({}), false)
})
