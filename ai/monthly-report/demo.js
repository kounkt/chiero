(() => {
  const el = id => document.getElementById(id);
  const rows = [...document.querySelectorAll('.demo-data tbody tr')];
  const values = rows.map(row => Number(row.lastElementChild.textContent.replace(',','').replace('−','-')));
  const money = n => n.toLocaleString('ja-JP');
  const controls = ['ship', 'unique', 'returns'].map(el);
  function recalc() {
    const [ship, unique, returns] = controls.map(input => input.checked);
    const keep = [true, true, !unique, !ship, ship, returns];
    const selected = values.filter((_, i) => keep[i]);
    const formula = selected.map((n, i) => (i === 0 ? '' : (n > 0 ? ' ＋ ' : ' − ')) + money(Math.abs(n)));
    el('total').textContent = money(selected.reduce((sum, n) => sum + n, 0)) + '円';
    el('formula').textContent = formula.join('') + '（円）';
    el('why').textContent = (ship ? '出荷日でDを含め、Cを除外。' : '注文日でCを含め、Dを除外。') +
      (unique ? 'Bは1回。' : 'Bを二重に計上。') + (returns ? '返品分を差し引きました。' : '返品分を引いていません。');
    rows.forEach((row, i) => {row.dataset.state = keep[i] ? 'in' : 'out';});
  }
  controls.forEach(input => input.addEventListener('change', recalc));
  el('reset').addEventListener('click', () => {controls.forEach(input => {input.checked = true;}); recalc();});
  window.addEventListener('pageshow', recalc);
  recalc();
  el('trialBox').hidden = false;
  el('copy').hidden = false;
  el('copy').addEventListener('click', async () => {
    const note = el('notice');
    try {
      await navigator.clipboard.writeText(el('letter').textContent);
      note.textContent = 'コピーしました。メールの下書きに貼り付けてください。';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(el('letter'));
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      note.textContent = '依頼文を選択しました。端末のコピー操作を使ってください。';
    }
  });
})();
