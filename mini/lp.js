/* CHIERO LP v3 共通JS。無くても本文は全部読める作り（JSは見た目と確認用の動きだけ）。 */
(function () {
  document.documentElement.classList.add("js");
  var local = /^(127\.0\.0\.1|localhost)$/.test(location.hostname);
  // 出てくる動き
  var els = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); } }); }, {rootMargin: "0px 0px -8% 0px"});
    els.forEach(function (el) { io.observe(el); });
  } else els.forEach(function (el) { el.classList.add("on"); });
  // 火の粉（黒×琥珀のページだけ。動きを減らす設定の人には出さない）
  var cv = document.getElementById("embers");
  if (cv && !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) {
    var cx = cv.getContext("2d"), P = [], W = 0, H = 0;
    var rs = function () { W = cv.width = innerWidth; H = cv.height = innerHeight; }; rs(); addEventListener("resize", rs);
    for (var n = 0; n < 46; n++) P.push({x: Math.random(), y: Math.random(), r: .6 + Math.random() * 1.8, v: .0006 + Math.random() * .0016, a: .25 + Math.random() * .6, w: Math.random() * 6.28});
    (function tick() { cx.clearRect(0, 0, W, H); P.forEach(function (p) { p.y -= p.v; p.w += .01; if (p.y < -.02) { p.y = 1.02; p.x = Math.random(); } var x = (p.x + Math.sin(p.w) * .01) * W, y = p.y * H; var g = cx.createRadialGradient(x, y, 0, x, y, p.r * 4); g.addColorStop(0, "rgba(255,170,70," + p.a + ")"); g.addColorStop(1, "rgba(255,120,20,0)"); cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, p.r * 4, 0, 6.28); cx.fill(); }); requestAnimationFrame(tick); })();
  }
  // 画面下の固定ボタン: 最初の画面を過ぎてから出す
  var st = document.querySelector(".sticky-cta");
  if (st) { var tog = function () { st.classList.toggle("show", scrollY > innerHeight * 1.1); }; addEventListener("scroll", tog, {passive: true}); tog(); }
  // 確認版のフォーム: 送信しない。data-next があればそのページへ進む
  document.querySelectorAll("form[data-preview]").forEach(function (f) {
    f.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var next = f.getAttribute("data-next");
      if (next) location.href = next; else alert("確認版のため、送信・決済は行いません。");
    });
  });
  // 予約前の選択式の質問: 回答数を数え、そろったらボタンを有効に
  var qs = document.querySelector("[data-quiz]");
  if (qs) {
    var groups = qs.querySelectorAll(".q"), out = qs.querySelector(".progress b"), btn = qs.querySelector("button[type=submit]");
    var upd = function () { var n = 0; groups.forEach(function (g) { if (g.querySelector("input:checked")) n++; }); if (out) out.textContent = n; if (btn) btn.disabled = n < groups.length; };
    qs.addEventListener("change", upd); upd();
  }
  // 動画: 章送りと、販売部分の時間差表示（本番のみ。確認用の端末では最初から全部出す）
  var v = document.querySelector("video[data-chapters]");
  document.querySelectorAll(".chapters button[data-t]").forEach(function (b) {
    b.addEventListener("click", function () { if (v) { v.currentTime = +b.getAttribute("data-t"); v.play(); } });
  });
  var gate = document.querySelector(".gate[data-reveal]");
  if (gate) {
    var sec = +gate.getAttribute("data-reveal"), key = "chiero-gate-" + location.pathname;
    var open = function () { gate.hidden = false; try { localStorage.setItem(key, "1"); } catch (e) {} };
    var forced = /[?&]reveal=1/.test(location.search), gated = /[?&]gate=1/.test(location.search);
    var seen = false; try { seen = localStorage.getItem(key) === "1"; } catch (e) {}
    if (forced || seen || (local && !gated)) open();
    else {
      gate.hidden = true;
      if (v) v.addEventListener("timeupdate", function () { if (v.currentTime >= sec) open(); });
      setTimeout(open, sec * 1000);
    }
    var flag = document.querySelector(".preview-flag");
    if (flag && !(local && !gated)) flag.remove();
  }
})();
