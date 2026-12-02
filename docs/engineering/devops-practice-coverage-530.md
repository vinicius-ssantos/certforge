# DevOps practice coverage (#530)

Inventory at main 785de655, 2026-12-02: 100 authored questions, 70 exact Git blob human acceptances, 30 current V2 AI approvals. Manifest remains DRAFT. Published counts below are the 2026-11-29 local review observation, not a new database read.

| Topic | Authored | Human acceptance | V2 AI approval | Observed published |
|---|---:|---:|---:|---:|
| Docker and Containers | 15 | 15 | 0 | 0 |
| Kubernetes Core | 5 | 5 | 0 | 0 |
| Kubernetes Operations | 50 | 50 | 0 | 0 |
| Linux Systems | 5 | 0 | 5 | 5 |
| Networking | 5 | 0 | 5 | 5 |
| CI/CD | 5 | 0 | 5 | 5 |
| Observability & SRE | 6 | 0 | 6 | 6 |
| Cloud & IaC | 0 | 0 | 0 | 0 |
| Infrastructure Security | 9 | 0 | 9 | 9 |
| Operational Architecture | 0 | 0 | 0 | 0 |

Plan: fix session sizing independent of publication. Revalidate the 70 exact human acceptances and use an authorized editorial workflow in the isolated review environment (do not impersonate a reviewer or reinterpret Git acceptance as a server decision). Verify runtime counts after publication; do not auto-promote the pack. Author and technically review Cloud & IaC and Operational Architecture questions, then use the existing editorial lifecycle. Ten questions per topic is a suggested coverage target, not a new readiness gate: the product permits a shorter practice session. No live database changes in this PR.
