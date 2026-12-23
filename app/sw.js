/* 奕晉體能 App 外殼離線快取（2026-12-20 極速化）
 * 只存「同網站的 App 程式檔與圖示」，讓球場訊號差、斷網時也能打開 App。
 * 不碰任何後台請求（script.google.com）與資料：球員資料只存在依帳號分開的本機暫存，登出就清。
 * index.html 一律先走網路（有新版就拿新版），斷網才用上次存的；version.json 一律走網路（新版本提醒照常）。
 * 打包後的程式檔名有雜湊、內容不會變 → 先用存的，沒有再下載。
 * 回滾：把這個檔換成只有 self.registration.unregister() 的版本即可。 */
const V = 'yj-shell-202612230038';
const PRE = ["assets/index-1BxpUBG6.css","assets/index-9H6lKTcP.css","assets/bind-DCJOkFNe.css","assets/report-CrecEKVt.css","assets/login-E1PALVh6.css","assets/home-BGxfKCC9.css","assets/tv-CTqYGTwe.css","assets/players-BFQ7PcMn.css","assets/entry-Def_n_9b.css","assets/team-BQtTMcgf.css","assets/trainlog-BQvWVtpj.css","assets/private-B-sixRKA.css","assets/plan-DEYdS8VE.css","assets/handoff-team-3lPnE1iC.css","assets/warm-edit-DbWyGkiY.css","assets/tennis-Ca2J_Iv2.css","assets/batchgo-XxOxaVqj.css","assets/ex-demo-CKS2il8_.css","assets/warm-view-C2i0dFnv.css","assets/care-tag-6NTO-9Oh.css","assets/checkin-5sWXcWz-.css","assets/care-Dpiya92P.css","assets/deleg-B78AyGiA.css","assets/rounds-D6HjXHDi.css","assets/load-D4HDLGn9.css","assets/rpe-bnkAgTn1.css","assets/player-picker-DKJmBmGK.css","assets/overview-TxKzPLJJ.css","assets/perm-BqqKntz1.css","assets/sysadmin-C317WFzM.css","assets/map-Cg7ZZ7R9.css","assets/account-B8M3dnFW.css","assets/sync-B1_riwWe.css","assets/apply-Dd1_Kh0o.css","assets/reports-DnJMYtlM.css","assets/history-Dq4esiKg.css","assets/radar-chart-DEdhTedM.css","assets/comp-form-WnrBGfp4.css","assets/cal-picker--SXV_E6M.css","assets/idgoals-Bc98nNNW.css","assets/idlink-NHXiiLkn.css","assets/lang-switch-DONDXxkT.css","assets/coach-nav-0Rmq7DyG.css","assets/sync-badge-B40hrrVQ.css","assets/body-map-CsNuZ9cS.css","assets/id-pend-card-Cd8dh7Fk.css","assets/athlete-CnOeek4M.css","assets/id-report-view-D7Ul3I7b.css","assets/parent-C53BFh3V.css","assets/web-Bwfw1Woj.css","assets/icons.DP-6-9dJ.js","assets/yj.whg1yXj4.js","assets/body.p1I5dEff.js","assets/_plugin-vue_export-helper.BCo6x5W8.js","assets/exlib.B_2sSSsE.js","assets/pysearch.Bj3IQ522.js","assets/pages-bind-bind.70uVuvs9.js","assets/pages-coach-login.GBOsqdgo.js","assets/idview.BqliHFrQ.js","assets/trainlog.D4UAoxvd.js","assets/common-en-ui.Db0hM4Lu.js","assets/pages-index-index.Cx56IBfI.js","assets/handoff-team.JyOw0Hsb.js","assets/care.CGi42Pxx.js","assets/pages-coach-tv.BQ56moXY.js","assets/identity.B_pBj2ou.js","assets/warm-view.aVTG6rUX.js","assets/pages-coach-team.Ep2k06SV.js","assets/mock-demo.CaztNagn.js","assets/care-tag.DqcyYUgB.js","assets/warm-edit.5FUJ_abA.js","assets/pages-coach-overview.C9WKPU1r.js","assets/ex-demo.Dm393AiO.js","assets/pages-report-report.Czh-yOCB.js","assets/pages-coach-players.xVuHJvO-.js","assets/pages-coach-perm.Cq6l_Yu6.js","assets/pages-coach-tennis.DRDUW3pV.js","assets/pages-coach-deleg.CjMF6w_N.js","assets/pages-coach-load.B91Ev2t3.js","assets/pages-coach-checkin.C5VnJzXq.js","assets/pages-coach-home.9wucEYQH.js","assets/pages-coach-trainlog.Bzof-ami.js","assets/pages-coach-rounds.Ccz8ep-q.js","assets/pages-coach-private.CiaGhbpw.js","assets/pages-coach-sysadmin.P4GFXBW8.js","assets/pages-coach-reports.CCIk4jaF.js","assets/rc_core.D0HUhFVJ.js","assets/player-picker.DybChx8k.js","assets/pages-coach-sync.BgNv_TLd.js","assets/radar-chart.hJ0Kinqz.js","assets/cal-picker.0cZaYbj7.js","assets/pages-coach-apply.Ce0O6RzI.js","assets/pages-coach-entry.D7OWqsWK.js","assets/pages-coach-map.2-lf3v13.js","assets/pages-coach-account.BSlPzd26.js","assets/sync-badge.DDGbNqg6.js","assets/pages-coach-rpe.BeKJHA_5.js","assets/comp-form.DFvV7mrF.js","assets/lang-switch.C3MkRqs-.js","assets/pages-coach-plan.DXihNR15.js","assets/id-pend-card.RzYfhtJq.js","assets/body-map.Blw8GhEN.js","assets/pages-web-web.BSp2bPop.js","assets/coach-nav.SfTzu9hl.js","assets/pages-coach-idgoals.BM6S3RqV.js","assets/pages-coach-care.BsWebRou.js","assets/pages-coach-idlink.sFL8PM_4.js","assets/pages-me-parent.BDn_FfGQ.js","assets/id-report-view.D8Z1-G6j.js","assets/pages-me-athlete.CpOUW7aW.js","assets/pages-coach-batchgo.7D1e3Ksw.js","assets/common-pinyin-dict.fON5MYFj.js","assets/pages-coach-history.B_QgnNrH.js","assets/index-MUycvPAG.js","assets/uni.fcdfa131.css"];   // 這一版所有程式檔（打包時填入）
self.addEventListener('install', (e) => {
  const scope = new URL(self.registration.scope).pathname;
  e.waitUntil(caches.open(V).then((c) => Promise.all([scope + 'index.html'].concat(PRE.map((f) => scope + f)).map((u) => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('yj-shell-') && k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin !== self.location.origin) return;
  const scope = new URL(self.registration.scope).pathname;
  if (!u.pathname.startsWith(scope)) return;
  const isShell = u.pathname === scope || u.pathname === scope + 'index.html';
  if (isShell) {   // App 首頁：先網路，斷網才用存的
    e.respondWith(fetch(req).then((r) => { if (r.ok) { const c2 = r.clone(); caches.open(V).then((c) => c.put(scope + 'index.html', c2)); } return r; })
      .catch(() => caches.open(V).then((c) => c.match(scope + 'index.html')).then((hit) => hit || Response.error())));
    return;
  }
  if (u.pathname.startsWith(scope + 'assets/') || /^[^/]+\.(png|webmanifest)$/.test(u.pathname.slice(scope.length))) {   // 有雜湊的程式檔、圖示
    e.respondWith(caches.open(V).then((c) => c.match(req).then((hit) => hit || fetch(req).then((r) => { if (r.ok) c.put(req, r.clone()); return r; }))));
  }
  // 其他（version.json、報告／競賽網頁）：不攔，照舊走網路
});
