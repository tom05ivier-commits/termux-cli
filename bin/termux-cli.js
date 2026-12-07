#!/usr/bin/env node
// SPDX-License-Identifier: GPL-3.0-only
// Copyright (C) 2026 Tomi Vier (CEO/Owner) - The SCM Project Authors
//
// termux-cli — wrapper Termux:API dan helper paket Termux.

import { main } from "../lib/cli.js"

process.exitCode = main()
