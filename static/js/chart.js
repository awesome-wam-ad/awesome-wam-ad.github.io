(() => {
  const {protocols, classes, classNames, flags} = BENCHMARKS;
  const switcher = document.getElementById('protocols');
  const plot = document.getElementById('plot');
  const ticks = {
    'navsim-v1': [90, 92, 94, 96],
    'navsim-v2': [90, 91, 92, 93, 94],
    navhard: [30, 35, 40, 45, 50],
    bench2drive: [80, 85, 90, 95],
    hugsim: [30, 35, 40, 45, 50, 55],
    nuscenes: [0.8, 1.0, 1.2, 1.4]
  };

  switcher.setAttribute('role', 'tablist');
  plot.setAttribute('role', 'tabpanel');
  switcher.innerHTML = protocols.map(p => {
    const label = p.name.replace(/ (navtest|navhard|open-loop)$/, ' <span>$1</span>');
    return `<button type="button" role="tab" aria-controls="plot" id="tab-${p.id}">${label}</button>`;
  }).join('');
  const tabs = [...switcher.children];
  const direction = p => p.lowerBetter ? 'Lower is better' : 'Higher is better';

  function show(index) {
    const p = protocols[index];
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', i === index);
      tab.tabIndex = i === index ? 0 : -1;
    });
    plot.setAttribute('aria-labelledby', tabs[index].id);
    const [start, end] = p.domain;
    const position = value => `left:${100 * (value - start) / (end - start)}%`;
    const grid = ticks[p.id].map(t =>
      `<span style="${position(t)}">${p.id === 'nuscenes' ? t.toFixed(1) : t}</span>`
    ).join('');
    const rows = p.results.map(r => {
      const access = r.publicMarker ? 'Public code or weights marked in Figure 7' : '';
      const note = [r.note || flags[r.flag], access, 'Open reference ' + r.ref].filter(Boolean).join(' · ');
      const description = [r.model, r.display, classes[r.class], flags[r.flag], r.note, access, 'Open reference ' + r.ref].filter(Boolean).join('. ');
      return `<button type="button" class="bm-row" data-ref="${r.ref}" aria-label="${description}" title="${note}">
        <span class="bm-model">${r.model}<sup>${r.flag}</sup> <span>[${r.ref}]</span></span>
        <span class="bm-track"><i class="bm-point bm-${r.class}${r.publicMarker ? ' bm-open' : ''}" style="${position(r.score)}"></i></span>
        <strong>${r.display}</strong>
      </button>`;
    }).join('');
    const legend = Object.entries(classes).map(([key, name]) => {
      const count = p.results.filter(r => r.class === key).length;
      return `<li><i class="bm-point bm-${key}"></i>${name}<strong>${count}</strong></li>`;
    }).join('');
    const notes = Object.entries(flags).filter(([flag]) => p.results.some(r => r.flag === flag))
      .map(([flag, text]) => `<span><b>${flag}</b> ${text}</span>`).join('');
    plot.innerHTML = `
      <div class="bm-figure">
        <div class="bm-heading">
          <h3>${p.metric}</h3>
          <span>${p.lowerBetter ? '↓' : '↑'} ${direction(p)}</span>
        </div>
        <div class="bm-graph">
          <div class="bm-grid" aria-hidden="true">${grid}
            ${p.human == null ? '' : `<i style="${position(p.human)}"></i>`}
          </div>
          ${rows}
        </div>
        ${p.human == null ? '' : `<div class="bm-human">Human reference · ${p.human}</div>`}
        <p class="bm-notes"><span><i class="bm-point bm-A bm-open" aria-hidden="true"></i> Hollow markers indicate public code or weights in Figure 7 (${p.results.filter(r=>r.publicMarker).length} of 10).</span>${notes}</p>
      </div>
      <aside class="bm-insights">
        <div>
          <h3>${p.name} <button type="button" class="ref" data-ref="${p.ref}" aria-label="Open reference ${p.ref}">[${p.ref}]</button></h3>
          <p>${p.scope}</p>
        </div>
        <div class="bm-counts">
          <div class="micro">Entries by class</div>
          <ul>${legend}</ul>
        </div>
        <div class="bm-result">
          <div class="micro">Key finding</div>
          <p>${p.takeaway}</p>
        </div>
      </aside>`;
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => show(i));
    tab.addEventListener('keydown', event => {
      const next = {ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: tabs.length - 1}[event.key];
      if (next == null) return;
      event.preventDefault();
      const destination = (next + tabs.length) % tabs.length;
      show(destination);
      tabs[destination].focus();
    });
  });
  document.getElementById('scores-csv').addEventListener('click', () => {
    const header = ['Protocol', 'Protocol ref', 'Metric', 'Direction', 'Model', 'Method ref', 'Class', 'Score', 'Setting', 'Notes', 'Human reference', 'Survey date', 'Public code or weights in Figure 7'];
    const rows = protocols.flatMap(p => p.results.map(r => [
      p.name, p.ref, p.metric, direction(p), r.model, r.ref, classNames[r.class], r.display,
      flags[r.flag] || '', r.note, p.human ?? '', BENCHMARKS.asOf, r.publicMarker ? 'Marked' : 'Unmarked'
    ]));
    downloadCSV('benchmark-results.csv', [header, ...rows]);
  });
  show(0);
})();
