// SPDX-License-Identifier: GPL-3.0-only
// Copyright (C) 2026 Tomi Vier (CEO/Owner) - The SCM Project Authors
//
// Deteksi lingkungan Termux (Android).

import { existsSync } from "node:fs"
import { execFileSync } from "node:child_process"

// Termux selalu mengekspor PREFIX=/data/data/com.termux/files/usr
// dan TERMUX_VERSION sejak beberapa versi.
export function isTermux(env = process.env) {
  const prefix = String(env.PREFIX ?? "")
  const version = String(env.TERMUX_VERSION ?? "")
  return prefix.includes("com.termux") || version !== ""
}

export function arch() {
  try {
    return execFileSync("uname", ["-m"], { encoding: "utf8" }).trim()
  } catch {
    return process.arch
  }
}

export function androidVersion() {
  try {
    return execFileSync("getprop", ["ro.build.version.release"], {
      encoding: "utf8",
      timeout: 5000,
    }).trim()
  } catch {
    return ""
  }
}

export function hasCommand(name, env = process.env) {
  const dirs = String(env.PATH ?? "").split(":")
  return dirs.some(dir => dir && existsSync(`${dir}/${name}`))
}

export function storageReady(home = process.env.HOME ?? "") {
  return home !== "" && existsSync(`${home}/storage`)
}
