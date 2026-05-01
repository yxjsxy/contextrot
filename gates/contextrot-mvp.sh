#!/usr/bin/env bash
set -euo pipefail
# GATE_LEVEL: P0
# GATE_VERIFY: ContextRot detects contradictory startup-doc claims while keeping a healthy fixture at zero conflicts.

cd /Users/karlkarl/Documents/vibe_coding/contextrot

node cli.js inspect fixtures/clean-repo > .harness-clean.md
node cli.js inspect fixtures/drifted-repo > .harness-drifted.md
node cli.js benchmark fixtures/clean-repo fixtures/drifted-repo > .harness-benchmark.md
node cli.js ablate fixtures/drifted-repo > .harness-ablate.md

grep -q 'conflicts: 0' .harness-clean.md
grep -q 'conflicts: 4' .harness-drifted.md
grep -q 'default-model: gpt-5.4 vs claude-opus-4-7' .harness-drifted.md
grep -q 'runtime-status: active vs inactive' .harness-drifted.md
grep -q 'service-port: 3010 vs 3000' .harness-drifted.md
grep -q 'start-command: npm run dev vs npm run start' .harness-drifted.md
grep -q 'clean fixture: conflicts=0' .harness-benchmark.md
grep -q 'drifted fixture (alias-aware): conflicts=4, medium=4, high=0' .harness-benchmark.md
grep -q 'drifted fixture (strict labels only): conflicts=1' .harness-benchmark.md
grep -q 'strict labels only: conflicts=1' .harness-ablate.md
grep -q 'alias-aware grouping: conflicts=4' .harness-ablate.md
