'use strict';
/* Numbers copied from the paper's training section (tables "main" and "coderforge").
   [score, standard deviation over two trials]; sig: paired sign test p < 0.05 against the base model. */
(() => {
  const Q = 'Qwen3.8-27B', G = 'Gemma4-31B-it';
  const RES = {
    swe: {
      cc: { [Q]: { base: [73.8, .6], ours: [85.2, 0], cf: [60.7], d: 11.5, sig: true }, [G]: { base: [63.7, 1.4], ours: [64.8, 1.2], cf: [58.6], d: 1.0 } },
      cca: { [Q]: { base: [65.2, 1.7], ours: [79.1, 1.7], cf: [60.7], d: 13.9, sig: true }, [G]: { base: [62.5, 2.0], ours: [65.6, 1.2], cf: [61.1], d: 3.1 } },
    },
    pb: { [Q]: { base: [8.5], ours: [41.3], d: 32.8, sig: true }, [G]: { base: [33.8], ours: [32.2], d: -1.6 } },
    edit: { [Q]: { base: [37.0, 1.3], ours: [55.6, 3.9], d: 18.5, sig: true }, [G]: { base: [53.7, 5.2], ours: [47.7, 2.0], d: -6.0, sig: true } },
    tb: {
      cc: { [Q]: { base: [49.3, 1.0], ours: [47.1, 0], d: -2.1 }, [G]: { base: [38.6, 2.0], ours: [51.4, 2.0], d: 12.9, sig: true } },
      cca: { [Q]: { base: [53.6, 3.0], ours: [55.7, 4.0], d: 2.1 }, [G]: { base: [42.9, 4.0], ours: [49.3, 5.1], d: 6.4, sig: true } },
    },
  };
  const BENCH = [['swe', 'SWE-bench Verified', '244-task subset, % resolved'], ['pb', 'ProgramBench', '50 tasks, % of hidden tests passed'],
    ['edit', 'EDIT-Bench', '108 problems, % passed, single generation without a harness'], ['tb', 'Terminal-Bench 2.1', '70 tasks, % solved']];
  const DATA = { ours: '+ our sessions', base: 'Base (untrained)', cf: '+ CoderForge' };
  const state = { bench: 'swe', harness: 'cc', sort: 'score', dir: -1 };
  const $ = s => document.querySelector(s);
  const make = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const sign = v => (v > 0 ? '+' : '\u2212') + Math.abs(v).toFixed(1);
  const button = (label, on) => { const b = make('button', null, label); b.type = 'button'; b.onclick = on; return b; };

  const tabs = BENCH.map(([key, name]) => { const b = button(name, () => { state.bench = key; draw(); }); b.dataset.v = key; $('#lbtabs').append(b); return b; });
  const harness = [['cc', 'Claude Code'], ['cca', 'CCA']].map(([key, name]) => { const b = button(name, () => { state.harness = key; draw(); }); b.dataset.v = key; $('#lbharness').append(b); return b; });
  const sorts = [...document.querySelectorAll('#lb th[data-sort]')];
  sorts.forEach(th => th.querySelector('button').onclick = () => {
    const k = th.dataset.sort;
    state.dir = state.sort === k ? -state.dir : k === 'score' ? -1 : 1;
    state.sort = k; draw();
  });

  function draw() {
    const set = RES[state.bench], split = !!set.cc, data = split ? set[state.harness] : set;
    tabs.forEach(b => b.setAttribute('aria-pressed', b.dataset.v === state.bench));
    harness.forEach(b => {
      b.disabled = !split;
      b.setAttribute('aria-pressed', split ? b.dataset.v === state.harness : state.bench === 'pb' && b.dataset.v === 'cc');
    });
    sorts.forEach(th => th.setAttribute('aria-sort', th.dataset.sort === state.sort ? (state.dir > 0 ? 'ascending' : 'descending') : 'none'));
    const rows = [];
    Object.entries(data).forEach(([model, r]) => ['ours', 'base', 'cf'].forEach(k => { if (r[k]) rows.push({ model, k, score: r[k][0], sd: r[k][1], r }); }));
    const ranked = [...rows].sort((a, b) => b.score - a.score);
    rows.sort((a, b) => state.dir * (state.sort === 'score' ? a.score - b.score : a[state.sort].localeCompare(b[state.sort])) || b.score - a.score);
    $('#lbbody').replaceChildren(...rows.map(x => {
      const tr = make('tr', x.k), model = make('td', 'm'), bar = make('td', 'barcell'), track = make('i'), fill = make('s'), score = make('td', 'sc'), delta = make('td', 'd');
      model.append(modelName(x.model));
      fill.style.width = x.score + '%'; track.append(fill); bar.append(track);
      score.append(x.score.toFixed(1));
      if (x.k === 'ours') {
        delta.textContent = sign(x.r.d);
        delta.classList.add(!x.r.sig ? 'ns' : x.r.d > 0 ? 'up' : 'down');
      }
      tr.title = x.sd != null ? `${x.score.toFixed(1)} \u00b1 ${x.sd.toFixed(1)} over two trials` : `${x.score.toFixed(1)}, one trial`;
      const data = make('td', 'td', x.k === 'cf' ? '+ ' : DATA[x.k]);
      if (x.k === 'cf') { const l = make('a', null, 'CoderForge'); l.href = 'https://www.together.ai/blog/coderforge-preview'; l.target = '_blank'; l.rel = 'noopener'; data.append(l); }
      tr.append(make('td', 'rank', ranked.indexOf(x) + 1), model, data, bar, score, delta);
      return tr;
    }));
    $('#lbnote').textContent = BENCH.find(b => b[0] === state.bench)[2] + (state.bench === 'pb' ? '. Run with Claude Code.' : '.');
  }
  draw();
})();
