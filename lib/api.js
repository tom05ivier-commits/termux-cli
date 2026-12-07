// SPDX-License-Identifier: GPL-3.0-only
// Copyright (C) 2026 Tomi Vier (CEO/Owner) - The SCM Project Authors
//
// Wrapper perintah Termux:API (butuh aplikasi Termux:API + paket termux-api).

import { spawnSync } from "node:child_process"

// Nama pendek -> binary Termux:API.
export const API_COMMANDS = {
  battery: "termux-battery-status",
  brightness: "termux-brightness",
  call: "termux-telephony-call",
  camera: "termux-camera-photo",
  "clipboard-get": "termux-clipboard-get",
  "clipboard-set": "termux-clipboard-set",
  "contact-list": "termux-contact-list",
  dialog: "termux-dialog",
  fingerprint: "termux-fingerprint",
  "infrared-frequencies": "termux-infrared-frequencies",
  "infrared-transmit": "termux-infrared-transmit",
  "job-scheduler": "termux-job-scheduler",
  location: "termux-location",
  "media-player": "termux-media-player",
  "media-scan": "termux-media-scan",
  notification: "termux-notification",
  sensor: "termux-sensor",
  share: "termux-share",
  sms: "termux-sms-send",
  "speech-to-text": "termux-speech-to-text",
  toast: "termux-toast",
  torch: "termux-torch",
  tts: "termux-tts-speak",
  usb: "termux-usb",
  vibrate: "termux-vibrate",
  volume: "termux-volume",
  wifi: "termux-wifi-connectioninfo",
  "wifi-scan": "termux-wifi-scaninfo",
}

export const MISSING_API_HINT =
  "Di Termux: pkg install termux-api (butuh aplikasi Termux:API dari F-Droid)."

export const MISSING_TOOLS_HINT =
  "Di Termux: pkg install termux-tools."

export function runTermux(bin, args = [], opts = {}) {
  const { hint = MISSING_API_HINT, ...spawnOpts } = opts
  const r = spawnSync(bin, args, { stdio: "inherit", ...spawnOpts })
  if (r.error?.code === "ENOENT") {
    throw new Error(`${bin} tidak ditemukan. ${hint}`)
  }
  if (r.error) throw r.error
  return r.status ?? 1
}
