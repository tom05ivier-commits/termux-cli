// SPDX-License-Identifier: GPL-3.0-only
// Copyright (C) 2026 Tomi Vier (CEO/Owner) - The SCM Project Authors
//
// Helper manajemen paket Termux (pkg = apt + wrapper Termux).

import { spawnSync } from "node:child_process"

export const MISSING_PKG_HINT =
  "Perintah pkg hanya tersedia di Termux (Android)."

export function runPkg(args, opts = {}) {
  const r = spawnSync("pkg", args, { stdio: "inherit", ...opts })
  if (r.error?.code === "ENOENT") throw new Error(MISSING_PKG_HINT)
  if (r.error) throw r.error
  return r.status ?? 1
}

// pkg list-installed [filter] — filter dilakukan lokal agar mudah dipakai.
export function listInstalled(filter = "") {
  const r = spawnSync("pkg", ["list-installed"], { encoding: "utf8" })
  if (r.error?.code === "ENOENT") throw new Error(MISSING_PKG_HINT)
  if (r.error) throw r.error
  if (r.status !== 0) {
    process.stderr.write(r.stderr ?? "")
    return r.status ?? 1
  }
  const needle = filter.toLowerCase()
  const lines = r.stdout
    .split("\n")
    .filter(line => !needle || line.toLowerCase().includes(needle))
  process.stdout.write(lines.join("\n") + (lines.length ? "\n" : ""))
  return 0
}
