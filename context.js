'use strict';
/* Coding-agent input tokens: per model call, and the largest call of each session.
   Produced by analysis/page_stats/context_distribution.py in the main codebase. */
(function () {
  const DATA = {"call":{"hist":[33577,44287,128359,127515,74457,31478,3823],"n":443496,"p50":68,"p90":122,"max":606},"peak":{"hist":[92,110,341,482,716,817,85],"n":2643,"p50":107,"p90":154,"max":606}};
  const BINS = ['<16K', '16\u201332K', '32\u201364K', '64\u201396K', '96\u2013128K', '128\u2013200K', '200K+'];
  const box = document.getElementById('ctxbars'), note = document.getElementById('ctxnote');
  function draw(k) {
    const d = DATA[k], total = d.hist.reduce((a, b) => a + b, 0), top = Math.max(...d.hist);
    box.replaceChildren(...d.hist.map((v, i) => {
      const col = document.createElement('li'), pct = document.createElement('b'), bar = document.createElement('i'), label = document.createElement('span');
      const share = 100 * v / total;
      pct.textContent = share < 10 ? share.toFixed(1) + '%' : Math.round(share) + '%';
      bar.style.height = (130 * v / top).toFixed(1) + 'px';
      label.textContent = BINS[i];
      col.title = `${v.toLocaleString('en-US')} ${k === 'call' ? 'agent calls' : 'sessions'}`;
      col.append(pct, bar, label);
      return col;
    }));
    note.textContent = `Median ${d.p50}K \u00b7 90th percentile ${d.p90}K \u00b7 largest ${d.max}K input tokens`;
  }
  document.querySelectorAll('#ctxaxis button').forEach(b => {
    b.onclick = () => {
      document.querySelectorAll('#ctxaxis button').forEach(o => o.setAttribute('aria-pressed', o === b));
      draw(b.dataset.k);
    };
  });
  draw('peak');
})();
