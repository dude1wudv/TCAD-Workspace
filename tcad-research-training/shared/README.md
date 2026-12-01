# 共享研究资料

统一正式题名：**AI辅助下的DRAM存储器单粒子效应评估研究**。

科研训练、项目设计与毕业设计共用同一套研究资料、实验账本、代码与图表。本页维护统一目录用途、数据来源、版本节点与证据状态；原始仿真结果、运行目录、`run_id`、失败记录和封存留出数据全部保留原位，不搬移、不复制大文件，不另建第二套运行账本。

## 三课程共用核心索引

| 内容与目录用途 | 唯一来源或入口 | 数据来源 | 版本 / 时间点 | 证据状态与使用边界 |
|---|---|---|---|---|
| 最新导师范围与正式题名 | [research-brief.md](research-brief.md) | 导师任务书与正式题名截图转录 | 2026-11-16 确认 | 已核实；三门课程共同主线 |
| 研究实施计划（r0.6 主线） | [DDR5/LPDDR5计划](../plans/dram-se-ddr5-lpddr5/PLAN.md) | 按导师四项任务编制与本地重设计冻结 | r0.6（2026-11-17 冻结，持续记录） | 现行主计划；含 13 构型、10 辐照条件、396 正式槽位 |
| r0.6 预算与门禁契约 | [预算修订](../plans/dram-se-ddr5-lpddr5/BUDGET-REVISION-r06-20261117.md) · [r06-gate](../plans/dram-se-ddr5-lpddr5/r06-gate/README.md) · [396 工况清单](../plans/dram-se-ddr5-lpddr5/month-one-cases-r06.json) | 本地设计审查与冻结抽样定义 | r0.6（2026-11-17 冻结） | 已冻结；Z=26/T=68/S=150/R=12/HR=28/HP=30/AL=82，统计用途上限 214 |
| r0.6 自主判据与执行日志 | [AUTO-DECISION-LOG.md](../plans/dram-se-ddr5-lpddr5/AUTO-DECISION-LOG.md) | 本地与服务器原生账本逐次回执追加 | 截至 2026-12-01 | 现行只增台账；截至 2026-12-01：48/48 开发输运池已收，123 直接签收 + 105 零源复用 + 20 Z 复用（248/396），T 保留 2 项挂起，HR/HP 58 例封存 |
| 代表工况 D0/G0 锚点验证 | [R06-ANCHOR-VALIDATION.md](../plans/dram-se-ddr5-lpddr5/R06-ANCHOR-VALIDATION.md) | D0-nominal/G0 原生输运与器件求解核对 | r0.6（2026-11-30/12-01） | 开发复核完成；给出有限发射面截面复算与保护带缺口边界 |
| r0.6 开发复核与论文取证 | [现有结果与论文取证](../reports/r06-development-review.md) | 开发监督快照、预测器 3 折对照与截面复算 | r0.6（2026-11-29/12-01） | 开发诊断完成；`training_eligible=0`、`statistics_eligible=0`、留出未解封 |
| 结果留存与冷备规范 | [RESULT-RETENTION.md](../plans/dram-se-ddr5-lpddr5/RESULT-RETENTION.md) | 两步式无损回收与冻结读取器约束 | r0.6（2026-11-17） | 现行规范；保留关键结果与哈希链，不删除原归档身份 |
| 共用研究任务清单 | [研究计划与任务清单](research-task-checklist.md) | 三门课程复用与补齐任务拆解 | 2026-11-16 起草（r0.6 续推） | 任务跟踪清单；非求解队列 |
| 已核验复用证据（v3/r4） | [reuse-evidence.md](reuse-evidence.md) | v3 64 快照、r4 211 报告包与 128 响应复核 | v3 / r4（2026-11-16 离线复核） | 已离线哈希核验；结论限原冻结设计，不冒充真实 DDR5 校准 |
| 数据字段与合同 | [data-dictionary.md](data-dictionary.md) | v3 34 字段及 v4/r0.6 必备字段口径 | v3/v4 草案（2026-11-16） | 口径参考；实时预测字段以 `predictor/SCHEMA.md` 为准 |
| 指标与标签口径 | [metrics-and-labels.md](metrics-and-labels.md) | 电荷/裕量符号、读窗、分类、分母与防泄漏规则 | 2026-11-16 口径 | 现行基础口径；外部 DDR5 实验口径待导师数据交接闭合 |
| 可直接使用的图表 | [figure-catalog.md](figure-catalog.md) · [figure-catalog.csv](evidence/figure-catalog.csv) | 15 张原图、7 张表与原审阅哈希绑定 | v3 / r4（2026-11-16 盘点） | 已核验历史图件；r0.6 新图另记于 `论文草稿/materials/asset-registry.jsonl` |
| 向导师索取资料清单 | [导师资料清单](mentor-materials-request.md) | M01–M08 待交接实验数据、模型依据与课程要求 | 2026-11-16 建立 | 待交接核验；课题组真实 DDR5 辐照数据尚未入库 |
| 导师新增文献与拆解 | [阅读矩阵与拆解](literature/README.md) · [逐篇拆解](literature/mentor-added-20261116.md) | 根 `参考文献/`、`参考材料/`（L01–L09, J01, P01） | 2026-11-16 拆解 | 已完成方法与边界拆解；不含原始辐照数据或现成 TCAD 工程 |
| 三课程分工与报告复用 | [courses](../courses/README.md) · [report-map.md](report-map.md) | 三门课程教学大纲与同源交付差异 | 2026-11-16 对齐 | 现行入口；同源复用、分开提交、各自满足考核要求 |
| r0.6 与专项诊断实验脚本 | [dram-se-r06](../experiments/dram-se-r06/) · [dram-readout-offset-d1](../experiments/dram-readout-offset-d1/README.md) · [simulation](../simulation/) | 冻结 PMI/输运/供料/读出偏移验证源码 | r0.6 / D1 诊断 | 现行源码与小型摘要；原始运行结果保留于本地或服务器 |
| 历史阶段实验（v1–v4） | [v4 导航](../experiments/dram-see-v4/README.md) · [证据索引](evidence-index.csv) | 历史冻结计划、配对响应、机制见证与失败记录 | v1–v4（2026-09–10） | 历史证据；原样保留失败记录，不作为实时队列 |
| 预测模型与开发评估代码 | [predictor](../predictor/README.md) · [SCHEMA.md](../predictor/SCHEMA.md) | R→A→F 物理约束网络、防泄漏划分与开发诊断 | r0.6 开发版（2026-11-29/12-01） | 离线测试与开发诊断通过；正式训练待翻转样本与资格闭合 |
| 自动化调度与本地导演 | [server-workflow.md](../docs/server-workflow.md) · [local-director](../automation/local-director/README.md) · [调度验证](../automation/server-codex/SCHEDULER-VALIDATION.md) | 本地工单、服务器控制器与原 Runtime、原运行器 | server-codex-v2（2026-11-21 升级，持续运行） | 现行自治链路；历史 2026-11-16 接续计划见 [server-24h-handoff.md](server-24h-handoff.md) |
| AI 技能维护源与实证台账 | [skills.md](../docs/skills.md) · [skills/](../skills/) | 8 项项目技能维护源与工单/报告追溯核对 | 2026-12-01 核对 | 6 项具调用/产物实例，1 项仅具模板实例未安装，1 项仅具安装维护记录 |
| 研究台与公开展示门户 | [research-desk](../research-desk/server/README.md) · [xjtu-shop-site](../../xjtu-shop-site/README.md) | 离线/受邀研究台与只读公开主页/文档/工作流/状态页 | 2026-12-01 更新 | 公开站仅使用脱敏摘要；研究台预测接口待模型冻结后启用 |
| 历史报告、论文草稿与交付包 | [reports](../reports/) · [论文草稿](../../论文草稿/README.md) · [v3 交付说明](../../交付材料_DRAM_SEE_2026-10-11/00_阅读说明.txt) | 历史 `final/r4/r5` 稿件与现行 LaTeX 论文草稿 | 2026-10–12 | `final/r4/r5` 属历史稿；论文草稿第 1–2 章已起草，第 3–5 章待正式数据 |
| 独立旧课与环境验证材料 | [pn-field-desktop](../tests/pn-field-desktop/) · [vdmos-tid-training](../tests/vdmos-tid-training/) · [ddr5-tid-test-design](../../ddr5-tid-test-design/README.md) | 早期 PN/VDMOS 训练与独立 DDR5 TID 课程工程 | 2026-09–10 历史材料 | 仅作方法/工具参考，不混入 DRAM SEE 新成果 |

