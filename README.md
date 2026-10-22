# ContextRot

Find contradictory startup instructions across repository documentation. ContextRot groups related labels and reports conflicting values for model, runtime status, ports, and start commands.

## What it does

- scans markdown and text files for startup claims
- groups synonymous labels such as `Default model` and `Model`
- flags conflicting values for status, model, start command, and port-like fields
- keeps a clean fixture at zero conflicts while surfacing drift in a broken fixture
- includes a bundled benchmark and alias-normalization ablation

## Requirements

Node.js 18 or newer and Git. These commands use Node built-ins; no hosted service or API key is needed.

## Quick start

```bash
git clone https://github.com/yxjsxy/contextrot.git
cd contextrot
node cli.js inspect fixtures/drifted-repo
node cli.js inspect fixtures/clean-repo
node cli.js benchmark fixtures/clean-repo fixtures/drifted-repo
node cli.js ablate fixtures/drifted-repo
```

## Use your own data

Pass a repository or documentation directory. The scanner reads Markdown and text files and groups a small set of synonymous startup labels. Use the clean and deliberately contradictory fixture directories to see the expected categories.

## Read the results

`inspect` prints conflicts and their source claims. `benchmark` compares fixture directories; `ablate` shows the effect of alias normalization. This is a heuristic consistency check, not a general semantic fact checker or a staged-diff review.

## Limitations

- current parser is heuristic and optimized for startup claims, not arbitrary prose
- subject aliasing is intentionally narrow in v0.1
- no git-diff awareness yet, so it reads the current repo state rather than staged changes
- no PR comment formatter yet

## Examples and evaluation

The bundled `fixtures/` provide reproducible examples. See [experiment notes](docs/experiments.md) for the historical benchmark setup and its limits; those fixture results are not guarantees for other inputs.
