# termux-cli

CLI Termux untuk **The SCM Project**: pembungkus perintah Termux:API dan helper
manajemen paket `pkg`. Dibangun dengan Node.js (ESM), pola sama seperti
`gh-cli`, `console-cli`, dan `v3-cli`.

- Versi: 1.0.0
- Lisensi: GPL-3.0-only
- Owner: Tomi Vier (CEO/Owner) — The SCM Project
- Repo: <https://github.com/tom05ivier-commits/termux-cli>

## Pasang

```bash
cd /root/termux-cli
npm link
termux-cli version
```

Di perangkat Termux, pasang dulu prasyaratnya:

```bash
pkg install nodejs termux-api
```

Aplikasi **Termux:API** (dari F-Droid) juga harus terpasang agar perintah
`termux-*` berfungsi.

## Perintah

### Termux:API

```bash
termux-cli battery                    # status baterai (JSON)
termux-cli brightness <0-255>         # kecerahan layar
termux-cli clipboard get              # baca clipboard
termux-cli clipboard set "halo"       # tulis clipboard
termux-cli contact-list               # daftar kontak
termux-cli dialog text               # dialog UI (text, confirm, checkbox, ...)
termux-cli fingerprint               # autentikasi sidik jari
termux-cli toast "halo"               # toast singkat
termux-cli vibrate [ms]               # getarkan
termux-cli notification "Judul" "Isi" # notifikasi
termux-cli wifi                       # info koneksi WiFi
termux-cli wifi-scan                  # pindai jaringan WiFi
termux-cli location [opsi]            # lokasi
termux-cli camera foto.jpg            # ambil foto
termux-cli sms <nomor> <teks>         # kirim SMS
termux-cli call <nomor>               # telepon
termux-cli torch on|off               # senter
termux-cli volume [opsi]              # volume
termux-cli media-player <aksi>        # kontrol pemutar media
termux-cli media-scan <file>          # pindai file ke media store
termux-cli sensor [opsi]              # data sensor
termux-cli tts <teks>                 # text-to-speech
termux-cli stt                        # speech-to-text
termux-cli infrared-frequencies       # frekuensi infrared
termux-cli infrared-transmit <opsi>   # kirim infrared
termux-cli job-scheduler [opsi]       # jadwalkan job
termux-cli usb [opsi]                 # akses perangkat USB
termux-cli share <file...>            # bagikan file
termux-cli api <nama> [argumen...]    # termux-<nama> mentah
```

### Paket & lingkungan

```bash
termux-cli doctor              # diagnostik lingkungan Termux
termux-cli update              # pkg update + upgrade
termux-cli install <paket...>   # pasang
termux-cli remove <paket...>    # hapus
termux-cli search <kata>        # cari
termux-cli list [filter]        # paket terpasang
termux-cli info <paket>         # detail paket
termux-cli storage             # termux-setup-storage
termux-cli mirror              # ganti mirror (interaktif)
termux-cli wake-lock           # cegah perangkat tidur
termux-cli wake-unlock         # lepas wake-lock
termux-cli clean               # bersihkan cache
```

### Lainnya

```bash
termux-cli version
termux-cli help
```

## Catatan

- Perintah API dan `pkg` hanya berfungsi di Termux (Android). Di lingkungan lain
  CLI menampilkan pesan error yang jelas.
- `doctor` aman dijalankan di mana saja untuk melihat kesiapan lingkungan.

## Test

```bash
npm test
```
