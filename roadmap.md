# ContextRot Roadmap

## 当前状态：🚧 活跃开发中
- 项目定位：startup-doc drift detector，帮 agent builder 在启动 repo 或交接任务之前，先发现 `AGENTS.md` / `README.md` / `roadmap.md` 之间互相打架的操作指令
- 完成度：44%
- 当前状态：MVP 已可运行，包含 inspect、benchmark、alias-normalization ablation、README、实验日志和 harness gate

## 项目介绍
ContextRot 面向已经堆了很多启动文档、runbook 和 roadmap 的 agent 团队。它不替代完整 docs governance，也不替代 code-aware drift checker，而是解决更前面的那一步：在一次错误启动或错误 handoff 发生前，先把 repo 里互相冲突的 startup claims 揪出来。

## 已实现功能
- markdown/text startup claim 扫描
- model / status / start command / port 的 alias-aware grouping
- 冲突报告输出
- benchmark 命令
- ablation 命令
- README + docs/experiments.md
- harness gate

## 未实现功能

### P0
- staged diff mode for pull requests
- JSON export for CI annotations

### P1
- configurable alias dictionaries
- canonical source file suggestions
- GitHub Action scaffold

### P2
- hosted dashboard
- repo-specific subject packs
- merge-ready PR comment formatter

## 技术栈
- Node.js
- 零依赖 CLI

## 运行方式
- `node cli.js inspect fixtures/drifted-repo`
- `node cli.js inspect fixtures/clean-repo`
- `node cli.js benchmark fixtures/clean-repo fixtures/drifted-repo`
- `node cli.js ablate fixtures/drifted-repo`

## 验收
- `bash ~/.openclaw/workspace/scripts/coding_harness.sh gates/contextrot-mvp.sh 3`
