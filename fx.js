/* 小さな動き(マイクロインタラクション): リップル・いいね粒・紙飛行機・スワイプ確定・引っ張って更新・シェイク */
const FX = { reduce: matchMedia('(prefers-reduced-motion: reduce)').matches };
function fxShake(el) { if (!el || FX.reduce) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); el.addEventListener('animationend', () => el.classList.remove('shake'), { once: true }); }
function fxBurst(el) { /* いいね: 星の周りに粒がはじける */
  if (FX.reduce || !el) return;
  const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, cols = ['#ffc107', '#ff7043', '#ff5252', '#ffd54f'];
  for (let i = 0; i < 9; i++) {
    const p = document.createElement('i'), a = (Math.PI * 2 * i) / 9, d = 26 + Math.random() * 12;
    p.className = 'bst'; p.style.cssText = 'left:' + cx + 'px;top:' + cy + 'px;background:' + cols[i % 4] + ';--dx:' + (Math.cos(a) * d).toFixed(1) + 'px;--dy:' + (Math.sin(a) * d).toFixed(1) + 'px';
    document.body.appendChild(p); setTimeout(() => p.remove(), 700);
  }
}
function fxPlane() { /* 送信(バックアップ保存): 紙飛行機が飛んでいく */
  if (FX.reduce) return;
  const p = document.createElement('div'); p.className = 'plane'; p.innerHTML = ico('send');
  document.body.appendChild(p); setTimeout(() => p.remove(), 1100);
}
function swpHtml(act, label) { return '<div class="swp" data-swp="' + act + '"><i class="swk">' + ico('right') + '</i><span>' + label + '</span></div>'; }
(function () {
  /* リップル: タップした位置から波紋 */
  document.addEventListener('pointerdown', ev => {
    if (FX.reduce) return;
    const el = ev.target.closest('.btn,.bk,.qb,.row2,.fc,.tdy,.tabs button,.hn,.ib');
    if (!el) return;
    const r = el.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2, sp = document.createElement('span');
    sp.className = 'rpl'; sp.style.cssText = 'width:' + s + 'px;height:' + s + 'px;left:' + (ev.clientX - r.left - s / 2) + 'px;top:' + (ev.clientY - r.top - s / 2) + 'px';
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative'; el.classList.add('rp'); el.appendChild(sp); setTimeout(() => sp.remove(), 600);
  }, { passive: true });
  /* スワイプ確定: 取り消せない操作は右へなぞって確定 */
  let sw = null;
  document.addEventListener('pointerdown', ev => {
    const k = ev.target.closest('.swk'); if (!k) return;
    const box = k.parentNode; sw = { k, box, x0: ev.clientX, max: box.clientWidth - k.offsetWidth - 8 }; k.setPointerCapture && k.setPointerCapture(ev.pointerId); box.classList.add('dn');
  });
  document.addEventListener('pointermove', ev => { if (!sw) return; const dx = Math.max(0, Math.min(sw.max, ev.clientX - sw.x0)); sw.k.style.transform = 'translateX(' + dx + 'px)'; sw.box.style.setProperty('--p', (dx / sw.max).toFixed(2)); sw.dx = dx; });
  const endSw = () => { if (!sw) return; const ok = sw.dx >= sw.max * 0.85, n = sw.box.dataset.swp, b = sw.box; sw = null; b.classList.remove('dn'); if (ok) { b.classList.add('ok'); setTimeout(() => { if (A[n]) A[n](); }, 160); } else { const k = b.querySelector('.swk'); k.style.transform = ''; b.style.setProperty('--p', 0); } };
  document.addEventListener('pointerup', endSw); document.addEventListener('pointercancel', endSw);
  /* 引っ張って更新: 画面の一番上で下へ引っ張る */
  let pr = null; const ind = document.createElement('div'); ind.className = 'ptr'; ind.innerHTML = ico('timer'); document.body.appendChild(ind);
  document.addEventListener('touchstart', ev => { const sc = ev.target.closest('.scroll'); if (!sc || sc.scrollTop > 0 || ev.target.closest('input,select,.dh,.swp,[data-xdrag],[data-hdrag]') || (typeof topSh === 'function' && topSh())) { pr = null; return; } pr = { y: ev.touches[0].clientY, x: ev.touches[0].clientX, d: 0 }; }, { passive: true });
  document.addEventListener('touchmove', ev => { if (pr && document.querySelector('.hgh')) { pr = null; ind.style.opacity = 0; return; } if (!pr) return; const dy = ev.touches[0].clientY - pr.y, dx = Math.abs(ev.touches[0].clientX - pr.x); if (dy < 0 || dx > dy) { pr.d = 0; ind.style.opacity = 0; return; } pr.d = Math.min(90, dy * 0.5); ind.style.opacity = Math.min(1, pr.d / 40); ind.style.transform = 'translate(-50%,' + (pr.d - 30) + 'px) rotate(' + (pr.d * 4) + 'deg)'; }, { passive: true });
  document.addEventListener('touchend', () => { if (!pr) return; const go = pr.d >= 45; pr = null; ind.style.opacity = 0; ind.style.transform = 'translate(-50%,-30px)'; if (go) { if (typeof render === 'function') render(); toast('更新しました'); } }, { passive: true });
  /* 長押し(0.55秒)で複製: data-lp に操作名 */
  let lp = null;
  document.addEventListener('pointerdown', ev => { const el = ev.target.closest('[data-lp]'); if (!el) return; lp = { el, x: ev.clientX, y: ev.clientY, t: setTimeout(() => { const n = el.dataset.lp; lp = null; try { navigator.vibrate && navigator.vibrate(20); } catch (e) {} const sup = e => { e.stopPropagation(); e.preventDefault(); }; document.addEventListener('click', sup, { capture: true, once: true }); setTimeout(() => document.removeEventListener('click', sup, true), 400); if (A[n]) A[n](el); }, 550) }; });
  document.addEventListener('pointermove', ev => { if (lp && Math.hypot(ev.clientX - lp.x, ev.clientY - lp.y) > 10) { clearTimeout(lp.t); lp = null; } });
  ['pointerup', 'pointercancel'].forEach(n => document.addEventListener(n, () => { if (lp) { clearTimeout(lp.t); lp = null; } }));
  document.addEventListener('contextmenu', ev => { if (ev.target.closest('[data-lp]')) ev.preventDefault(); });
})();
/* 汎用ドラッグ並べ替え(ハンドルをつまんで上下に動かす) */
function fxDrag(handleSel, itemSel, onDone) {
  let d = null;
  document.addEventListener('pointerdown', ev => { const h = ev.target.closest(handleSel); if (!h) return; const it = h.closest(itemSel); if (!it) return; d = { it, list: it.parentNode }; it.classList.add('dragx'); try { h.setPointerCapture(ev.pointerId); } catch (e) {} ev.preventDefault(); });
  document.addEventListener('pointermove', ev => {
    if (!d) return;
    const y = ev.clientY, items = Array.prototype.filter.call(d.list.children, x => x !== d.it && x.matches(itemSel));
    const nxt = items.find(x => { const r = x.getBoundingClientRect(); return y < r.top + r.height / 2; });
    if (nxt) { if (d.it.nextElementSibling !== nxt) d.list.insertBefore(d.it, nxt); } else if (items.length) { const last = items[items.length - 1]; if (last.nextElementSibling !== d.it) last.after(d.it); }
  });
  const end = () => { if (!d) return; const x = d; d = null; x.it.classList.remove('dragx'); onDone(Array.prototype.filter.call(x.list.children, c => c.matches(itemSel))); };
  document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
}
fxDrag('[data-xdrag]', '.card.en', els => dragEntries(els));
/* ホームのセクション: 長押しで浮かせて順番を入れ替え(長押しすると右上の×も出る) */
(function () {
  let st = null, g = null, iv = null;
  const sc = () => document.querySelector('.main .scroll');
  const start = () => {
    const it = st.it, r = it.getBoundingClientRect(); st.on = true; st.oy = st.y - r.top;
    try { navigator.vibrate && navigator.vibrate(15); } catch (e) {}
    g = it.cloneNode(true); g.classList.add('hgh'); g.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px'; document.body.appendChild(g);
    it.classList.add('hph'); iv = setInterval(() => { const s = sc(); if (!s || !st) return; const b = s.getBoundingClientRect(); if (st.ly < b.top + 70) s.scrollTop -= 14; else if (st.ly > b.bottom - 90) s.scrollTop += 14; place(); }, 16);
  };
  const place = () => {
    if (!st || !st.on) return; const y = st.ly, it = st.it, list = it.parentNode;
    g.style.top = (y - st.oy) + 'px';
    const cls = st.cls, items = Array.prototype.filter.call(list.children, x => x !== it && x.classList.contains(cls));
    const nxt = items.find(x => { const r = x.getBoundingClientRect(); return y < r.top + r.height / 2; });
    if (nxt) { if (it.nextElementSibling !== nxt) list.insertBefore(it, nxt); } else if (items.length) { const last = items[items.length - 1]; if (last.nextElementSibling !== it) last.after(it); }
  };
  document.addEventListener('pointerdown', ev => {
    if ((ev.pointerType === 'mouse' && ev.button !== 0) || ev.target.closest('.hx,input,select,textarea,.swp,.swk') || topSh()) return;
    const cls = V.tab === 'home' ? 'hw' : 'sx', it = ev.target.closest('.' + cls); if (!it) return;
    st = { it, cls, x: ev.clientX, y: ev.clientY, ly: ev.clientY, on: false }; st.t = setTimeout(() => { if (st) start(); }, 480);
  });
  document.addEventListener('pointermove', ev => { if (!st) return; if (!st.on) { if (Math.hypot(ev.clientX - st.x, ev.clientY - st.y) > 10) { clearTimeout(st.t); st = null; } return; } st.ly = ev.clientY; place(); });
  document.addEventListener('touchmove', ev => { if (st && st.on && ev.cancelable) ev.preventDefault(); }, { passive: false });
  const end = () => {
    if (!st) return; clearTimeout(st.t); const x = st; st = null; if (!x.on) return;
    clearInterval(iv); if (g) g.remove(); g = null; x.it.classList.remove('hph');
    const sup = e => { e.stopPropagation(); e.preventDefault(); }; document.addEventListener('click', sup, { capture: true, once: true }); setTimeout(() => document.removeEventListener('click', sup, true), 400);
    const els = Array.prototype.filter.call(x.it.parentNode.children, c => c.classList.contains(x.cls));
    if (x.cls === 'sx') { dragSections(els); return; }
    V.hxId = x.it.dataset.id; clearTimeout(V._hxT); V._hxT = setTimeout(() => { V.hxId = null; document.querySelectorAll('.hw.hxs').forEach(e => e.classList.remove('hxs')); }, 4500);
    dragHome(els);
  };
  document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
  document.addEventListener('pointerdown', ev => { if (V.hxId && !ev.target.closest('.hx')) { V.hxId = null; document.querySelectorAll('.hw.hxs').forEach(e => e.classList.remove('hxs')); } }, true);
  document.addEventListener('contextmenu', ev => { if (ev.target.closest('.hw,.sx')) ev.preventDefault(); });
})();
