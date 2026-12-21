export const workflowContent = {
  zh: {
    pageTitle: '研究过程与自动化 · DRAM 单粒子效应评估研究 · tcad.xjtu.shop',
    hero: {
      eyebrow: 'WORKFLOW & AUTOMATION · 2026-12-01 脱敏公开摘要',
      title: '研究过程与自动化',
      formalTitle: 'AI辅助下的DRAM存储器单粒子效应评估研究',
      lead: '本页以 D0-nominal / G0 代表工况串联完整研究过程，呈现可追溯的 AI 技能分工、服务器自动化交接链路、断线找回机制与只读状态页脱敏流程。',
      ctaSteps: '查看八步研究链',
      ctaFlow: '查看服务器流程图',
      ctaDocs: '阅读技术文档',
      ctaStatus: '打开实时状态页',
      jumpLinks: [
        { href: '#case-chain', label: 'D0/G0 八步研究链' },
        { href: '#ai-skills', label: 'AI 技能实证台账' },
        { href: '#automation-flow', label: '服务器自动化流程' },
        { href: '#maturity-status', label: '证据成熟度与 396 槽位' },
        { href: '#evidence-map', label: '共享入口与文档导航' }
      ],
      spotlight: {
        badge: '代表工况 · 零源与受照对照',
        title: 'D0-nominal / G0（1 MeV 质子正入射）',
        meta: '14 nm 级 Saddle-Fin 1T1C · 注入 22.0 ns · 读出 31.9 ns · 终点 35.0 ns',
        rows: [
          { label: '写 1 零源基线（Z）', value: '+26.214 mV', note: '源电荷 0 fC · 通过', tone: 'good' },
          { label: '自然受照 ×1（S p08）', value: 'ΔM −0.148 mV', note: '1,100.33 对 · 未翻转', tone: 'teal' },
          { label: '倍率扫描 ×30（T shape-a）', value: 'ΔM −1.376 mV', note: '37,525.27 对 · 阈值 >30×', tone: 'primary' }
        ],
        barTitle: 'r0.6 正式 396 槽位现状（2026-12-01 账本）',
        barSummary: '248 验收含复用 · 6 留出零源等待 · 2 T 挂起 · 82 AL 待选样 · 58 HR/HP 封存',
        segments: [
          { key: 'direct', label: '直接签收 123', count: 123, tone: 'good' },
          { key: 'reuse', label: '零源与基线复用 125', count: 125, tone: 'teal' },
          { key: 'wait', label: '等待与挂起 8', count: 8, tone: 'warn' },
          { key: 'al', label: '主动学习待选样 82', count: 82, tone: 'primary' },
          { key: 'sealed', label: '留出封存 58', count: 58, tone: 'violet' }
        ]
      }
    },
    maturityStrip: {
      eyebrow: 'EVIDENCE MATURITY · 五类口径分列',
      title: '五类证据成熟度与公开边界',
      lead: '五类统计口径各自独立记录，截至 2026-12-01 公开脱敏汇总如下。实时调度观测见 status.xjtu.shop。',
      items: [
        {
          id: 'collected',
          tone: 'teal',
          tag: '已收集',
          value: '48/48 池 · 123 实算',
          sub: '含 80 开发输运工况（800 万初级事件）、123 项正式直接求解与 20 项开发 Z 基线',
          detail: '工程归档完成并完成逐件哈希核验；另有独立计账的 P0 与开发诊断。'
        },
        {
          id: 'accepted',
          tone: 'good',
          tag: '科学验收通过',
          value: '248 / 396',
          sub: '123 直接签收 + 105 零源复用 + 20 Z 基线复用',
          detail: 'T 66/68（保留 2 项挂起原记录）、S 150/150、R 12/12、Z 20/26。'
        },
        {
          id: 'dev-train',
          tone: 'primary',
          tag: '可做开发训练',
          value: '正式 0 · 诊断 140',
          sub: '正式训练资格为 0；开发诊断对照已完成 42 / 53 / 140 条评估',
          detail: '当前已验收响应读出翻转全为 0，且缺 RC 机理时间常数；诊断全程未读取封存留出集。'
        },
        {
          id: 'formal-stats',
          tone: 'warn',
          tag: '可做正式统计',
          value: '0 / 214',
          sub: '214 项统计用途槽位（S/R/HR/HP）尚未签发正式统计资格',
          detail: '待补逐案统计资格签发、冻结抽样权重闭合与发射面外保护带量化；现阶段给出 D0/G0 有限发射面复算上限。'
        },
        {
          id: 'independent',
          tone: 'violet',
          tag: '独立验证待补',
          value: '58 封存 + 88 待补',
          sub: 'HR(28) + HP(30) 封存、H0–H2 零源 6 项等待、AL 82 项待选样',
          detail: '留出响应待模型冻结后一次性解封盲测；课题组真实 DDR5 辐照台账待交接核验。'
        }
      ]
    },
    caseSection: {
      eyebrow: 'REPRESENTATIVE CASE · D0-NOMINAL / G0',
      title: '代表工况 D0/G0 的八步完整研究链',
      lead: '选用当前证据链最完整的 D0-nominal（L08 14 nm 级代表结构）与 G0（1.0 MeV 质子正入射）零源及受照对照，逐一说明每一步的输入、产出、证据位置与待补边界。',
      tableTitle: 'D0-nominal / G0 零源与受照核心对照（31.9 ns 精确读出点）',
      tableCols: ['工况标识', '辐照与倍率', '注入对数 / 电荷', '方向化裕量 M', '相对零源 ΔM', '存储节点 ΔV_SN1', '读出与验收状态'],
      comparisonRows: [
        {
          caseId: 'r06-z-d0-nominal-b1',
          mode: '写 1 零源对照（Z）',
          charge: '0 对 / 0 fC',
          margin: '+26.214 mV',
          deltaM: '0.000 mV',
          deltaBar: 0,
          deltaV: '0.000 mV',
          status: 'Z 基线复用通过',
          tone: 'good'
        },
        {
          caseId: 'r06-z-d0-nominal-b0',
          mode: '写 0 零源对照（Z）',
          charge: '0 对 / 0 fC',
          margin: '+43.866 mV',
          deltaM: '0.000 mV',
          deltaBar: 0,
          deltaV: '0.000 mV',
          status: 'Z 基线复用通过',
          tone: 'good'
        },
        {
          caseId: 'r06-s-d0-nominal-p08-b1',
          mode: '自然发生 ×1（事件 40808）',
          charge: '1,100.33 对 / 0.1763 fC',
          margin: '+26.066 mV',
          deltaM: '−0.148 mV',
          deltaBar: 11,
          deltaV: '−2.304 mV',
          status: '未翻转 · 科学验收通过',
          tone: 'teal'
        },
        {
          caseId: 'r06-t-d0-nominal-shape-a-x3-b1',
          mode: '模板 64757 ×3（写 1）',
          charge: '3,752.53 对 / 0.6012 fC',
          margin: '+25.971 mV',
          deltaM: '−0.243 mV',
          deltaBar: 18,
          deltaV: '−3.760 mV',
          status: '未翻转 · 科学验收通过',
          tone: 'primary'
        },
        {
          caseId: 'r06-t-d0-nominal-shape-a-x10-b1',
          mode: '模板 64757 ×10（写 1）',
          charge: '12,508.42 对 / 2.0041 fC',
          margin: '+25.614 mV',
          deltaM: '−0.600 mV',
          deltaBar: 44,
          deltaV: '−9.183 mV',
          status: '未翻转 · 科学验收通过',
          tone: 'primary'
        },
        {
          caseId: 'r06-t-d0-nominal-shape-a-x30-b1',
          mode: '模板 64757 ×30（写 1）',
          charge: '37,525.27 对 / 6.0122 fC',
          margin: '+24.838 mV',
          deltaM: '−1.376 mV',
          deltaBar: 100,
          deltaV: '−20.428 mV',
          status: '未翻转 · 阈值右删失 >30×',
          tone: 'primary'
        },
        {
          caseId: 'r06-t-d0-nominal-shape-a-x10-b0',
          mode: '模板 64757 ×10（写 0）',
          charge: '12,508.42 对 / 2.0041 fC',
          margin: '+44.648 mV',
          deltaM: '+0.782 mV',
          deltaBar: 57,
          deltaV: '−3.866 mV',
          status: '未翻转 · 科学验收通过',
          tone: 'primary'
        },
        {
          caseId: 'r06-s/r-d0-nominal-p00-b1',
          mode: '零硅电离抽样复用（S/R）',
          charge: '0 eV（等价零源）',
          margin: '+26.214 mV',
          deltaM: '0.000 mV',
          deltaBar: 0,
          deltaV: '0.000 mV',
          status: '零沉积复用通过',
          tone: 'good'
        }
      ],
      labels: {
        got: '完整结果与参数',
        used: '方法与输入',
        evidence: '代码与证据路径',
        boundary: '当时的验证范围与待补项'
      },
      steps: [
        {
          num: '01',
          summary: '三门课程共用一套证据。DDR5 用于对照工程错误率，LPDDR5 用于研究粒子如何影响器件。',
          short: '导师任务',
          title: '导师任务与课题目标界定',
          phaseTag: '顶层边界',
          tone: 'primary',
          used: '导师正式题名确认件、导师任务书原件及四项工作包映射（调研路线 R、建模与数据集 B、预测与交叉验证 T、验证与因素分析 V）。',
          got: '确定三课程统一题名《AI辅助下的DRAM存储器单粒子效应评估研究》；确立 DDR5 工程错误率外部对照与 LPDDR5 器件机理双主线；锁定首月 1–200 MeV 质子研究区间，明确面向翻转截面与错误率建模。',
          evidence: ['shared/research-brief.md', 'plans/dram-se-ddr5-lpddr5/PLAN.md'],
          docLink: { href: '/docs/#overview', label: '技术文档 · 全栈技术全景' },
          boundary: '课题组前期 DDR5 质子/中子辐照实验与 Geant4 原始数据待交接核验。'
        },
        {
          num: '02',
          summary: 'r0.6 固定了 13 种构型和 10 种辐照条件。去重后保留 97 个输运池，计划安排 396 个正式槽位。',
          short: '文献与工况',
          title: '文献拆解与 r0.6 工况矩阵设计',
          phaseTag: '冻结设计',
          tone: 'primary',
          used: 'L08（Ryu 等 IEEE Access 2025）代表结构、L04 输运耦合参考及 L01–L09/J01 文献矩阵；预算修订与冻结抽样脚本 r06_sampling.py。',
          got: '冻结 D0-nominal 14 nm 级 Saddle-Fin 1T1C 参数（Lg=14 nm, Wfin=8 nm, Tox=6 nm, Hjc=82 nm, Cs=20 fF, CBL=200 fF）；构建 13 构型 × 10 辐照条件、97 去重输运池与 396 正式槽位；确定 G0（1 MeV 质子正入射）与保持窗 r06-hold-window-v1（22.0 ns 注入、31.9 ns 读出、35.0 ns 终点）。',
          evidence: ['shared/literature/mentor-added-20261116.md', 'plans/dram-se-ddr5-lpddr5/BUDGET-REVISION-r06-20261117.md', 'plans/dram-se-ddr5-lpddr5/month-one-cases-r06.json'],
          docLink: { href: '/docs/#tcad-pmi', label: '技术文档 · 器件与建模规范' },
          boundary: '当前协议聚焦 SN1 破坏性读出，未含感放恢复与 SN2 持久翻转；跨 13 构型网格收敛矩阵待补全。'
        },
        {
          num: '03',
          summary: 'D0/G0 工况下，10 万个入射质子中有 7,242 个在硅中沉积了能量。',
          short: 'Geant4 输运',
          title: 'Geant4 单核粒子输运与沉积统计',
          phaseTag: '48/48 池已收',
          tone: 'teal',
          used: 'Geant4 10.7.3（QGSP_BIC + G4EmStandardPhysics_option4，单线程固定种子）、冻结输运源码 transport_l08.cc、调度封装 month_one_transport.py 与导出器 export_r06_dev.py。',
          got: 'D0/G0 原生池在 354 × 240 nm 发射面（A_src = 8.496×10⁻¹⁰ cm²）发射 100,000 个 1 MeV 质子，记录 92,758 个零硅沉积与 7,242 个正硅沉积事件；抽中自然事件 40808（1,100.33 对）与模板事件 64757（1,250.84 对）；全部 80 个开发工况已归档 8,000,000 条初级事件。',
          evidence: ['plans/dram-se-ddr5-lpddr5/R06-ANCHOR-VALIDATION.md', 'predictor/README.md'],
          docLink: { href: '/docs/#geant4', label: '技术文档 · Geant4 输运层' },
          boundary: '发射面为 354 × 240 nm。外围保护带中次级粒子的贡献仍待量化。Geant4 原始数据保存在服务器上。'
        },
        {
          num: '04',
          summary: '事件 40808 映射出 0.1763 fC 电荷，三路积分的相对误差为 1.13×10⁻¹²。',
          short: '源项映射',
          title: '时空电荷投影与有界原子 PMI 映射',
          phaseTag: '误差 < 10⁻⁹',
          tone: 'teal',
          used: '抽样投影脚本 month_one_draw.py / month_one_response.py、全局有界日志 C++ PMI 源码 pmi_r04_nodal.C、空间剂量特征提取器 export_nodal_source_features.py。',
          got: '按 W_Si = 3.6 eV/pair 将硅区电离能量映射为 [22.0, 22.003] ns 节点生成率文件 nodal-source.dat；零源对照为 0 记录 0 分配；D0/G0 事件 40808 序列化 0.1763 fC、三路积分相对误差 1.13×10⁻¹²；模板事件 64757 生成 ×3 / ×10 / ×30 三档源项。',
          evidence: ['experiments/dram-se-r06/p0-bootstrap-activation-r1/README.md', 'plans/dram-se-ddr5-lpddr5/R06-ANCHOR-VALIDATION.md'],
          docLink: { href: '/docs/#tcad-pmi', label: '技术文档 · C++ 原子 PMI' },
          boundary: '离线排序首位的 4,419.42 对天然强沉积候选已完成投影守恒核验（误差 3.6×10⁻¹⁶），尚未注入器件求解。'
        },
        {
          num: '05',
          summary: '写 1 时，自然事件使读出裕量减小 0.148 mV。模板放大到 30 倍后，裕量仍有 24.838 mV。',
          short: 'Sentaurus 求解',
          title: 'Sentaurus 混合模式瞬态器件求解',
          phaseTag: '零源 vs 受照',
          tone: 'good',
          used: 'Synopsys Sentaurus W-2024.09（sdevice 单核混合模式瞬态、Fermi / OldSlotboom / SRH / Auger）、已编译 pmi_r04_nodal.so 与冻结三维网格 cell_msh.tdr。',
          got: '零源基线在 31.9 ns 读出 M_zero = +26.214 mV（写 1）与 +43.866 mV（写 0）；自然事件 ×1 产生 ΔM = −0.148 mV、ΔV_SN1 = −2.304 mV；模板倍率 ×3 / ×10 / ×30 依次产生 ΔM = −0.243 / −0.600 / −1.376 mV（ΔV_SN1 至 −20.428 mV），均保持未翻转。',
          evidence: ['plans/dram-se-ddr5-lpddr5/R06-ANCHOR-VALIDATION.md', 'reports/r06-development-review.md'],
          docLink: { href: '/docs/#tcad-pmi', label: '技术文档 · Sentaurus 瞬态求解' },
          boundary: 'D0/G0 在 ×1 至 ×30 档位均未翻转（阈值右删失 >30×）；D0 写 1 独立时间步敏感性误差界待补测。'
        },
        {
          num: '06',
          summary: '396 个正式槽位中，248 个通过验收，含复用项。另有 2 项倍率扫描仍挂起。',
          short: '逐例验收',
          title: '双阶段门禁与外部逐例科学验收',
          phaseTag: '248/396 通过',
          tone: 'good',
          used: '提交前科学门禁 r06_gate.py、保留读取器验收协议 scientific_acceptance.py、队列核验 review_collections.py 与 case_waits.py。',
          got: '校验 35.0 ns 完整收敛、写/保持极性、三路源积分误差 < 10⁻⁹ 与 31.9 ns 精确共同读点；D0/G0 零源 Z、自然受照 S p08、倍率 T 与零沉积复用均签发有效收据；全矩阵累计 248/396 通过验收含复用，并原样保留 2 项 T 挂起记录。',
          evidence: ['plans/dram-se-ddr5-lpddr5/r06-gate/README.md', 'plans/dram-se-ddr5-lpddr5/AUTO-DECISION-LOG.md'],
          docLink: { href: '/#evidence', label: '首页 · 四级证据账本' },
          boundary: '已验收收据明确标注 training_eligible = false 与 statistics_eligible = false，等待翻转样本与抽样权重闭合。'
        },
        {
          num: '07',
          summary: '在 140 条多剂量开发对照中，配对岭回归预测读出裕量的平均绝对误差为 0.119 mV。',
          short: '模型评估',
          title: '开发对照评估与有限发射面截面复算',
          phaseTag: '开发诊断阶段',
          tone: 'warn',
          used: '预测器包 dram_predictor（r_training.py、baselines.py、response_audit.py、splits.py、aggregation.py），严格在 development_only 与 sealed_labels_read=false 约束下运行。',
          got: '完成 42 / 53 / 140 条开发响应分组交叉对照：接入训练侧标准化后，小网络 SN1 ΔV MAE 由 10.128 mV 降至 0.314 mV；140 条多剂量对照中配对岭回归裕量 MAE 达 0.119 mV；复算 D0/G0（b1）有限发射面截面：R 上限 8.0712×10⁻¹⁰ cm²/bit，S 归档区间 [0, 5.9982×10⁻¹¹] cm²/bit（严格缺失标签范围 [0, 6.1528×10⁻¹¹] cm²/bit）。',
          evidence: ['reports/r06-development-review.md', 'predictor/README.md', 'predictor/SCHEMA.md'],
          docLink: { href: '/docs/#predictor', label: '技术文档 · R→A→F 预测网络' },
          boundary: '正式训练与机理残差消融待出现正翻转样本及 RC 时间常数标定；HR/HP 留出集保持封存。'
        },
        {
          num: '08',
          summary: '三门课程共用 r0.6 复核报告和 D0/G0 验证记录。论文已起草前两章，核验了 18 条参考文献。',
          short: '报告与交付',
          title: '同源复核报告与三门课程统一交付',
          phaseTag: '三课共用源',
          tone: 'violet',
          used: '统一共享索引 shared/README.md、shared/evidence-index.csv、报告复用矩阵 shared/report-map.md 与论文草稿 LaTeX 工程。',
          got: '产出 r0.6 开发复核报告、D0/G0 锚点验证文档、论文草稿第 1–2 章与 18 条核验参考文献、结构化图表资产登记；科研训练、项目设计与毕业设计共用同一套真实证据源并分开满足各自考核模板。',
          evidence: ['shared/README.md', 'shared/evidence-index.csv', 'courses/README.md'],
          docLink: { href: '/docs/#web-telemetry', label: '技术文档 · 公开门户与遥测' },
          boundary: '论文第 3–5 章仍保留待补正式数据占位；线上网页发布留待维护者单独授权。'
        }
      ]
    },
    skillsSection: {
      eyebrow: 'TRACEABLE AI SKILLS · 核对 SKILLS/ 与 DOCS/SKILLS.MD',
      title: '可追溯 AI 技能实证台账',
      lead: '逐项核对 tcad-research-training/skills/ 下全部 8 项技能与 docs/skills.md，按真实调用日志与可核查产物分级展示，仅具安装或维护记录的技能如实标注。',
      filters: [
        { id: 'all', label: '全部项目技能 (8)' },
        { id: 'verified', label: '调用与产物可追溯 (6)' },
        { id: 'template', label: '模板实例 · 未安装 (1)' },
        { id: 'maintenance', label: '仅安装与维护记录 (1)' }
      ],
      fieldLabels: {
        step: '所在步骤',
        input: '所需输入',
        output: '产出内容',
        instance: '可核查实例与证据'
      },
      items: [
        {
          name: 'sentaurus-vm-runner',
          lines: '28 行',
          category: 'verified',
          badge: '调用与产物可追溯',
          tone: 'good',
          step: '第 5–6 步 · 器件求解调度、归档核验与验收续料',
          input: 'skills/sentaurus-vm-runner/SKILL.md、docs/server-workflow.md、AUTO-DECISION-LOG.md、服务器原调度与归档状态。',
          output: '合规批续料决策、P0/Z/逐例验收签发回执、追加台账记录与论文取证摘要 JSON。',
          instance: '2026-11-25 至 12-01 多轮本地工单调用日志（含签发 LHS01/04/05/06 双态 P0 与 8 项验收、11-29 修正依赖并续投 10 项 ×10 算例），产出写入 AUTO-DECISION-LOG.md 与论文取证资产。'
        },
        {
          name: 'dram-course-workspace',
          lines: '16 行',
          category: 'verified',
          badge: '调用与产物可追溯',
          tone: 'good',
          step: '第 7–8 步 · 三课共用证据审计、图表取证与契约对齐',
          input: 'courses/README.md、shared/research-brief.md、shared/evidence-index.csv、plans/dram-se-ddr5-lpddr5/。',
          output: '结构化建模参数表、v3/v4/r0.6 跨阶段对比图表、预测器开发快照导出校验与基线审计方案。',
          instance: '2026-11-24 至 11-27 多轮取证工单调用，产出 r06-modeling-parameters-20261125.json、r06-modeling-matrix.tex、R06-P0-REPAIR-AND-SUPPLY-PROPOSAL-20261124.md 与开发快照核验回执。'
        },
        {
          name: 'research-lit',
          lines: '23 行',
          category: 'verified',
          badge: '调用与产物可追溯',
          tone: 'good',
          step: '第 2 步 & 第 8 步 · 文献拆解、工况依据与 BibTeX 核验',
          input: 'shared/literature/、参考文献目录（L01–L09、J01 等）及 Crossref DOI 检索。',
          output: '经过核验的 BibTeX 题录库、阶段文献阅读笔记与源项/输运设计依据文档。',
          instance: '2026-11-24 文献核验工单补全 L07 DOI 并核验 18 条 references.bib；2026-10-12 dram-see-v4/MANIFEST.md 记载阶段 1 文献与实验设计产物。'
        },
        {
          name: 'aris-anything',
          lines: '11 行',
          category: 'verified',
          badge: '调用与产物可追溯',
          tone: 'good',
          step: '第 1–2 步 & 第 8 步 · 科研流程路由与资产核查入口',
          input: '研究需求说明、阶段目标与对应项目约束文档。',
          output: '将复杂科研任务分派至规划或取证工作流，形成规划总纲与阶段清单。',
          instance: '2026-10-12 dram-see-v4/MANIFEST.md 明确记载初始规划经 aris-anything 路由；2026-11-24 跨版本资产取证工单记录联合加载该技能。'
        },
        {
          name: 'qu-ai-wei',
          lines: '26 行',
          category: 'verified',
          badge: '报告审阅与产物可追溯',
          tone: 'good',
          step: '第 8 步 · 中文报告与论文草稿改写重组',
          input: '阶段源稿（reports/final-r4）与中文学术表达精简规范。',
          output: '结构更紧凑、论证直接的中文项目简报、课程报告与研究论文源稿及 PDF。',
          instance: 'reports/mentor-brief-r4/visual-v3/review.json 与 reports/mentor-rewrite-r5/documents/rewrite-ledger.md 留有完整改写与哈希记录，产出 project-brief.pdf、course-report.pdf 与 research-paper.pdf。'
        },
        {
          name: 'avoid-ai-writing-zh',
          lines: '25 行',
          category: 'verified',
          badge: '报告审阅与产物可追溯',
          tone: 'good',
          step: '第 8 步 · 中文初审与改写后二次复扫',
          input: '中文报告与论文初稿及改写稿件。',
          output: '问题清单、改写前后对照审阅表与终稿中文质量核查记录。',
          instance: 'reports/mentor-brief-r4/visual-v3/review.json 与 reports/mentor-rewrite-r5/documents/qa/editorial-review.md 完整记载初审与二次复扫过程。'
        },
        {
          name: 'tcad-experiment-plan',
          lines: '19 行',
          category: 'template',
          badge: '模板实例 · 未同步安装',
          tone: 'warn',
          step: '第 2 步 · 研究计划、交接文档与工况矩阵编制',
          input: 'skills/tcad-experiment-plan/assets/ 下 PLAN / HANDOFF / matrix 模板及导师任务摘要。',
          output: '结构化实施计划、服务器交接规范与矩阵配置文件。',
          instance: 'docs/skills.md 指定其规划实例为 plans/dram-se-ddr5-lpddr5/PLAN.md（配套 HANDOFF.md 与 matrix.yaml）；当前标注为“项目源已创建，未同步安装”，无运行时工单调用日志。'
        },
        {
          name: 'formula-derivation',
          lines: '22 行',
          category: 'maintenance',
          badge: '仅安装与维护记录',
          tone: 'violet',
          step: '预留 · 公式与物理假设推导',
          input: '待推导物理假设与符号约束（尚未在 r0.6 触发实际推导任务）。',
          output: '当前工作区无推导文档或工单调用产物。',
          instance: '仅在 docs/skills.md 及 2026-11-16 整理与文献同步批次中留有精简（285→22 行）、安装同步与 SHA-256 核验记录。'
        }
      ],
      systemFootnoteTitle: '系统与插件托管技能备注（位于项目 skills/ 目录之外）',
      systemFootnote: 'docs/skills.md 另提及由运行环境或插件托管的 pdf、presentations、documents 与 skill-creator（其中 pdf 与 presentations 在报告及演示构建留有调用记录）；早期 2026-10-12 v4 文档提及的上游路由名 experiment-plan 已由项目内 tcad-experiment-plan 承接。'
    },
    automationSection: {
      eyebrow: 'SERVER AUTOMATION & RECOVERY · 自治调度闭环',
      title: '服务器自动化、断线找回与只读脱敏流程图',
      lead: '展示本地工单、服务器控制器与原 Runtime、原运行器、虚拟机共享求解池、结果回收核验、科研验收与只读状态页之间的交接关系。全页严格区分服务器与虚拟机。',
      modes: [
        { id: 'normal', label: '主闭环交接' },
        { id: 'recovery', label: '断线按原身份找回' },
        { id: 'sanitize', label: '脱敏进入只读状态页' }
      ],
      diagramHint: '点击图中任意环节查看代码入口、交接契约与边界说明；窄屏可左右滑动查看完整流程图。',
      swimlanes: {
        local: '本地控制端 · Windows',
        server: '服务器控制面 · Rocky Linux 9',
        vm: '虚拟机共享求解池 · CentOS 7.9',
        pub: '脱敏只读公网'
      },
      edgeLabels: {
        dispatch: '工单与回执校验',
        intent: '落盘意图后调用',
        reserve: '预约槽位 + 脱离启动',
        collect: '终态打包 results.tar',
        release: '复验后释放槽位',
        accept: '归档交接验收',
        recover: '断线恢复: allow_submit=False 先对账 · 四元组核身',
        project: '15s /live.json + 60s /status.json 脱敏投影'
      },
      nodes: [
        {
          id: 'local-director',
          step: '01',
          kicker: 'LOCAL DIRECTOR',
          label: '本地工单队列',
          sub: '保活 + 脉冲 · 单活工单',
          tone: 'primary',
          code: 'automation/local-director/{watchdog.py,director_ctl.py,campaign_fsm.py}',
          handoff: '双定时任务驱动保活与进度脉冲；按优先级维护单活工单队列，经只读监督与确定性预检生成回执，不绕过服务器原运行器直投求解。',
          guardrail: '单活锁防并发派单；敏感文本过滤后再推送脱敏控制面快照。'
        },
        {
          id: 'server-runtime',
          step: '02',
          kicker: 'CONTROLLER & RUNTIME',
          label: '服务器控制器与原 Runtime',
          sub: '5s 批量探针 · r06_gate',
          tone: 'primary',
          code: 'automation/server-codex/{controller.py,scheduler_engine.py,runtime.py,r06_gate.py}',
          handoff: 'systemd 单例托管；每 5 秒有界批量探针收集进程、锁、内存与磁盘余量，通过科学门禁与资源准入后，先将不可变任务意图落盘 runtime.json 再调用原运行器。',
          guardrail: '重启或异常后首拍强制 allow_submit=False 先全量对账；发现未识别进程即锁定新提交。'
        },
        {
          id: 'native-runner',
          step: '03',
          kicker: 'NATIVE RUNNER',
          label: '原运行器',
          sub: 'tcad.py · operation.py',
          tone: 'teal',
          code: 'scripts/tcad.py · experiments/dram-see-v4/transport-probe/operation.py',
          handoff: '获取原属主锁，冻结输入 SHA-256 并写入本地清单（manifest.json / operation.json），在虚拟机预约槽位后以脱离会话方式启动求解。',
          guardrail: '对已存在的原任务标识自动降级为只读状态查询，绝不重复起新进程覆盖原目录。'
        },
        {
          id: 'vm-pool',
          step: '04',
          kicker: 'VM SHARED POOL',
          label: '虚拟机共享求解池',
          sub: '.solver-slots · 16 槽现行池',
          tone: 'teal',
          code: 'scripts/tcad.py (PARALLEL_CODE · .solver.lock · slot-*.json)',
          handoff: 'TCAD 与 Geant4 共用一套共享门锁与单槽排他租约（RESERVED → ACTIVE → COLLECTED），绑定 CPU 亲和集，空闲排空后切换池配置。',
          guardrail: '启动即校验 process-identity.json 与 run.sh SHA-256；未释放租约前禁止复用槽位。'
        },
        {
          id: 'collector',
          step: '05',
          kicker: 'COLLECT & VERIFY',
          label: '结果回收核验',
          sub: '单并发归档 · 两步留存',
          tone: 'good',
          code: 'automation/server-codex/{scheduler_collector.py,result_maintenance.py}',
          handoff: '确认进程终态退出与磁盘余量后，虚拟机侧锁定并打包不可变 results.tar 与成员哈希表；流式传回服务器并逐件复验 SHA-256 后释放槽位。',
          guardrail: '后台留存回收保留 manifest.json 与 results_sha256 绑定；仅工程终态归档记为 COLLECTED。'
        },
        {
          id: 'acceptance',
          step: '06a',
          kicker: 'SCIENTIFIC GATE',
          label: '科研验收签发',
          sub: 'case-acceptance · z-baseline',
          tone: 'good',
          code: 'plans/dram-se-ddr5-lpddr5/r06-gate/ · research_projection.py',
          handoff: '独立核验 35.0 ns 收敛、31.9 ns 读点、三路源积分误差 < 10⁻⁹ 与网格一致后，在外部独立签发逐例验收或零源/Z 基线复用收据。',
          guardrail: 'COLLECTED 与 solved 均不等同 accepted；未完成抽样权重与资格签发前 statistics_eligible 保持为 0。'
        },
        {
          id: 'status-page',
          step: '06b',
          kicker: 'PUBLIC READ-ONLY',
          label: '脱敏只读状态页',
          sub: '15s live · 60s full · 防火墙',
          tone: 'violet',
          code: 'xjtu-shop-site/status-checker/{status_checker.py,scheduler_observation.py,research_projection.py}',
          handoff: '定时生成 live.json（15 秒）与 status.json（60 秒），经 PUBLIC_REDACTION 正则防火墙校验后原子替换发布到只读站点。',
          guardrail: '剔除内部路径、原始运行标识、PID、凭证与 58 例 HR/HP 明细；四层磁盘与内存独立上报。'
        }
      ],
      recoveryCard: {
        title: '断线后按原任务身份找回作业',
        badge: '防重投 · 幂等对账',
        steps: [
          {
            num: '1',
            title: '启动先对账、禁止盲投',
            desc: '服务器控制器重启或通信异常后，首轮 tick 强制 allow_submit=False，优先扫描既有意图、清单与虚拟机锁，发现未知活跃进程即暂停新提交。'
          },
          {
            num: '2',
            title: '提交前先落盘不可变身份',
            desc: '调用原运行器前先原子写入 runtime.json 意图（绑定任务摘要与输入 SHA-256），原运行器再生成对应 manifest.json 或 operation.json。'
          },
          {
            num: '3',
            title: '内核四元组核身找回原进程',
            desc: '断线重连后只对原任务身份执行只读状态探查，联合校验 PID、start_ticks、boot_id 与 run.sh SHA-256；已存在目录自动转为查态，绝不重投。'
          },
          {
            num: '4',
            title: '异常场景不可逆闭合',
            desc: '虚拟机重启导致无退出码终止时生成中断证明并归档为 INTERRUPTED_COLLECTED；未实际启动的意图经全锁核查签发 prove-unlaunched 闭合为 FAILED_UNLAUNCHED。'
          }
        ]
      },
      sanitizeCard: {
        title: '运行与验收摘要脱敏进入只读状态页',
        badge: '白名单投影 · 正则防火墙',
        cols: ['数据来源', '剔除与封存规则', '公网可见摘要'],
        rows: [
          {
            src: '本地工单控制面',
            strip: '剥离凭证、绝对路径、内网域名、SSH 别名、原始运行标识与越权成功措辞',
            keep: '状态枚举、日配额计数、区块进度与四层磁盘字节余量（各自独立不相加）'
          },
          {
            src: '虚拟机观测与进程探针',
            strip: '隐藏原始运行标识、PID、命令原文、未白名单参数与封存池作业明细',
            keep: '哈希句柄 RUN-<12位>、封存作业匿名化为 ANON-<N>、CPU/内存/许可在线状态'
          },
          {
            src: '科研账本与逐例验收',
            strip: '完全剥离 HR(28)/HP(30) 逐例卡片与参数，隐藏私有验收文件与原始 SHA 链',
            keep: '396 槽位区块统计、公开开发块进度、独立计账的 P0 诊断与 214 统计用途上限'
          },
          {
            src: '发布前正则防火墙',
            strip: '全树递归校验，命中敏感路径、原始运行标识、PID 或许可变量即中止发布',
            keep: '通过校验后原子替换 0644 只读 /live.json（15s）与 /status.json（60s）'
          }
        ]
      },
      timeline: {
        title: '历史部署与演进记录（核实日期）',
        subtitle: '按工作区验证报告、交接文档与决策日志核对的脱敏里程碑，所有日期均对应可查文档。',
        items: [
          { date: '2026-09-22', tag: '环境资质', title: '本地虚拟机与 Sentaurus W-2024.09 环境资质通过', desc: '完成 PN 二极管单核试跑、归档哈希复验与环境基线固化。' },
          { date: '2026-10-10', tag: 'v2 / v3', title: 'DRAM SEE v2/v3 独立验收与接管归档', desc: '完成 r4 独立验收审阅、配对实验复核与历史失败账本固化。' },
          { date: '2026-10-15 ~ 16', tag: 'v4 PMI', title: '定位局部 PMI 生命周期缺陷并冻结 S2 离线契约', desc: '单发跟踪锁定初始化回调问题，形成后续全局有界原子 PMI 路线。' },
          { date: '2026-10-21', tag: '本地收尾', title: 'v4 本地虚拟机长程波形任务交接封存', desc: '暂停并保留原任务身份与目录，准备向云服务器迁移。' },
          { date: '2026-11-15 ~ 16', tag: '云端迁移', title: '迁移至云服务器、扩容 12 核/9 槽并启用 server-codex v2', desc: '完成 7→9 槽共享池探针与 100 项 Linux / 22 项 Windows 回归测试，启用受控自治与失败归档修复热重载。' },
          { date: '2026-11-17', tag: 'r0.6 授权', title: '虚拟机存储扩容、留存回收上线、r0.6 授权与状态页发布', desc: '完成 40 GiB 存储扩容、原子 PMI 编译、r0.6（396 槽位）意图对账上线，以及只读状态页 r0.6 投影（113 项通过）。' },
          { date: '2026-11-18 ~ 19', tag: '并发实测', title: '14 核扩容基准比对并定案 6×1 + 2×2 布局', desc: '实测 5×2 与 10×1 吞吐后，采纳单核与双核混排策略并恢复托管。' },
          { date: '2026-11-20', tag: '20 核切流', title: '20 核服务器 / 17 vCPU 虚拟机与 13 槽共享池上线', desc: '配置 12×1 + 1×4 槽位并开启开机自启，同步收尾 P0 首波验证。' },
          { date: '2026-11-21', tag: '调度升级', title: '异步共享池 SchedulerEngine 升级上线', desc: '上线单并发 AsyncCollectorPool、5 秒有界批量探针与进程会话核身修复（243 项控制器测试通过）。' },
          { date: '2026-11-24', tag: '脏树保护', title: '远端状态站未提交改动拦截自动发布', desc: 'deploy-bundle.sh 干净工作树门禁生效，暂缓线上覆写，仅推送脱敏控制面快照。' },
          { date: '2026-11-25 ~ 26', tag: '16 槽托管', title: '实用判据修订、32 输运池解锁与 Windows 看门狗注册', desc: '记录 r06-step-tol-v2 等三项修订，在 16 槽共享池启动新批次并注册本地双定时看门狗。' },
          { date: '2026-11-28 ~ 12-01', tag: '连续供料', title: '48/48 开发输运池齐备与 248/396 验收含复用稳态推进', desc: '单控制器零重启持续供料，累计 123 直接签收、105 零源复用与 20 Z 基线复用；HR/HP 58 例保持封存。' }
        ]
      }
    },
    matrixSection: {
      eyebrow: '396-CASE BREAKDOWN & PENDING EVIDENCE',
      title: 'r0.6 396 正式槽位结构与待补证据',
      lead: '逐块展示 r0.6 冻结矩阵截至 2026-12-01 的真实计数校验（合计严丝合缝为 396），并集中列出当前待闭合证据项。',
      tableCols: ['区块', '用途定位', '计划数', '2026-12-01 状态明细', '口径归属'],
      blocks: [
        { block: 'Z', role: '零源基线（13 构型 × 双态）', planned: 26, status: '20 开发构型全部通过（含实用判据签收）；6 留出构型（H0–H2）待准入', scope: '开发已通过 20 / 留出待补 6', tone: 'good' },
        { block: 'T', role: '阈值倍率扫描（×3/×10/×30）', planned: 68, status: '66 项通过科学验收；2 项已绑定运行因源前网格/限值问题挂起跳过并原样保留', scope: '已验收 66 / 保留挂起 2', tone: 'good' },
        { block: 'S', role: '分层概率抽样（统计主池）', planned: 150, status: '57 项直接求解签收 + 93 项零沉积复用收据（逐案统计资格待统一签发）', scope: '已验收含复用 150 / 统计资格 0', tone: 'teal' },
        { block: 'R', role: '简单随机抽样（无偏校验）', planned: 12, status: '12 项均抽中零硅沉积并完成等价复用收据（待抽样权重闭合）', scope: '零源复用 12 / 统计资格 0', tone: 'teal' },
        { block: 'AL', role: '主动学习储备槽位', planned: 82, status: '82 项等待开发模型收敛与冻结后按不确定度分批选样', scope: '独立推进待补', tone: 'primary' },
        { block: 'HR', role: '辐射条件留出盲测（C2/C3）', planned: 28, status: '28 项全程封存（sealed_labels_read=false），仅模型冻结后解封一次', scope: '封存独立验证', tone: 'violet' },
        { block: 'HP', role: '器件构型留出盲测（H0–H2）', planned: 30, status: '30 项全程封存（sealed_labels_read=false），含 24 统计槽位与 6 阈值槽位', scope: '封存独立验证', tone: 'violet' }
      ],
      totalRow: { label: '合计校验', planned: 396, summary: '123 直接签收 + 105 零源复用 + 20 Z 复用 + 6 等待 + 2 挂起 + 82 待选样 + 58 封存 = 396' },
      pendingTitle: '当前待补证据清单',
      pendingItems: [
        '正翻转监督样本与 RC 机理时间常数：现有已验收响应读出翻转全为 0，正式训练资格与机理残差消融待高电荷/翻转样本补齐。',
        '逐案统计资格与发射面外保护带：214 项统计槽位待完成冻结抽样帧、纳入概率权重回放及面外次级粒子贡献量化。',
        'D0 写 1 独立时间步与网格误差界：当前数值参考借用写 0 的 101.56 µV 误差界，写 1 独立细步敏感性待补测。',
        '留出构型 H0–H2 零源准入：H0 写 0 细步差超限、H1/H2 几何边界校验暂缓，6 项留出零源尚待闭合。',
        '课题组真实 DDR5 辐照与实验台账：M01–M08 待交接项尚未完成本地核验入账，外部实验对照模块暂以合成记录联调。',
        '论文第 3–5 章与线上发布授权：论文草稿第 3–5 章待填正式统计与独立盲测结论；线上发布留待维护者单独授权。'
      ]
    },
    linksSection: {
      eyebrow: 'SHARED PORTAL & WORKSPACE INDEX',
      title: '站内文档直达与三课共用索引',
      lead: '科研训练、项目设计与毕业设计共用同一套研究资料与证据台账。下方提供站内技术章节直达入口及本地工作区核心文档索引。',
      portalCards: [
        { href: '/docs/#overview', badge: 'DOCS 01', title: '全栈技术全景', desc: '核对五层技术栈、冻结 JSON/CSV 契约与公网隔离设计。' },
        { href: '/docs/#geant4', badge: 'DOCS 02', title: 'Geant4 粒子输运', desc: '查看 QGSP_BIC + EM Opt4 物理列表、核反应血缘与零沉积保留。' },
        { href: '/docs/#tcad-pmi', badge: 'DOCS 03', title: 'TCAD 与原子 PMI', desc: '查阅 14 nm Saddle-Fin 建模、C++ 全局原子有界日志与数值调优。' },
        { href: '/docs/#predictor', badge: 'DOCS 04', title: 'R→A→F 预测网络', desc: '核对三阶段物理约束结构、Horvitz-Thompson 聚合与防泄漏分组 CV。' },
        { href: '/docs/#agent-autonomy', badge: 'DOCS 05', title: '服务器自治调度', desc: '查看事件驱动控制面、进程身份防伪与两步式冷备回收细节。' },
        { href: '/docs/#web-telemetry', badge: 'DOCS 06', title: '双频只读遥测', desc: '核对 15s/60s 投影机制、SQLite 只读防篡改与正则脱敏防火墙。' }
      ],
      workspaceIndexTitle: '三课程共用本地仓库入口速查',
      workspaceIndex: [
        { role: '共享总索引', path: 'tcad-research-training/shared/README.md', note: '统一目录用途、数据来源、版本节点与原位保留边界' },
        { role: '机器证据台账', path: 'tcad-research-training/shared/evidence-index.csv', note: '覆盖历史 v1–v4 至现行 r0.6、预测器、自动化与冷归档的 41 项索引' },
        { role: '三课程分工', path: 'tcad-research-training/courses/README.md', note: '科研训练 / 项目设计 / 毕业设计同源复用与独立交付规则' },
        { role: 'AI 技能核对', path: 'tcad-research-training/docs/skills.md', note: '8 项项目技能实际行数与 2026-12-01 实证追溯分级' },
        { role: '服务器交接规范', path: 'tcad-research-training/docs/server-workflow.md', note: '共享求解池拓扑演进、原运行器锁与断线恢复原则' },
        { role: '实时监控门户', path: 'https://status.xjtu.shop', href: 'https://status.xjtu.shop', note: '只读查看服务器/虚拟机四层空间、运行槽位与 15s 脱敏状态' }
      ]
    }
  },
  en: {
    pageTitle: 'Research Workflow & Automation · DRAM SEE Research · tcad.xjtu.shop',
    hero: {
      eyebrow: 'WORKFLOW & AUTOMATION · 2026-12-01 REDACTED PUBLIC SUMMARY',
      title: 'Research Workflow & Automation',
      formalTitle: 'AI-Assisted Assessment of Single-Event Effects in DRAM Memories',
      lead: 'Walks through the full research pipeline via the recorded D0-nominal / G0 control case, audits traceable AI skills, and maps server autonomy, disconnect recovery, and public status redaction.',
      ctaSteps: 'Explore 8-Step Chain',
      ctaFlow: 'Inspect Automation Flow',
      ctaDocs: 'Open Tech Docs',
      ctaStatus: 'Open Live Status',
      jumpLinks: [
        { href: '#case-chain', label: 'D0/G0 8-Step Chain' },
        { href: '#ai-skills', label: 'Traceable AI Skills' },
        { href: '#automation-flow', label: 'Server Automation Flow' },
        { href: '#maturity-status', label: 'Maturity & 396 Slots' },
        { href: '#evidence-map', label: 'Shared Docs & Index' }
      ],
      spotlight: {
        badge: 'Anchor Case · Zero-Source vs Irradiated',
        title: 'D0-nominal / G0 (1 MeV Normal Proton)',
        meta: '14 nm Saddle-Fin 1T1C · Strike 22.0 ns · Readout 31.9 ns · End 35.0 ns',
        rows: [
          { label: 'Write-1 Zero Baseline (Z)', value: '+26.214 mV', note: '0 fC source · Validated', tone: 'good' },
          { label: 'Natural Hit ×1 (S p08)', value: 'ΔM −0.148 mV', note: '1,100.33 pairs · No upset', tone: 'teal' },
          { label: 'Scaled Sweep ×30 (T shape-a)', value: 'ΔM −1.376 mV', note: '37,525.27 pairs · Threshold >30×', tone: 'primary' }
        ],
        barTitle: 'r0.6 Formal 396-Slot Distribution (2026-12-01 Ledger)',
        barSummary: '248 accepted incl. reuse · 6 holdout Z waiting · 2 T held · 82 AL pending · 58 HR/HP sealed',
        segments: [
          { key: 'direct', label: 'Direct Accepted 123', count: 123, tone: 'good' },
          { key: 'reuse', label: 'Zero/Z Reuse 125', count: 125, tone: 'teal' },
          { key: 'wait', label: 'Waiting & Held 8', count: 8, tone: 'warn' },
          { key: 'al', label: 'AL Queue 82', count: 82, tone: 'primary' },
          { key: 'sealed', label: 'Sealed Holdout 58', count: 58, tone: 'violet' }
        ]
      }
    },
    maturityStrip: {
      eyebrow: 'EVIDENCE MATURITY · FIVE SEPARATE COUNTS',
      title: 'Five-Tier Evidence Maturity & Boundaries',
      lead: 'Each maturity tier is tracked independently on the 2026-12-01 audited public snapshot. Live observations remain on status.xjtu.shop.',
      items: [
        {
          id: 'collected',
          tone: 'teal',
          tag: 'Collected',
          value: '48/48 Pools · 123 Direct',
          sub: '80 dev transport conditions (8M primaries), 123 direct TCAD solves, and 20 dev Z baselines',
          detail: 'Archive bundles hash-verified; P0 and exploratory diagnostics are accounted separately.'
        },
        {
          id: 'accepted',
          tone: 'good',
          tag: 'Scientifically Accepted',
          value: '248 / 396',
          sub: '123 direct signed + 105 zero-source reuse + 20 Z-baseline reuse',
          detail: 'T 66/68 (2 held originals preserved), S 150/150, R 12/12, and Z 20/26.'
        },
        {
          id: 'dev-train',
          tone: 'primary',
          tag: 'Usable for Dev/Training',
          value: 'Formal 0 · Diag 140',
          sub: 'Formal training_eligible = 0; development diagnostics run on 42 / 53 / 140 responses',
          detail: 'All accepted responses currently have readout_error = 0 and lack RC τ calibration; sealed sets untouched.'
        },
        {
          id: 'formal-stats',
          tone: 'warn',
          tag: 'Usable for Formal Stats',
          value: '0 / 214',
          sub: '214 statistics-intent slots (S/R/HR/HP) await per-case statistics eligibility',
          detail: 'Requires per-case eligibility signing, frozen sampling-weight replay, and guard-band quantification.'
        },
        {
          id: 'independent',
          tone: 'violet',
          tag: 'Independent Validation Pending',
          value: '58 Sealed + 88 Pending',
          sub: 'HR(28) + HP(30) sealed, 6 H0–H2 zero baselines waiting, 82 AL pending',
          detail: 'Holdout responses stay sealed until model freeze; group DDR5 irradiation ledgers await handoff.'
        }
      ]
    },
    caseSection: {
      eyebrow: 'REPRESENTATIVE CASE · D0-NOMINAL / G0',
      title: 'End-to-End 8-Step Pipeline on D0-nominal / G0',
      lead: 'Traces the best-documented control pair (D0-nominal 14 nm Saddle-Fin under G0 1 MeV normal proton) across all eight research stages with exact inputs, outputs, evidence pointers, and open boundaries.',
      tableTitle: 'D0-nominal / G0 Zero-Source vs Irradiated Readout Comparison (31.9 ns)',
      tableCols: ['Case ID', 'Condition & Scale', 'Injected Pairs / Charge', 'Margin M', 'Delta ΔM', 'Storage ΔV_SN1', 'Readout & Acceptance'],
      comparisonRows: [
        {
          caseId: 'r06-z-d0-nominal-b1',
          mode: 'Write-1 Zero Baseline (Z)',
          charge: '0 pairs / 0 fC',
          margin: '+26.214 mV',
          deltaM: '0.000 mV',
          deltaBar: 0,
          deltaV: '0.000 mV',
          status: 'Z-baseline validated',
          tone: 'good'
        },
        {
          caseId: 'r06-z-d0-nominal-b0',
          mode: 'Write-0 Zero Baseline (Z)',
          charge: '0 pairs / 0 fC',
          margin: '+43.866 mV',
          deltaM: '0.000 mV',
          deltaBar: 0,
          deltaV: '0.000 mV',
          status: 'Z-baseline validated',
          tone: 'good'
        },
        {
          caseId: 'r06-s-d0-nominal-p08-b1',
          mode: 'Natural ×1 (Event 40808)',
          charge: '1,100.33 pairs / 0.1763 fC',
          margin: '+26.066 mV',
          deltaM: '−0.148 mV',
          deltaBar: 11,
          deltaV: '−2.304 mV',
          status: 'No upset · Accepted',
          tone: 'teal'
        },
        {
          caseId: 'r06-t-d0-nominal-shape-a-x3-b1',
          mode: 'Template 64757 ×3 (Write-1)',
          charge: '3,752.53 pairs / 0.6012 fC',
          margin: '+25.971 mV',
          deltaM: '−0.243 mV',
          deltaBar: 18,
          deltaV: '−3.760 mV',
          status: 'No upset · Accepted',
          tone: 'primary'
        },
        {
          caseId: 'r06-t-d0-nominal-shape-a-x10-b1',
          mode: 'Template 64757 ×10 (Write-1)',
          charge: '12,508.42 pairs / 2.0041 fC',
          margin: '+25.614 mV',
          deltaM: '−0.600 mV',
          deltaBar: 44,
          deltaV: '−9.183 mV',
          status: 'No upset · Accepted',
          tone: 'primary'
        },
        {
          caseId: 'r06-t-d0-nominal-shape-a-x30-b1',
          mode: 'Template 64757 ×30 (Write-1)',
          charge: '37,525.27 pairs / 6.0122 fC',
          margin: '+24.838 mV',
          deltaM: '−1.376 mV',
          deltaBar: 100,
          deltaV: '−20.428 mV',
          status: 'No upset · Right-censored >30×',
          tone: 'primary'
        },
        {
          caseId: 'r06-t-d0-nominal-shape-a-x10-b0',
          mode: 'Template 64757 ×10 (Write-0)',
          charge: '12,508.42 pairs / 2.0041 fC',
          margin: '+44.648 mV',
          deltaM: '+0.782 mV',
          deltaBar: 57,
          deltaV: '−3.866 mV',
          status: 'No upset · Accepted',
          tone: 'primary'
        },
        {
          caseId: 'r06-s/r-d0-nominal-p00-b1',
          mode: 'Zero-Silicon-Ionization Reuse (S/R)',
          charge: '0 eV (Zero equivalence)',
          margin: '+26.214 mV',
          deltaM: '0.000 mV',
          deltaBar: 0,
          deltaV: '0.000 mV',
          status: 'Zero-source reuse accepted',
          tone: 'good'
        }
      ],
      labels: {
        got: 'Full results and parameters',
        used: 'Methods and inputs',
        evidence: 'Code and evidence paths',
        boundary: 'Scope and open checks at the time'
      },
      steps: [
        {
          num: '01',
          summary: 'The three courses share one evidence base. DDR5 provides the error-rate comparison and LPDDR5 the device model.',
          short: 'Advisor Task',
          title: 'Advisor Mandate & Unified Scope',
          phaseTag: 'Mandate',
          tone: 'primary',
          used: 'Confirmed formal thesis title, advisor task brief, and the four-package roadmap (Literature R, Modeling & Dataset B, Prediction & CV T, Validation V).',
          got: 'Locked one unified title across Research Training, Project Design, and Graduation Thesis; paired DDR5 external error-rate validation with LPDDR5 physical modeling across 1–200 MeV protons.',
          evidence: ['shared/research-brief.md', 'plans/dram-se-ddr5-lpddr5/PLAN.md'],
          docLink: { href: '/docs/#overview', label: 'Tech Docs · Full-Stack Overview' },
          boundary: 'Original group DDR5 proton/neutron test logs and Geant4 archives await verified handoff.'
        },
        {
          num: '02',
          summary: 'The r0.6 design spans 13 profiles and 10 irradiation conditions, with 97 distinct transport pools and 396 planned slots.',
          short: 'Literature & Matrix',
          title: 'Literature Synthesis & Frozen r0.6 Matrix',
          phaseTag: 'Frozen Design',
          tone: 'primary',
          used: 'L08 (Ryu et al. IEEE Access 2025) cell parameters, L04 transport coupling reference, L01–L09/J01 notes, and frozen r06_sampling.py matrix definitions.',
          got: 'Defined D0-nominal 14 nm Saddle-Fin 1T1C (Lg=14 nm, Wfin=8 nm, Tox=6 nm, Hjc=82 nm, Cs=20 fF, CBL=200 fF); froze 13 profiles × 10 irradiation pools, 97 unique transport pools, 396 formal slots, and the r06-hold-window-v1 timing contract (22.0 / 31.9 / 35.0 ns).',
          evidence: ['shared/literature/mentor-added-20261116.md', 'plans/dram-se-ddr5-lpddr5/BUDGET-REVISION-r06-20261117.md', 'plans/dram-se-ddr5-lpddr5/month-one-cases-r06.json'],
          docLink: { href: '/docs/#tcad-pmi', label: 'Tech Docs · TCAD Device Setup' },
          boundary: 'Measures destructive SN1 readout only; sense-amp restore, SN2 retention, and 13-profile mesh convergence remain open.'
        },
        {
          num: '03',
          summary: 'In D0/G0, 7.242% of incident protons deposited energy in silicon.',
          short: 'Geant4 Transport',
          title: 'Single-Thread Geant4 Proton Transport',
          phaseTag: '48/48 Pools',
          tone: 'teal',
          used: 'Geant4 10.7.3 (QGSP_BIC + G4EmStandardPhysics_option4, single-threaded deterministic seed), frozen transport_l08.cc, month_one_transport.py, and export_r06_dev.py.',
          got: 'Simulated 100,000 normal 1 MeV protons over 354 × 240 nm (A_src = 8.496×10⁻¹⁰ cm²): 92,758 zero-silicon events and 7,242 positive events, sampling Event 40808 (1,100.33 pairs) and template Event 64757 (1,250.84 pairs); all 80 dev conditions archived 8,000,000 primaries.',
          evidence: ['plans/dram-se-ddr5-lpddr5/R06-ANCHOR-VALIDATION.md', 'predictor/README.md'],
          docLink: { href: '/docs/#geant4', label: 'Tech Docs · Geant4 Transport' },
          boundary: 'Secondary particle contributions outside the 354 × 240 nm emitter guard band require explicit quantification.'
        },
        {
          num: '04',
          summary: 'Event 40808 mapped to 0.1763 fC of charge. The three integrals agreed to a relative error of 1.13×10⁻¹².',
          short: 'Source Mapping',
          title: 'Spatiotemporal Nodal Projection & Atomic PMI',
          phaseTag: 'Error < 10⁻⁹',
          tone: 'teal',
          used: 'month_one_draw.py, month_one_response.py, global bounded-log C++ PMI pmi_r04_nodal.C, and export_nodal_source_features.py.',
          got: 'Converted silicon ionization via W_Si = 3.6 eV/pair into nodal-source.dat over [22.0, 22.003] ns; zero baseline has 0 allocations; Event 40808 serialized 0.1763 fC with 1.13×10⁻¹² 3-way integral error; Event 64757 scaled to ×3 / ×10 / ×30.',
          evidence: ['experiments/dram-se-r06/p0-bootstrap-activation-r1/README.md', 'plans/dram-se-ddr5-lpddr5/R06-ANCHOR-VALIDATION.md'],
          docLink: { href: '/docs/#tcad-pmi', label: 'Tech Docs · Atomic C++ PMI' },
          boundary: 'The top natural 4,419.42-pair candidate passed offline conservation (3.6×10⁻¹⁶ error) and awaits Sentaurus injection.'
        },
        {
          num: '05',
          summary: 'For bit 1, the natural event reduced the read margin by 0.148 mV. The margin remained at 24.838 mV with the template scaled to ×30.',
          short: 'Sentaurus TCAD',
          title: 'Sentaurus Mixed-Mode Transient Device Solve',
          phaseTag: 'Zero vs Hit',
          tone: 'good',
          used: 'Synopsys Sentaurus W-2024.09 (single-thread mixed-mode Backward Euler, Fermi, OldSlotboom, SRH/Auger), compiled pmi_r04_nodal.so, and frozen cell_msh.tdr.',
          got: 'At 31.9 ns, zero-source baselines yield M_zero = +26.214 mV (b1) and +43.866 mV (b0); natural ×1 yields ΔM = −0.148 mV and ΔV_SN1 = −2.304 mV; scaled ×3 / ×10 / ×30 yield ΔM = −0.243 / −0.600 / −1.376 mV with readout_error = 0 throughout.',
          evidence: ['plans/dram-se-ddr5-lpddr5/R06-ANCHOR-VALIDATION.md', 'reports/r06-development-review.md'],
          docLink: { href: '/docs/#tcad-pmi', label: 'Tech Docs · Sentaurus Mixed-Mode' },
          boundary: 'D0/G0 remains right-censored (>30×) without bit flip; independent b1 timestep sensitivity error bound is pending.'
        },
        {
          num: '06',
          summary: 'Of 396 formal slots, 248 passed review including reused cases. Two scaled cases remained on hold.',
          short: 'Per-Case Gate',
          title: 'Two-Stage Scientific Gate & External Acceptance',
          phaseTag: '248/396 Passed',
          tone: 'good',
          used: 'Pre-launch gate r06_gate.py, retained-reader scientific_acceptance.py, review_collections.py, and case_waits.py.',
          got: 'Verified 35.0 ns convergence, bitline polarity, <10⁻⁹ 3-way integral error, and exact 31.9 ns alignment; signed D0/G0 Z, S p08, T, and zero-reuse receipts; reached 248/396 accepted incl. reuse while preserving 2 held T originals intact.',
          evidence: ['plans/dram-se-ddr5-lpddr5/r06-gate/README.md', 'plans/dram-se-ddr5-lpddr5/AUTO-DECISION-LOG.md'],
          docLink: { href: '/#evidence', label: 'Home · 4-Tier Scientific Ledger' },
          boundary: 'Signed receipts explicitly keep training_eligible = false and statistics_eligible = false pending upset samples and weights.'
        },
        {
          num: '07',
          summary: 'On 140 multi-dose development records, paired ridge regression predicted read margin with a mean absolute error of 0.119 mV.',
          short: 'Model Eval',
          title: 'Development Diagnostics & Finite-Emitter Cross Section',
          phaseTag: 'Dev Diagnostics',
          tone: 'warn',
          used: 'dram_predictor package (r_training.py, baselines.py, response_audit.py, splits.py, aggregation.py) strictly under development_only and sealed_labels_read = false.',
          got: 'Ran 42 / 53 / 140-response leak-free CV diagnostics: training-side standardization cut small-MLP SN1 ΔV MAE from 10.128 to 0.314 mV; paired ridge reached 0.119 mV margin MAE on 140 multi-dose runs. Replayed D0/G0 b1 finite-emitter cross section: R 95% upper bound 8.0712×10⁻¹⁰ cm²/bit; S archived 95% CI [0, 5.9982×10⁻¹¹] cm²/bit (missing-label span [0, 6.1528×10⁻¹¹]).',
          evidence: ['reports/r06-development-review.md', 'predictor/README.md', 'predictor/SCHEMA.md'],
          docLink: { href: '/docs/#predictor', label: 'Tech Docs · R→A→F Predictor' },
          boundary: 'Formal R/F training and mechanism-residual ablations require positive bit flips and RC τ calibration; HR/HP remain sealed.'
        },
        {
          num: '08',
          summary: 'The three courses share the r0.6 review and D0/G0 validation records. The first two chapters were drafted and 18 references verified.',
          short: 'Reports',
          title: 'Shared Evidence Reports & Three-Course Deliverables',
          phaseTag: 'Unified Source',
          tone: 'violet',
          used: 'shared/README.md, shared/evidence-index.csv, shared/report-map.md, and the thesis LaTeX workspace.',
          got: 'Delivered the r0.6 development review, D0/G0 anchor validation plan, thesis Chapters 1–2 with 18 verified BibTeX entries, and structured figure/table registries shared across all three courses.',
          evidence: ['shared/README.md', 'shared/evidence-index.csv', 'courses/README.md'],
          docLink: { href: '/docs/#web-telemetry', label: 'Tech Docs · Portal & Telemetry' },
          boundary: 'Thesis Chapters 3–5 await formal statistics and blind holdout results; online site deployment awaits separate sign-off.'
        }
      ]
    },
    skillsSection: {
      eyebrow: 'TRACEABLE AI SKILLS · VERIFIED AGAINST SKILLS/ & DOCS/SKILLS.MD',
      title: 'Traceable AI Skills Ledger',
      lead: 'Cross-checked every skill under tcad-research-training/skills/ against docs/skills.md. Skills with verifiable execution logs or artifacts are separated strictly from template-only and maintenance-only records.',
      filters: [
        { id: 'all', label: 'All Project Skills (8)' },
        { id: 'verified', label: 'Verified Usage & Artifacts (6)' },
        { id: 'template', label: 'Template Instance · Uninstalled (1)' },
        { id: 'maintenance', label: 'Install/Maintenance Only (1)' }
      ],
      fieldLabels: {
        step: 'Workflow Step',
        input: 'Required Inputs',
        output: 'Produced Outputs',
        instance: 'Verifiable Evidence & Instances'
      },
      items: [
        {
          name: 'sentaurus-vm-runner',
          lines: '28 lines',
          category: 'verified',
          badge: 'Verified Usage & Artifacts',
          tone: 'good',
          step: 'Steps 5–6 · Simulation scheduling, archive checks, acceptance signing & refills',
          input: 'skills/sentaurus-vm-runner/SKILL.md, docs/server-workflow.md, AUTO-DECISION-LOG.md, native scheduler & archive states.',
          output: 'Compliant batch refill actions, P0/Z/case acceptance receipts, ledger updates, and structured audit JSONs.',
          instance: 'Invoked across 2026-11-25 through 12-01 local work orders (LHS01/04/05/06 dual-bit P0 & 8 acceptances; 11-29 dependency repair & 10 ×10 refills), recorded in AUTO-DECISION-LOG.md.'
        },
        {
          name: 'dram-course-workspace',
          lines: '16 lines',
          category: 'verified',
          badge: 'Verified Usage & Artifacts',
          tone: 'good',
          step: 'Steps 7–8 · Shared evidence auditing, thesis asset extraction & predictor contract alignment',
          input: 'courses/README.md, shared/research-brief.md, shared/evidence-index.csv, plans/dram-se-ddr5-lpddr5/.',
          output: 'Modeling parameter JSON/TeX matrices, cross-generation v3/v4/r0.6 charts, predictor snapshot verification receipts, and baseline audits.',
          instance: 'Logged in 2026-11-24 to 11-27 orders generating r06-modeling-parameters-20261125.json, r06-modeling-matrix.tex, R06-P0-REPAIR-AND-SUPPLY-PROPOSAL-20261124.md, and export verification receipts.'
        },
        {
          name: 'research-lit',
          lines: '23 lines',
          category: 'verified',
          badge: 'Verified Usage & Artifacts',
          tone: 'good',
          step: 'Steps 2 & 8 · Literature breakdown, design citations & BibTeX DOI verification',
          input: 'shared/literature/, reference PDFs (L01–L09, J01), and Crossref DOI lookups.',
          output: 'Verified BibTeX bibliography, study notes, and transport/device design citations.',
          instance: '2026-11-24 bibliography audit verified 18 references.bib entries and filled L07 DOI; 2026-10-12 dram-see-v4/MANIFEST.md attributes Stage-1 study/design outputs to research-lit.'
        },
        {
          name: 'aris-anything',
          lines: '11 lines',
          category: 'verified',
          badge: 'Verified Usage & Artifacts',
          tone: 'good',
          step: 'Steps 1–2 & 8 · Research workflow routing & multi-stage asset curation',
          input: 'Task brief, milestone goals, and project constraints.',
          output: 'Structured workflow routing into planning or cross-stage evidence curation.',
          instance: '2026-10-12 dram-see-v4/MANIFEST.md records initial planning routed via aris-anything; 2026-11-24 asset audit order explicitly loaded it alongside dram-course-workspace.'
        },
        {
          name: 'qu-ai-wei',
          lines: '26 lines',
          category: 'verified',
          badge: 'Verified Review & Artifacts',
          tone: 'good',
          step: 'Step 8 · Chinese technical prose rewriting & structural reorganization',
          input: 'Source drafts (reports/final-r4) and direct technical Chinese writing rules.',
          output: 'Revised project briefs, course reports, and research paper TeX/PDF deliverables.',
          instance: 'Traced in reports/mentor-brief-r4/visual-v3/review.json (project-brief.pdf) and reports/mentor-rewrite-r5/documents/rewrite-ledger.md (course-report.pdf, research-paper.pdf).'
        },
        {
          name: 'avoid-ai-writing-zh',
          lines: '25 lines',
          category: 'verified',
          badge: 'Verified Review & Artifacts',
          tone: 'good',
          step: 'Step 8 · First-pass Chinese prose audit & post-rewrite verification scan',
          input: 'Initial and revised Chinese drafts of briefs, course reports, and papers.',
          output: 'Issue checklists and second-pass editorial verification tables.',
          instance: 'Documented in reports/mentor-brief-r4/visual-v3/review.json and reports/mentor-rewrite-r5/documents/qa/editorial-review.md.'
        },
        {
          name: 'tcad-experiment-plan',
          lines: '19 lines',
          category: 'template',
          badge: 'Template Instance · Uninstalled',
          tone: 'warn',
          step: 'Step 2 · Research plan, handoff specification & case matrix authoring',
          input: 'PLAN / HANDOFF / matrix templates under skills/tcad-experiment-plan/assets/ and advisor task brief.',
          output: 'Structured research plan, handoff doc, and case matrix schemas.',
          instance: 'docs/skills.md cites plans/dram-se-ddr5-lpddr5/PLAN.md (with HANDOFF.md & matrix.yaml) as its template instance; marked not synced/installed in runtime with zero order invocations.'
        },
        {
          name: 'formula-derivation',
          lines: '22 lines',
          category: 'maintenance',
          badge: 'Install/Maintenance Only',
          tone: 'violet',
          step: 'Reserved · Formal equation & assumption derivation',
          input: 'Target physical assumptions and derivation constraints (not yet triggered in r0.6).',
          output: 'No derivation artifact or runtime order invocation recorded in workspace.',
          instance: 'Recorded only in docs/skills.md and 2026-11-16 compaction (285→22 lines), sync, and SHA-256 verification receipts.'
        }
      ],
      systemFootnoteTitle: 'System & Plugin-Hosted Skills Note (Outside Project skills/)',
      systemFootnote: 'docs/skills.md also references environment/plugin skills pdf, presentations, documents, and skill-creator (pdf and presentations have build traces in report/deck pipelines). The earlier 2026-10-12 upstream name experiment-plan in dram-see-v4 was superseded by project-owned tcad-experiment-plan.'
    },
    automationSection: {
      eyebrow: 'SERVER AUTOMATION & RECOVERY · CLOSED-LOOP ORCHESTRATION',
      title: 'Server Automation, Recovery & Read-Only Sanitization Flow',
      lead: 'Maps handoffs across local work orders, server controller & original Runtime, native runners, VM shared solver pool, archive collection & verification, scientific acceptance, and public status redaction.',
      modes: [
        { id: 'normal', label: 'Primary Handoff' },
        { id: 'recovery', label: 'Disconnect Recovery' },
        { id: 'sanitize', label: 'Status Redaction' }
      ],
      diagramHint: 'Click any diagram node to inspect its code entrypoints, handoff contracts, and guardrails; scroll horizontally on narrow screens.',
      swimlanes: {
        local: 'Local Control · Windows',
        server: 'Server Control Plane · Rocky Linux 9',
        vm: 'VM Shared Solver Pool · CentOS 7.9',
        pub: 'Redacted Public Web'
      },
      edgeLabels: {
        dispatch: 'Work orders & receipt checks',
        intent: 'Persist intent then invoke',
        reserve: 'Reserve slot + detached launch',
        collect: 'Terminal snapshot results.tar',
        release: 'Verify SHA then release slot',
        accept: 'Verified archive handoff',
        recover: 'Reconnect: allow_submit=False · 4-tuple ID',
        project: '15s /live.json + 60s /status.json redacted projection'
      },
      nodes: [
        {
          id: 'local-director',
          step: '01',
          kicker: 'LOCAL DIRECTOR',
          label: 'Local Work Orders',
          sub: 'Keepalive + Pulse · Single Active',
          tone: 'primary',
          code: 'automation/local-director/{watchdog.py,director_ctl.py,campaign_fsm.py}',
          handoff: 'Dual scheduled tasks maintain keepalive and progress pulses; queues one active order at a time with read-only supervisor review and deterministic receipt prechecks.',
          guardrail: 'Never bypasses native runners; strips private strings before pushing control snapshots.'
        },
        {
          id: 'server-runtime',
          step: '02',
          kicker: 'CONTROLLER & RUNTIME',
          label: 'Server Controller & Runtime',
          sub: '5s Batch Probe · r06_gate',
          tone: 'primary',
          code: 'automation/server-codex/{controller.py,scheduler_engine.py,runtime.py,r06_gate.py}',
          handoff: 'Single-instance systemd controller runs 5s bounded batch probes, enforces r06_gate and resource admission, writes immutable intent to runtime.json, and calls the native runner.',
          guardrail: 'Forces allow_submit=False reconciliation on startup/error; halts submission if unknown solver processes appear.'
        },
        {
          id: 'native-runner',
          step: '03',
          kicker: 'NATIVE RUNNER',
          label: 'Original Runners',
          sub: 'tcad.py · operation.py',
          tone: 'teal',
          code: 'scripts/tcad.py · experiments/dram-see-v4/transport-probe/operation.py',
          handoff: 'Acquires native ownership lock, hashes all inputs, creates local manifest.json / operation.json, reserves a VM slot, and spawns a detached setsid process.',
          guardrail: 'Existing task identity downgrades to read-only status checks rather than launching duplicates.'
        },
        {
          id: 'vm-pool',
          step: '04',
          kicker: 'VM SHARED POOL',
          label: 'VM Shared Solver Pool',
          sub: '.solver-slots · 16-Slot Active Pool',
          tone: 'teal',
          code: 'scripts/tcad.py (PARALLEL_CODE · .solver.lock · slot-*.json)',
          handoff: 'Both TCAD and Geant4 share one gate lock and per-slot exclusive leases (RESERVED → ACTIVE → COLLECTED) with pinned CPU affinity and drained profile switching.',
          guardrail: 'Validates process-identity.json and run.sh SHA-256 on activation; blocks slot reuse until verified release.'
        },
        {
          id: 'collector',
          step: '05',
          kicker: 'COLLECT & VERIFY',
          label: 'Collect & Hash Verify',
          sub: 'Single Collector · 2-Step Retention',
          tone: 'good',
          code: 'automation/server-codex/{scheduler_collector.py,result_maintenance.py}',
          handoff: 'After terminal exit and disk admission, VM builds immutable results.tar with per-member SHA-256; server streams and re-verifies every archive member before releasing the slot.',
          guardrail: 'Background retention preserves manifest.json and results_sha256; archive completion yields COLLECTED only.'
        },
        {
          id: 'acceptance',
          step: '06a',
          kicker: 'SCIENTIFIC GATE',
          label: 'Scientific Acceptance',
          sub: 'case-acceptance · z-baseline',
          tone: 'good',
          code: 'plans/dram-se-ddr5-lpddr5/r06-gate/ · research_projection.py',
          handoff: 'Verifies 35.0 ns convergence, exact 31.9 ns readout, <10⁻⁹ 3-way integral error, and mesh hash before issuing external case-acceptance or Z/zero-reuse receipts.',
          guardrail: 'COLLECTED and solved stay strictly distinct from accepted and statistics_eligible.'
        },
        {
          id: 'status-page',
          step: '06b',
          kicker: 'PUBLIC READ-ONLY',
          label: 'Redacted Read-Only Status',
          sub: '15s live · 60s full · Firewall',
          tone: 'violet',
          code: 'xjtu-shop-site/status-checker/{status_checker.py,scheduler_observation.py,research_projection.py}',
          handoff: 'Timers project /live.json (15s) and /status.json (60s), running PUBLIC_REDACTION recursive checks before atomic publication.',
          guardrail: 'Strips internal paths, raw run IDs, PIDs, credentials, and 58 HR/HP holdout details; reports four storage layers separately.'
        }
      ],
      recoveryCard: {
        title: 'Post-Disconnect Job Recovery by Original Identity',
        badge: 'Zero Resubmission · Idempotent',
        steps: [
          {
            num: '1',
            title: 'Reconcile First on Restart',
            desc: 'Every controller startup or exception sets allow_submit=False for the recovery tick, scanning intents, manifests, and VM locks before allowing new launches.'
          },
          {
            num: '2',
            title: 'Pre-Launch Intent Persistence',
            desc: 'Immutable identity and input SHA-256 commit atomically to runtime.json before invoking native runners, paired with manifest.json or operation.json.'
          },
          {
            num: '3',
            title: 'Kernel 4-Tuple Process Verification',
            desc: 'Reconnect probes query the original identity and verify PID, start_ticks, boot_id, and run.sh SHA-256; duplicate launch calls automatically downgrade to status checks.'
          },
          {
            num: '4',
            title: 'Irreversible Terminal Closures',
            desc: 'VM reboots seal an interrupted proof into INTERRUPTED_COLLECTED; proven non-launches hold all pool locks to emit prove-unlaunched receipts as FAILED_UNLAUNCHED.'
          }
        ]
      },
      sanitizeCard: {
        title: 'Sanitization Pipeline into Read-Only Status Page',
        badge: 'Whitelist Projection · Regex Firewall',
        cols: ['Input Source', 'Stripped & Sealed Fields', 'Public Read-Only Output'],
        rows: [
          {
            src: 'Local Director Snapshot',
            strip: 'Credentials, absolute paths, internal domains, SSH aliases, raw run IDs, and unverified claim strings',
            keep: 'Enum states, daily quota counts, campaign block progress, and 4 separate storage gauges'
          },
          {
            src: 'VM & Scheduler Probe',
            strip: 'Raw run IDs, PIDs, raw command lines, unwhitelisted parameters, and sealed pool run details',
            keep: 'Hashed handle RUN-<12-hex>, anonymous ANON-<N> for sealed runs, and CPU/RAM/license liveness'
          },
          {
            src: 'Research Ledger & Acceptance',
            strip: 'All 58 HR/HP holdout per-case cards/params, private acceptance JSONs, and raw hash files',
            keep: '396-slot block totals, open dev progress, isolated P0 diagnostics, and 214 stats-intent cap'
          },
          {
            src: 'Pre-Publish Firewall',
            strip: 'Recursive payload check aborts publication on any private path, raw run ID, PID, or license variable',
            keep: 'Atomic 0644 static /live.json (15s) and /status.json (60s) served without VM proxying'
          }
        ]
      },
      timeline: {
        title: 'Historical Deployment & Upgrade Timeline (Verified Dates)',
        subtitle: 'Sanitized milestones cross-checked against validation reports, handoffs, and the autonomous decision log.',
        items: [
          { date: '2026-09-22', tag: 'Qualification', title: 'Local VM & Sentaurus W-2024.09 Qualified', desc: 'Single-thread PN diode qualification passed exit=0 and archive SHA verification.' },
          { date: '2026-10-10', tag: 'v2 / v3', title: 'DRAM SEE v2/v3 Independent Acceptance', desc: 'Archived r4 independent reviews, paired responses, and preserved failure ledgers.' },
          { date: '2026-10-15 ~ 16', tag: 'v4 PMI', title: 'Local PMI Root-Cause Trace & S2 Contract', desc: 'Isolated initialization-only Compute_r callback and froze offline geometry/runner contracts.' },
          { date: '2026-10-21', tag: 'Local Closeout', title: 'v4 Local VM Waveform Handoff', desc: 'Paused local VM runs cleanly with intact identities ahead of cloud server migration.' },
          { date: '2026-11-15 ~ 16', tag: 'Cloud Cutover', title: 'Cloud Server Migration, 12-vCPU / 9-Slot & server-codex v2', desc: 'Validated 7→9 shared pool slots, passed 100 Linux + 22 Windows tests, enabled controller, and reloaded structured failure collection.' },
          { date: '2026-11-17', tag: 'r0.6 Launch', title: 'VM Disk Expansion, Retention Worker, r0.6 & Status Site Deploy', desc: 'Expanded VM storage +40 GiB, compiled atomic PMI, authorized 396-slot r0.6 with intent reconciliation, and deployed r0.6 status projection (113 tests passed).' },
          { date: '2026-11-18 ~ 19', tag: 'Throughput', title: '14-vCPU Benchmarks & 6×1 + 2×2 Layout', desc: 'Compared 5×2 and 10×1 runs and adopted mixed 6×1 + 2×2 scheduling.' },
          { date: '2026-11-20', tag: '20-vCPU', title: '20-vCPU Server / 17-vCPU VM & 13-Slot Pool', desc: 'Cut over to 12×1 + 1×4 pool layout with boot persistence and closed out P0 first wave.' },
          { date: '2026-11-21', tag: 'Async Pool', title: 'SchedulerEngine Async Shared-Pool Upgrade', desc: 'Deployed single AsyncCollectorPool, 5s bounded probe, and setsid session identity fix (243 controller tests passed).' },
          { date: '2026-11-24', tag: 'Clean-Tree Gate', title: 'Remote Site Deploy Deferred by Dirty-Tree Guard', desc: 'deploy-bundle.sh halted overwrite due to remote uncommitted files; pushed redacted control snapshot only.' },
          { date: '2026-11-25 ~ 26', tag: '16-Slot Ops', title: 'Practical Criterion Amendments & Local Watchdog Tasks', desc: 'Recorded three criterion amendments unlocking 32 LHS pools, launched 16-slot wave, and registered dual Windows tasks.' },
          { date: '2026-11-28 ~ 12-01', tag: 'Steady Supply', title: '48/48 Dev Pools & 248/396 Accepted Incl. Reuse', desc: 'Single controller ran with zero restarts; 123 direct signed, 105 zero-source reuse, 20 Z reuse, and 58 HR/HP sealed.' }
        ]
      }
    },
    matrixSection: {
      eyebrow: '396-CASE BREAKDOWN & PENDING EVIDENCE',
      title: 'r0.6 396-Slot Breakdown & Pending Evidence',
      lead: 'Exact block-by-block accounting from the 2026-12-01 ledger (summing cleanly to 396) paired with the open evidence checklist.',
      tableCols: ['Block', 'Purpose', 'Planned', '2026-12-01 Recorded Status', 'Maturity Scope'],
      blocks: [
        { block: 'Z', role: 'Zero-source baselines (13 profiles × 2 bits)', planned: 26, status: '20 dev baselines passed (incl. practical tolerance); 6 holdout baselines (H0–H2) waiting', scope: '20 Dev Passed / 6 Waiting', tone: 'good' },
        { block: 'T', role: 'Threshold scale sweeps (×3/×10/×30)', planned: 68, status: '66 scientifically accepted; 2 bound runs held & preserved for pre-strike grid/current limits', scope: '66 Accepted / 2 Held', tone: 'good' },
        { block: 'S', role: 'Stratified sampling (primary statistics pool)', planned: 150, status: '57 direct signed + 93 zero-deposition reuse receipts (per-case stats eligibility pending)', scope: '150 Accepted/Reuse / 0 Stats', tone: 'teal' },
        { block: 'R', role: 'Simple random sampling (unbiased check)', planned: 12, status: '12 zero-silicon reuse receipts recorded (sampling-weight replay pending)', scope: '12 Reuse / 0 Stats', tone: 'teal' },
        { block: 'AL', role: 'Active-learning acquisition reserve', planned: 82, status: '82 slots await dev model convergence & freeze before batch acquisition', scope: 'Pending Acquisition', tone: 'primary' },
        { block: 'HR', role: 'Radiation holdout blind test (C2/C3)', planned: 28, status: '28 sealed (sealed_labels_read=false); one-shot unlock only after freeze', scope: 'Sealed Independent Test', tone: 'violet' },
        { block: 'HP', role: 'Profile holdout blind test (H0–H2)', planned: 30, status: '30 sealed (sealed_labels_read=false); 24 stats slots + 6 threshold slots', scope: 'Sealed Independent Test', tone: 'violet' }
      ],
      totalRow: { label: 'Total Check', planned: 396, summary: '123 direct + 105 zero-source reuse + 20 Z reuse + 6 waiting + 2 held + 82 AL + 58 sealed = 396' },
      pendingTitle: 'Open Pending Evidence Checklist',
      pendingItems: [
        'Positive bit-flip labels & RC τ calibration: accepted responses currently show zero flips; formal training and mechanism ablations await flip supervision.',
        'Per-case statistics eligibility & emitter guard band: 214 statistics-intent slots require frozen sampling-frame replay and out-of-emitter secondary quantification.',
        'Independent D0 write-1 timestep & mesh bounds: write-1 currently borrows the 101.56 µV write-0 reference bound pending direct measurement.',
        'Holdout zero baselines (H0–H2): 6 baselines await resolution of H0 write-0 step difference and H1/H2 geometry boundary checks.',
        'Group DDR5 experimental irradiation ledgers: M01–M08 handoff items remain open; external validation module currently exercises synthetic fixtures.',
        'Thesis Chapters 3–5 & online deployment: Chapters 3–5 await formal statistics and blind test results; online publishing awaits separate authorization.'
      ]
    },
    linksSection: {
      eyebrow: 'SHARED PORTAL & WORKSPACE INDEX',
      title: 'Documentation Links & Three-Course Shared Index',
      lead: 'Research Training, Project Design, and Graduation Thesis share one evidence repository. Jump directly to technical chapters or locate workspace indexes below.',
      portalCards: [
        { href: '/docs/#overview', badge: 'DOCS 01', title: 'Full-Stack Overview', desc: 'Inspect all five layers, frozen contracts, and public isolation boundaries.' },
        { href: '/docs/#geant4', badge: 'DOCS 02', title: 'Geant4 Transport', desc: 'Review QGSP_BIC + EM Opt4 physics, nuclear lineage, and zero-deposition retention.' },
        { href: '/docs/#tcad-pmi', badge: 'DOCS 03', title: 'TCAD & Atomic PMI', desc: 'Explore 14 nm Saddle-Fin modeling, atomic bounded C++ PMI, and convergence tuning.' },
        { href: '/docs/#predictor', badge: 'DOCS 04', title: 'R→A→F Predictor', desc: 'Examine physics-constrained stages, Horvitz-Thompson aggregation, and leak-free CV.' },
        { href: '/docs/#agent-autonomy', badge: 'DOCS 05', title: 'Server Autonomy', desc: 'Check event-driven scheduling, process anti-spoofing, and 2-step cold retention.' },
        { href: '/docs/#web-telemetry', badge: 'DOCS 06', title: 'Read-Only Telemetry', desc: 'Verify 15s/60s projection, SQLite tamper guards, and regex redaction firewall.' }
      ],
      workspaceIndexTitle: 'Three-Course Workspace Evidence Entrypoints',
      workspaceIndex: [
        { role: 'Shared Hub', path: 'tcad-research-training/shared/README.md', note: 'Unified directory purposes, data sources, versions, and in-place retention bounds' },
        { role: 'Evidence CSV', path: 'tcad-research-training/shared/evidence-index.csv', note: '41 verified index rows spanning v1–v4, r0.6, predictor, automation, and cold archives' },
        { role: 'Course Map', path: 'tcad-research-training/courses/README.md', note: 'Shared-source, separate-submission rules across all three courses' },
        { role: 'Skills Ledger', path: 'tcad-research-training/docs/skills.md', note: 'Verified line counts and 2026-12-01 usage-vs-maintenance grading for all 8 skills' },
        { role: 'Server Guide', path: 'tcad-research-training/docs/server-workflow.md', note: 'Shared pool evolution, native runner locks, and disconnect recovery rules' },
        { role: 'Live Portal', path: 'https://status.xjtu.shop', href: 'https://status.xjtu.shop', note: 'Read-only four-layer server/VM storage, active slots, and 15s sanitized status' }
      ]
    }
  }
};
