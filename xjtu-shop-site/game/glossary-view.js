const labels = {
  zh: { title: '实验术语', close: '关闭' },
  en: { title: 'Lab glossary', close: 'Close' },
};

const terms = [
  {
    id: 'write-bit',
    zh: [
      '写入位',
      '实验开始时写进存储格的值。在「写入」一栏可以找到这个起始值。',
    ],
    en: [
      'Written bit',
      'The value written into the memory cell at the start of a test. Look for it next to “Written.”',
    ],
  },
  {
    id: 'read-bit',
    zh: [
      '读出位',
      '到指定时刻，从存储格读出的值。把「读出」和「写入」并排看，就能看出两者是否相同。',
    ],
    en: [
      'Read bit',
      'The value returned by the memory cell at the chosen read time. Compare “Read” with “Written” to see whether they match.',
    ],
  },
  {
    id: 'read-time',
    zh: [
      '读取时刻',
      '取读数的时间点。看示意波形时，先找读取标记，确认这一条读数取在哪一刻。',
    ],
    en: [
      'Read time',
      'The moment you take a reading. On a waveform, find the read marker to see which moment the value came from.',
    ],
  },
  {
    id: 'hit-condition',
    zh: [
      '命中条件',
      '一次实验里有没有命中、打在哪里、打得有多强。对照两次实验时，落点和强度要分别核对。',
    ],
    en: [
      'Hit condition',
      'Whether a particle hits, where it lands, and how strong the hit is. Check location and strength separately when comparing tests.',
    ],
  },
  {
    id: 'control',
    zh: [
      '对照',
      '把两次实验放在一起比较。想看某项设置有没有影响，就只改那一项，再看读数是否跟着变。',
    ],
    en: [
      'Controlled comparison',
      'Compare two tests. To check what one setting does, hold the others fixed and see whether the reading changes with it.',
    ],
  },
  {
    id: 'insufficient-evidence',
    zh: [
      '证据不足',
      '手上的读数仍然符合几种解释。下一次可以选一个让这些解释预测不同读数的条件。',
    ],
    en: [
      'Inconclusive evidence',
      'More than one explanation still fits your readings. A next test could use a condition where those explanations predict different values.',
    ],
  },
];

export function glossaryLabel(lang) {
  return labels[lang === 'en' ? 'en' : 'zh'].title;
}

export function glossaryHtml(lang, selected = 'read-bit') {
  const locale = lang === 'en' ? 'en' : 'zh';
  const active = terms.some(({ id }) => id === selected) ? selected : 'read-bit';
  return `<div class="glossary-content">
    <div class="glossary-heading">
      <h2 id="glossary-title">${glossaryLabel(locale)}</h2>
      <form method="dialog">
        <button class="text-button" type="submit" autofocus>${labels[locale].close}</button>
      </form>
    </div>
    <div class="glossary-terms">
      ${terms.map((term) => {
        const [label, definition] = term[locale];
        return `<details name="flip-glossary" id="glossary-${term.id}"${term.id === active ? ' open' : ''}>
        <summary>${label}</summary>
        <p class="glossary-term-body">${definition}</p>
      </details>`;
      }).join('\n      ')}
    </div>
  </div>`;
}
