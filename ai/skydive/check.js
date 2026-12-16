(() => {
  const [review, estimate] = document.querySelectorAll('.demo input');
  const status = document.getElementById('feedback');
  function check() {
    status.textContent = estimate.checked
      ? '「見積書を作成」にチェックが入っています。ここは外してください。'
      : review.checked ? '「資料を確認」だけにチェックが入りました。練習はここまでです。' : '';
  }
  [review, estimate].forEach(el => el.addEventListener('change', check));
  window.addEventListener('pageshow', check);
  check();
})();
