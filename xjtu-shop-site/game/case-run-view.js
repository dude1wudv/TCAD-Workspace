const copy = {
  zh: { title: '上次结案记录', read: '读出', conclusion: '提交的结论' },
  en: { title: 'Last filed investigation', read: 'Read', conclusion: 'Submitted conclusion' },
};

export function caseRunHtml(run, lang) {
  if (run === null) return '';

  const c = copy[lang];
  return `<section class="case-run-receipt" aria-labelledby="case-run-title">
    <h2 id="case-run-title">${c.title}</h2>
    <ol class="case-run-tests">
      ${run.records.map(({ label, reading }) => `<li>
        <div class="case-run-test">
          <span>${label[lang]}</span>
          <span class="case-run-reading">${c.read} <strong>${reading}</strong></span>
        </div>
      </li>`).join('')}
    </ol>
    <p class="case-run-conclusion"><strong>${c.conclusion}</strong> <span>${run.answer.label[lang]}</span></p>
  </section>`;
}
