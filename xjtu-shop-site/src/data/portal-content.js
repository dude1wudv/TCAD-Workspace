import { homeContent } from './home-content.js';

export const portalContent = {
  en: {
    meta: {
      title: 'XJTU DRAM SEE Research Portal · www.xjtu.shop',
      description:
        'Public portal for AI-assisted DRAM single-event-effects research: explore simulation results, technical documentation, and live compute telemetry across xjtu.shop.'
    },
    hero: {
      eyebrow: 'XJTU · DRAM SEE PORTAL',
      headline: 'Single-event effects in DRAM',
      formalTitle: homeContent.en.hero.formalTitle,
      lead:
        'Follow a particle through silicon, compare readout signals and check the progress of ongoing simulations.'
    },
    portalsAriaLabel: 'Primary sub-site portals',
    portals: {
      research: {
        domain: 'tcad.xjtu.shop',
        tag: 'Research & Docs',
        icon: 'simulation',
        title: 'Experiments and methods',
        description:
          'Explore multi-generation v1–r0.6 simulation results, an interactive 1T1C DRAM SEE physics demonstrator, the 4-tier provenance ledger, and 6-chapter deep technical documentation.',
        ctaLabel: 'Explore results',
        ctaHref: 'https://tcad.xjtu.shop/',
        quickLinksTitle: 'Quick Entry',
        quickLinks: [
          { label: 'Results', href: 'https://tcad.xjtu.shop/#results', icon: 'radiation' },
          { label: 'Agent Architecture', href: 'https://tcad.xjtu.shop/#architecture', icon: 'agent' },
          { label: 'Tech Docs', href: 'https://tcad.xjtu.shop/docs/', icon: 'docs' },
          { label: 'Research desk', href: 'https://tcad.xjtu.shop/desk/', icon: 'agent' }
        ]
      },
      status: {
        domain: 'status.xjtu.shop',
        tag: 'Live Telemetry',
        icon: 'telemetry',
        title: 'Simulation status',
        description:
          'Inspect read-only compute telemetry, the isolated VM scheduling matrix, active simulation tasks, and month-one r0.6 formal matrix progress.',
        ctaLabel: 'View active runs',
        ctaHref: 'https://status.xjtu.shop/',
        quickLinksTitle: 'Quick Entry',
        quickLinks: [
          { label: 'VM Matrix', href: 'https://status.xjtu.shop/#schedule', icon: 'server' },
          { label: 'Active Tasks', href: 'https://status.xjtu.shop/#tasks', icon: 'simulation' },
          { label: 'Research Plan', href: 'https://status.xjtu.shop/#research', icon: 'ledger' }
        ]
      }
    },
    statusBadge: {
      loading: 'Checking telemetry…',
      stale: 'Awaiting update',
      unavailable: 'Telemetry unavailable',
      operational: 'Online',
      degraded: 'Degraded',
      maintenance: 'Maintenance',
      offline: 'Offline',
      activeTasks: 'active'
    },
    highlights: {
      eyebrow: 'VERIFIED RESEARCH HIGHLIGHTS',
      title: 'Key Audited Benchmarks',
      items: [
        {
          target: 60000,
          suffix: '+',
          label: 'Primary Geant4 Protons',
          note: 'r0.4 unbiased nuclear transport with zero-deposition retention'
        },
        {
          target: 396,
          suffix: '',
          label: 'r0.6 Formal Matrix Slots',
          note: 'Includes 58 sealed holdout cases; P0 baseline tracked separately'
        },
        {
          target: 128,
          suffix: '',
          label: 'v3 TCAD Cases',
          note: 'Completed mixed-mode 1T1C & BCAT charge-funnel benchmarks'
        },
        {
          target: 172,
          suffix: '',
          label: 'Offline Predictor Tests Passing',
          note: 'R→A→F physics-guided surrogate verified before r0.6 training'
        }
      ]
    },
    scope: {
      eyebrow: 'MILESTONES & PUBLIC BOUNDARY',
      milestoneLabel: homeContent.en.signals.milestoneLabel,
      milestoneText: homeContent.en.signals.milestoneText,
      pipelineLabel: '4-Layer Pipeline',
      pipelineText: 'Geant4 10.7.3 → Sentaurus TCAD + Atomic PMI → R→A→F Surrogate → server-codex-v2',
      boundaryNote:
        'Public portals are strictly read-only: internal run IDs, private filesystem paths, and sealed holdout details are never exposed.'
    }
  },
  zh: {
    meta: {
      title: 'DRAM 单粒子效应研究总门户 · www.xjtu.shop',
      description:
        'AI 辅助下的 DRAM 存储器单粒子效应评估研究总门户：集中导航至仿真成果与技术文档（tcad.xjtu.shop）及实时算力遥测看板（status.xjtu.shop）。'
    },
    hero: {
      eyebrow: 'XJTU · DRAM SEE PORTAL',
      headline: 'DRAM 单粒子效应研究',
      formalTitle: homeContent.zh.hero.formalTitle,
      lead:
        '从粒子穿过硅的那一刻开始，观察存储单元的电压如何变化。查看实验波形、仿真方法和正在运行的任务。'
    },
    portalsAriaLabel: '核心子站入口',
    portals: {
      research: {
        domain: 'tcad.xjtu.shop',
        tag: '研究成果与技术文档',
        icon: 'simulation',
        title: '实验与方法',
        description:
          '切换粒子源条件，比较读出裕量。按案例查看归档波形和仿真步骤。',
        ctaLabel: '查看研究结果',
        ctaHref: 'https://tcad.xjtu.shop/',
        quickLinksTitle: '快捷直达',
        quickLinks: [
          { label: '仿真成果', href: 'https://tcad.xjtu.shop/#results', icon: 'radiation' },
          { label: 'Agent 架构', href: 'https://tcad.xjtu.shop/#architecture', icon: 'agent' },
          { label: '技术文档', href: 'https://tcad.xjtu.shop/docs/', icon: 'docs' },
          { label: '研究台', href: 'https://tcad.xjtu.shop/desk/', icon: 'agent' }
        ]
      },
      status: {
        domain: 'status.xjtu.shop',
        tag: '实时遥测看板',
        icon: 'telemetry',
        title: '仿真运行状态',
        description:
          '查看当前批次的运行和收集进度，定位失败任务，核对算力与存储余量。',
        ctaLabel: '查看运行任务',
        ctaHref: 'https://status.xjtu.shop/',
        quickLinksTitle: '快捷直达',
        quickLinks: [
          { label: '调度矩阵', href: 'https://status.xjtu.shop/#schedule', icon: 'server' },
          { label: '运行任务', href: 'https://status.xjtu.shop/#tasks', icon: 'simulation' },
          { label: '研究计划', href: 'https://status.xjtu.shop/#research', icon: 'ledger' }
        ]
      }
    },
    statusBadge: {
      loading: '正在读取遥测…',
      stale: '等待更新',
      unavailable: '遥测暂不可用',
      operational: '在线',
      degraded: '降级',
      maintenance: '维护中',
      offline: '离线',
      activeTasks: '运行中'
    },
    highlights: {
      eyebrow: 'VERIFIED RESEARCH HIGHLIGHTS',
      title: '历次实验规模',
      items: [
        {
          target: 60000,
          suffix: '+',
          label: 'Geant4 初级质子事件',
          note: 'r0.4 完整保留零沉积事件以保证翻转截面分母无偏'
        },
        {
          target: 396,
          suffix: '',
          label: 'r0.6 正式矩阵槽位',
          note: '含 58 个留出封存算例；P0 无粒子基线单独统计'
        },
        {
          target: 128,
          suffix: '',
          label: 'v3 TCAD 算例规模',
          note: '完成 1T1C 与 BCAT 电荷漏斗效应混合模式瞬态基准'
        },
        {
          target: 172,
          suffix: '',
          label: '预测器离线测试通过',
          note: 'R→A→F 物理约束代理网络已完成离线契约验证'
        }
      ]
    },
    scope: {
      eyebrow: 'MILESTONES & PUBLIC BOUNDARY',
      milestoneLabel: homeContent.zh.signals.milestoneLabel,
      milestoneText: homeContent.zh.signals.milestoneText,
      pipelineLabel: '四层研究链路',
      pipelineText: 'Geant4 10.7.3 → Sentaurus TCAD + 原子 PMI → R→A→F 网络 → server-codex-v2',
      boundaryNote:
        '归档数量记录已收集的计算结果。科学验收进度由各项实验的验收记录单独统计。'
    }
  }
};
