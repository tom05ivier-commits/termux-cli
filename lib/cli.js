// SPDX-License-Identifier: GPL-3.0-only
// Copyright (C) 2026 Tomi Vier (CEO/Owner) - The SCM Project Authors
//
// termux-cli — entrypoint: wrapper Termux:API + helper paket Termux.

import { API_COMMANDS, MISSING_TOOLS_HINT, runTermux } from "./api.js"
import { listInstalled, runPkg } from "./pkg.js"
import { androidVersion, arch, hasCommand, isTermux, storageReady } from "./env.js"

export const VERSION = "1.0.0"

const HELP = `termux-cli v${VERSION} — CLI Termux (SCM Project)

Penggunaan:
  termux-cli <perintah> [argumen]

Termux:API (butuh aplikasi Termux:API + pkg termux-api):
  battery                    Status baterai
  brightness <0-255>         Atur kecerahan layar
  clipboard get|set [teks]    Baca/tulis clipboard
  contact-list               Daftar kontak
  dialog <tipe> [opsi]       Dialog UI (text, confirm, checkbox, ...)
  fingerprint                Autentikasi sidik jari
  toast <teks>               Tampilkan toast
  vibrate [ms]               Getarkan perangkat
  notification [judul] [isi]  Notifikasi (atau teruskan opsi -t/-c)
  wifi                       Info koneksi WiFi
  wifi-scan                  Pindai jaringan WiFi
  location [opsi]            Lokasi (GPS/jaringan)
  camera <file>              Ambil foto
  sms <nomor> <teks>         Kirim SMS
  call <nomor>               Telepon nomor
  torch on|off               Senter
  volume [opsi]              Info/ubah volume
  media-player <aksi>        Kontrol pemutar media
  media-scan <file>          Pindai file ke media store
  sensor [opsi]              Data sensor
  tts <teks>                 Text-to-speech
  stt                        Speech-to-text
  infrared-frequencies       Frekuensi infrared
  infrared-transmit <opsi>   Kirim infrared
  job-scheduler [opsi]       Jadwalkan job
  usb [opsi]                 Akses perangkat USB
  share <file...>            Bagikan file
  api <nama> [argumen...]    Jalankan termux-<nama> mentah

Paket & lingkungan:
  doctor                     Diagnostik lingkungan Termux
  update                     pkg update + upgrade
  install <paket...>         Pasang paket
  remove <paket...>          Hapus paket
  search <kata>              Cari paket
  list [filter]              Paket terpasang (bisa difilter)
  info <paket>               Detail paket
  storage                    termux-setup-storage
  mirror                     Ganti mirror repo (interaktif)
  wake-lock|wake-unlock       Cegah/tidurkan perangkat saat proses panjang
  clean                      Bersihkan cache paket

Lainnya:
  version                    Versi CLI
  help                       Bantuan ini

Contoh:
  termux-cli doctor
  termux-cli battery
  termux-cli clipboard set "halo"
  termux-cli notification "Selesai" "Build sukses"
  termux-cli install nodejs git
`

function doctor() {
  const rows = [
    [`termux-cli`, `${VERSION} (SCM Project)`],
    [`node`, process.version],
    [`platform`, `${process.platform} ${arch()}`],
    [`Termux`, isTermux() ? "ya" : "tidak"],
  ]
  const android = androidVersion()
  if (android) rows.push([`Android`, android])
  if (process.env.PREFIX) rows.push([`PREFIX`, process.env.PREFIX])
  rows.push([`pkg`, hasCommand("pkg") ? "tersedia" : "TIDAK ditemukan"])
  rows.push([
    `termux-api`,
    hasCommand("termux-battery-status")
      ? "tersedia"
      : "TIDAK ditemukan (pkg install termux-api)",
  ])
  rows.push([`storage`, storageReady() ? "siap" : "belum (termux-cli storage)"])

  const width = Math.max(...rows.map(([key]) => key.length))
  for (const [key, value] of rows) console.log(`${key.padEnd(width)} : ${value}`)

  if (!isTermux()) {
    console.log("\nCatatan: perintah API dan pkg hanya berfungsi di Termux (Android).")
  }
  return 0
}

function clipboard(args) {
  const [sub = "get", ...rest] = args
  if (sub === "get") return runTermux("termux-clipboard-get")
  if (sub === "set") {
    const text = rest.join(" ")
    if (!text) throw new Error("Pakai: termux-cli clipboard set <teks>")
    return runTermux("termux-clipboard-set", [text])
  }
  throw new Error("Pakai: termux-cli clipboard get|set [teks]")
}

function notification(args) {
  // Bentuk nyaman: notification "judul" "isi"
  if (args.length && !args[0].startsWith("-")) {
    const [title, ...rest] = args
    return runTermux("termux-notification", [
      "-t", title,
      ...(rest.length ? ["-c", rest.join(" ")] : []),
    ])
  }
  return runTermux("termux-notification", args)
}

function api(args) {
  const [name, ...rest] = args
  if (!name) {
    console.log("Perintah Termux:API yang dikenal:")
    for (const [key, bin] of Object.entries(API_COMMANDS)) {
      console.log(`  ${key.padEnd(14)} ${bin}`)
    }
    console.log("\nPakai: termux-cli api <nama> [argumen...]")
    return 0
  }
  const bin = API_COMMANDS[name]
  if (!bin) throw new Error(`Perintah API tidak dikenal: ${name}`)
  return runTermux(bin, rest)
}

