# ContextRot

ContextRot catches contradictory startup docs before they derail an agent repo.

Agent projects rarely fail because one file is missing. They fail because `AGENTS.md`, `README.md`, `roadmap.md`, deployment notes, and handoff docs quietly drift apart. One file says the default model is GPT-5.4, another says Claude. One says run `npm run dev`, another says `npm run start`. Humans slow down. Agents make the wrong first move.

ContextRot is a zero-dependency CLI that scans repo docs, groups synonymous startup claims, and flags where the repo is telling conflicting stories.

## Why now

Agent repos accumulate operational docs much faster than normal software repos. Startup context files, cron notes, runbooks, README quickstarts, and roadmap status blocks all become part of the execution surface. Existing tooling helps with code drift, but the startup-doc layer is still mostly manual review and grep.

## What it does

- scans markdown and text files for startup claims
- groups synonymous labels such as `Default model` and `Model`
- flags conflicting values for status, model, start command, and port-like fields
- keeps a clean fixture at zero conflicts while surfacing drift in a broken fixture
- includes a bundled benchmark and alias-normalization ablation

## Positioning and baseline

Baseline workflow today:
- manual grep across `README.md`, `AGENTS.md`, `roadmap.md`, and deployment notes
- human memory about which file is latest
- maybe a docs governance layer after drift has already hurt execution

Adjacent community work:
- DocDrift focuses on code changes that should update docs
- Scribe tracks documentation readiness and governance state
- drift captures repo conventions and remembers them across sessions

ContextRot is narrower and earlier. It asks a simpler question: **are your startup docs telling the same story right now?**

## Quick start

```bash
cd ~/Documents/vibe_coding/contextrot
node cli.js inspect fixtures/drifted-repo
node cli.js inspect fixtures/clean-repo
node cli.js benchmark fixtures/clean-repo fixtures/drifted-repo
node cli.js ablate fixtures/drifted-repo
```

## How to verify

```bash
bash ~/.openclaw/workspace/scripts/coding_harness.sh gates/contextrot-mvp.sh 3
```

## Experiment and comparison summary

- clean fixture: 0 conflicts
- drifted fixture with alias-aware grouping: 4 conflicts
- drifted fixture with strict label matching: 1 conflict
- four surfaced conflicts in the bundled fixture: model drift, runtime-status drift, port drift, and command drift

Why that matters:
- the naive baseline misses conflicts when docs use different wording
- alias-aware grouping finds model drift, runtime-status drift, port drift, and command drift without needing a heavyweight parser

See `docs/experiments.md` for setup, commands, results, conclusions, and limits.

## Architecture

- `cli.js`: inspect, benchmark, and ablate commands
- `fixtures/clean-repo`: stable startup-doc pack
- `fixtures/drifted-repo`: intentionally contradictory startup-doc pack
- `docs/experiments.md`: benchmark and ablation record
- `gates/contextrot-mvp.sh`: formal harness verification

## Limitations

- current parser is heuristic and optimized for startup claims, not arbitrary prose
- subject aliasing is intentionally narrow in v0.1
- no git-diff awareness yet, so it reads the current repo state rather than staged changes
- no PR comment formatter yet

## Roadmap

- staged-diff mode for pull requests
- JSON export for CI annotations
- configurable alias dictionaries per team
- auto-suggested canonical source file for each conflicting subject