## 原位保留目录、离线归档与数据边界（不入 Git / 不搬移）

| 类别 | 原位路径（本地记录，不作公开链接） | 归档与保留说明 |
|---|---|---|
| 原始仿真结果与运行目录 | `../local_runtime/`、`../../local_runtime/` 与服务器/虚拟机原 run 目录 | 保留原 `run_id`、清单、TDR/PLT 与执行日志，不复制到课程目录或 Git |
| 本地离线冷归档清单 | `../local_runtime/ARCHIVED-RESULT-PACKAGES-20261118.json` 与 `../../output/local-cleanup-20261118/progress.json` | 记录 2026-11-18 已卸载至独立离线归档介质的大体积结果包（保留输入与哈希索引） |
| 历史整理报告（原 `归档/` 说明） | `../../output/workspace-organize-20261116/整理报告.md` | 原 `归档/20261116-课程整合/` 目录已从当前工作区删除；整理核查记录保留于本地 `output/` |
| 原始文献原件与个人笔记 | 工作区 `参考文献/`、`参考材料/`、`.obsidian/` | 保留原位，阅读拆解与题录见 `literature/` 与 `论文草稿/refs/references.bib` |
| 失败记录保留位置 | v3 `experiments/dram-see-v3/r50-main/data/delivery-r4/20261012T0033Z-full/original-failures.json`；v4 `experiments/dram-see-v4/stage2/evidence-final-r1/failures.json`；r0.6 `plans/dram-se-ddr5-lpddr5/AUTO-DECISION-LOG.md` 与 `experiments/dram-se-r06/p0-bootstrap-activation-r1/launch-diagnosis.json` | 完整保留原失败与挂起记录，不覆盖或删除 |
| 封存留出数据边界 | `plans/dram-se-ddr5-lpddr5/month-one-cases-r06.json`（`HR=28`, `HP=30`）；开发快照收据 `predictor/prepared/r06-dev-label-materialized-20261127T1350Z/verification.json` | 留出标签保持封存（`sealed_labels_read=false`），待模型冻结后一次性独立盲测 |

索引中的分类与状态说明用于统一追溯，不改写原实验账本的状态字段。
正式科学结论仅由完整原始证据与独立验收记录确定；本次整理未启动、重投或停止任何求解任务。
