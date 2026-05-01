# ContextRot Experiments

## Question

Can a lightweight local CLI detect contradictory startup-doc claims more reliably than manual exact-label review?

## Baseline and adjacent approaches

Baseline workflow in most repos:
1. grep a few likely files
2. skim for the latest-looking status or command
3. hope the startup docs agree

Adjacent tools:
- DocDrift checks whether code changes should trigger doc updates
- Scribe tracks doc readiness, drift suspicion, and governance state
- drift remembers conventions and codebase decisions

ContextRot focuses on a narrower, pre-execution problem: contradictory startup context inside the repo itself.

## Experiment setup

### Clean fixture
- `AGENTS.md`, `README.md`, and `roadmap.md` all agree on model, status, command, and port
- expected result: zero conflicts

### Drifted fixture
- `AGENTS.md` says `gpt-5.4`, `active`, `npm run dev`, `3010`
- `README.md` says `frozen`, `npm run start`, `3000`
- `roadmap.md` says `paused`, `claude-opus-4-7`
- expected result: four conflicts when alias-aware grouping is enabled

## Commands

```bash
node cli.js inspect fixtures/clean-repo
node cli.js inspect fixtures/drifted-repo
node cli.js benchmark fixtures/clean-repo fixtures/drifted-repo
node cli.js ablate fixtures/drifted-repo
```

## Results

- clean fixture: conflicts=0
- drifted fixture with alias-aware grouping: conflicts=4, medium=4, high=0
- drifted fixture with strict label matching: conflicts=1

## Interpretation

- manual exact-label review undercounts drift when different files use different labels for the same operational subject
- alias-aware grouping recovers the real startup contradictions without needing embeddings or a heavy model pass
- the highest-value conflicts in the bundled fixture are the ones most likely to send agents down the wrong path: model, status, command, and port

## Ablation

- strict labels only: conflicts=1
- alias-aware grouping: conflicts=4

Conclusion:
- alias normalization is the key module. Without it, startup-doc drift hides behind wording differences.

## Community framing

Compared with DocDrift, Scribe, and drift, ContextRot is intentionally simpler:
- it does not reason about code changes
- it does not manage a doc registry
- it does not try to memorize the repo
- it only answers whether the current startup docs disagree in ways likely to mislead a human or agent

That simplicity is part of the pitch. Teams can run it before a bigger governance stack exists.

## Limits and next steps

- fixtures are synthetic and intentionally compact
- alias dictionaries are hand-authored in v0.1
- future work: staged diff mode, JSON export, and repo-specific subject packs
