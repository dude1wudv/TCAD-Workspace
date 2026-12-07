# 相关技能清单

本次扫描了用户 Codex 技能和工作区技能入口；本项目专用旧入口只有 sentaurus-vm-runner。
一并整理文献、推导、科研路由与中文写作的五个相关用户技能，新增三课程技能。
所有 SKILL.md 含 YAML 文件头在内均不超过 50 行，核心流程可独立阅读。

| 技能 | 行数 | 用途 |
|---|---:|---|
| `sentaurus-vm-runner` | 28 | 沿用原调度器与共享求解池执行仿真运行、恢复、归档核验与续料（2026-11-16 原版 30 行） |
| `research-lit` | 23 | 文献和引用证据 |
| `formula-derivation` | 22 | 公式与假设 |
| `aris-anything` | 11 | 科研任务路由 |
| `avoid-ai-writing-zh` | 25 | 中文审核 |
| `qu-ai-wei` | 26 | 中文改写 |
| `dram-course-workspace` | 16 | 三课程共用资料审计、证据资产提取与契约对齐（2026-11-16 原版 23 行） |
| `tcad-experiment-plan` | 19 | 按导师任务生成/修订研究计划、数据与训练设计、服务器交接；项目源已创建，未同步安装（2026-11-16 原版 28 行） |

维护源：仓库 `skills/`；本机安装：用户 `~/.codex/skills/`。
服务器安装目标：TCAD 仿真用户 `~/.codex/skills/`，具体同步状态见本次整理报告。
`sentaurus-vm-runner` 保留技能名，行为改为复用云端现有运行器。
已授权的新批次使用9vCPU/28GiB的CentOS7.9虚拟机，新profile显式parallel_capacity=9（r3），共享slot0–8；12核/32GB的Rocky9服务器限定QEMU使用CPU0–8，CPU9–11留管理。旧profile缺省3及显式7保留，旧任务不改、不另开池，容量仅在空闲池切换；内存/许可不足降并发。九槽已部署，九并发短探针已完成收集，授权或离线检查通过不表示性能验收通过；实际状态见server-workflow与最新交接。
旧固定 IP、自动许可恢复和第二套 PN 运行脚本已从有效入口移除；旧脚本已校验归档。
原通用技能仍可用于其他项目；TCAD 专有规则只在相应项目上下文生效。
老版说明及界面元数据修改前副本见工作区归档，不把冗长旧文作为每次必读附件。

documents、pdf、presentations 等为系统/插件托管技能，按实际文件任务调用；
不直接重写插件缓存，也不把其长篇内容复制进本次技能包。
系统 skill-creator 用于本次维护，不作为课程运行技能复制。
技能文件部署不表示远端已安装/登录 Codex，也不表示仿真或课程成果已验收。

2026-11-16新增计划技能见 [tcad-experiment-plan](../skills/tcad-experiment-plan/SKILL.md)，实例为 [DDR5/LPDDR5实施计划](../plans/dram-se-ddr5-lpddr5/PLAN.md)。用户最新资源选择为9个独立单核任务并行；计划、运行技能维护源和已部署九槽profile现已对齐。九并发短探针已完成收集，数值与资源验收见server-workflow；本机及远端技能安装状态以nine-guidance-sync.json收据为准。

## 2026-12-01 实证追溯核对

经全工作区工单回执、实验清单、报告审阅记录与维护收据逐项核查，8 项项目维护源技能的证据分级如下：

| 技能名称 | 证据分级 | 应用步骤 | 典型输入 | 产出与可核查实例 |
|---|---|---|---|---|
| `sentaurus-vm-runner` | 调用日志与产物可追溯 | 器件求解调度、回收核验、逐例验收签发与批续料 | `docs/server-workflow.md`、`AUTO-DECISION-LOG.md`、原运行与归档状态 | `AUTO-DECISION-LOG.md` 连续回执、P0/Z/逐例验收签发与 `论文草稿/materials/r06-sign-prep-fill-20261125-01.json` |
| `dram-course-workspace` | 调用日志与产物可追溯 | 三课程共享证据审计、论文图表取证与预测器契约对齐 | `courses/README.md`、`shared/research-brief.md`、`shared/evidence-index.csv`、`plans/dram-se-ddr5-lpddr5/` | `论文草稿/materials/r06-modeling-parameters-20261125.json`、`v3-v4-r04-r06-evidence-metrics-20261124.json`、`R06-P0-REPAIR-AND-SUPPLY-PROPOSAL-20261124.md`、预测器快照校验回执 |
| `research-lit` | 调用日志与产物可追溯 | 文献拆解、实验设计引用与 BibTeX DOI 核验 | `shared/literature/`、根 `参考文献/`、Crossref DOI 查询 | `论文草稿/refs/references.bib`（18 条核验，补全 L07 DOI）及 `experiments/dram-see-v4/MANIFEST.md` 记载的 `stage1/` 文献与设计产物 |
| `aris-anything` | 调用日志与产物可追溯 | 研究规划路由与多阶段资产核查入口 | 研究任务说明与阶段工单上下文 | `experiments/dram-see-v4/MANIFEST.md`（2026-10-12 初始规划路由记录）及 2026-11-24 证据图表资产工单调用记录 |
| `qu-ai-wei` | 报告审阅与产物可追溯 | 中文阶段简报、课程报告与研究论文改写及结构重组 | `reports/final-r4` 源稿与中文改写规范 | `reports/mentor-brief-r4/visual-v3/review.json`（产出 `project-brief.pdf`）与 `reports/mentor-rewrite-r5/documents/rewrite-ledger.md`（产出 `course-report.pdf`、`research-paper.pdf`） |
| `avoid-ai-writing-zh` | 报告审阅与产物可追溯 | 中文初审问题排查与改写后二次复扫 | 报告与论文中文初稿及改写稿 | `reports/mentor-brief-r4/visual-v3/review.json` 与 `reports/mentor-rewrite-r5/documents/qa/editorial-review.md` 二次复扫表 |
| `tcad-experiment-plan` | 模板与规划实例（未同步安装） | 编制与修订研究计划、交接文档与工况矩阵 | `skills/tcad-experiment-plan/assets/*.template.*`、`shared/research-brief.md` | 实例为 `plans/dram-se-ddr5-lpddr5/PLAN.md`、`HANDOFF.md`、`matrix.yaml`；项目源已创建，未同步安装，无运行时工单调用日志 |
| `formula-derivation` | 仅安装与维护记录 | 预留公式与物理假设推导 | — | 仅见 `2026-11-16` 整理与文献同步批次中的精简（285→22 行）、同步与哈希核验记录，当前工作区无推导产物或工单调用实例 |

> 说明：`documents`、`pdf`、`presentations`、`skill-creator` 为系统或插件托管技能，不在项目 `skills/` 目录维护；早期上游路由名 `experiment-plan` 仅见于 `dram-see-v4` 2026-10-12 记录，后续已由本项目 `tcad-experiment-plan` 承接。
