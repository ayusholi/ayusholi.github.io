---
name: feature-team
description: Plan, build, test and review a feature with the four project agents.
disable-model-invocation: true
---
Feature: $ARGUMENTS

You coordinate and you are the only one who writes application code. Subagents do not see this conversation, so give each one the feature, the relevant file paths and the full text or path of earlier outputs. Save every output in docs/features/<feature-slug>/.

1. product-lead in PLAN mode. Save brief.md. Ask me its open questions.
2. tech-architect with the brief. Save plan.md.
3. product-lead checks the plan against the brief for lost or added scope. If the two disagree, show me the trade-off. Do not settle it yourself.
4. STOP. Summarise brief and plan, and wait for my approval.
5. Implement the plan in small steps, with tests.
6. qa-tester with the acceptance criteria. Save test-report.md.
7. In parallel: code-reviewer with plan.md and the diff; product-lead in REVIEW mode with brief.md, test-report.md and the UI files. Save both reviews.
8. Fix BLOCKER and MAJOR findings, failed tests and failed criteria. Then rerun qa-tester and both reviewers. At most 2 fix rounds; then report what is still open.
9. Final report: each criterion's status, open findings, anything unverified. Do not commit, push or deploy unless I ask.