function update() {
  const first = runPkg(["update", "-y"])
  return first === 0 ? runPkg(["upgrade", "-y"]) : first
}

export function main(argv = process.argv.slice(2)) {
  const [cmd = "help", ...args] = argv

  try {
    switch (cmd) {
      case "help": case "-h": case "--help":
        process.stdout.write(HELP)
        return 0

      case "version": case "-v": case "--version":
        console.log(`termux-cli ${VERSION} (SCM Project)`)
        return 0

      case "doctor":
        return doctor()

      // --- Termux:API ---
      case "battery":
        return runTermux("termux-battery-status", args)

      case "clipboard":
        return clipboard(args)

      case "toast": {
        const text = args.join(" ")
        if (!text) throw new Error("Pakai: termux-cli toast <teks>")
        return runTermux("termux-toast", [text])
      }

      case "vibrate":
        return runTermux("termux-vibrate", args.length ? ["-d", args[0]] : [])

      case "notification":
        return notification(args)

      case "wifi":
        return runTermux("termux-wifi-connectioninfo", args)

      case "location":
        return runTermux("termux-location", args)

      case "camera": {
        if (!args.length) throw new Error("Pakai: termux-cli camera <file>")
        return runTermux("termux-camera-photo", args)
      }

      case "sms": {
        const [number, ...message] = args
        if (!number || !message.length) {
          throw new Error("Pakai: termux-cli sms <nomor> <teks>")
        }
        return runTermux("termux-sms-send", ["-n", number, message.join(" ")])
      }

      case "call": {
        if (!args[0]) throw new Error("Pakai: termux-cli call <nomor>")
        return runTermux("termux-telephony-call", [args[0]])
      }

      case "torch": {
        const mode = args[0]
        if (mode !== "on" && mode !== "off") {
          throw new Error("Pakai: termux-cli torch on|off")
        }
        return runTermux("termux-torch", [mode])
      }

      case "volume":
        return runTermux("termux-volume", args)

      case "brightness": {
        const level = Number(args[0])
        if (!args[0] || !Number.isInteger(level) || level < 0 || level > 255) {
          throw new Error("Pakai: termux-cli brightness <0-255>")
        }
        return runTermux("termux-brightness", [String(level)])
      }

      case "contact-list":
        return runTermux("termux-contact-list", args)

      case "dialog": {
        if (!args.length) throw new Error("Pakai: termux-cli dialog <tipe> [opsi]")
        return runTermux("termux-dialog", args)
      }

      case "fingerprint":
        return runTermux("termux-fingerprint", args)

      case "wifi-scan":
        return runTermux("termux-wifi-scaninfo", args)

      case "media-player": {
        if (!args.length) {
          throw new Error("Pakai: termux-cli media-player <play|pause|stop|info> [file]")
        }
        return runTermux("termux-media-player", args)
      }

      case "media-scan": {
        if (!args.length) throw new Error("Pakai: termux-cli media-scan <file...>")
        return runTermux("termux-media-scan", args)
      }

      case "sensor":
        return runTermux("termux-sensor", args)

      case "tts": {
        const text = args.join(" ")
        if (!text) throw new Error("Pakai: termux-cli tts <teks>")
        return runTermux("termux-tts-speak", [text])
      }

      case "stt":
        return runTermux("termux-speech-to-text", args)

      case "infrared-frequencies":
        return runTermux("termux-infrared-frequencies", args)

      case "infrared-transmit": {
        if (args.length < 2) {
          throw new Error("Pakai: termux-cli infrared-transmit <frekuensi> <pola...>")
        }
        return runTermux("termux-infrared-transmit", args)
      }

      case "job-scheduler":
        return runTermux("termux-job-scheduler", args)

      case "usb":
        return runTermux("termux-usb", args)

      case "share": {
        if (!args.length) throw new Error("Pakai: termux-cli share <file...>")
        return runTermux("termux-share", args)
      }

      case "api":
        return api(args)

      // --- Paket & lingkungan ---
      case "update":
        return update()

      case "install": {
        if (!args.length) throw new Error("Pakai: termux-cli install <paket...>")
        return runPkg(["install", "-y", ...args])
      }

      case "remove": {
        if (!args.length) throw new Error("Pakai: termux-cli remove <paket...>")
        return runPkg(["uninstall", "-y", ...args])
      }

      case "search": {
        if (!args.length) throw new Error("Pakai: termux-cli search <kata>")
        return runPkg(["search", ...args])
      }

      case "list":
        return listInstalled(args[0] ?? "")

      case "info": {
        if (!args[0]) throw new Error("Pakai: termux-cli info <paket>")
        return runPkg(["show", args[0]])
      }

      case "storage":
        return runTermux("termux-setup-storage", [], { hint: MISSING_TOOLS_HINT })

      case "mirror":
        return runTermux("termux-change-repo", [], { hint: MISSING_TOOLS_HINT })

      case "wake-lock":
        return runTermux("termux-wake-lock", [], { hint: MISSING_TOOLS_HINT })

      case "wake-unlock":
        return runTermux("termux-wake-unlock", [], { hint: MISSING_TOOLS_HINT })

      case "clean":
        return runPkg(["clean"])

      default:
        throw new Error(`Perintah tidak dikenal: ${cmd}. Jalankan 'termux-cli help'.`)
    }
  } catch (err) {
    console.error("ERROR:", err?.message ?? err)
    return 1
  }
}
