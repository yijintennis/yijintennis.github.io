/* 奕晉體能 App 外殼離線快取（2026-12-20 極速化）
 * 只存「同網站的 App 程式檔與圖示」，讓球場訊號差、斷網時也能打開 App。
 * 不碰任何後台請求（script.google.com）與資料：球員資料只存在依帳號分開的本機暫存，登出就清。
 * index.html 一律先走網路（有新版就拿新版），斷網才用上次存的；version.json 一律走網路（新版本提醒照常）。
 * 打包後的程式檔名有雜湊、內容不會變 → 先用存的，沒有再下載。
 * 回滾：把這個檔換成只有 self.registration.unregister() 的版本即可。 */
const V = 'yj-shell-202612221102';
const PRE = ["assets/index-1BxpUBG6.css","assets/index-9H6lKTcP.css","assets/bind-DCJOkFNe.css","assets/report-CrecEKVt.css","assets/login-E1PALVh6.css","assets/home-BGxfKCC9.css","assets/tv-CTqYGTwe.css","assets/players-BFQ7PcMn.css","assets/entry-Def_n_9b.css","assets/team-BQtTMcgf.css","assets/trainlog-BQvWVtpj.css","assets/private-B-sixRKA.css","assets/plan-DEYdS8VE.css","assets/handoff-team-3lPnE1iC.css","assets/warm-edit-DbWyGkiY.css","assets/tennis-Ca2J_Iv2.css","assets/batchgo-XxOxaVqj.css","assets/ex-demo-CKS2il8_.css","assets/warm-view-C2i0dFnv.css","assets/care-tag-6NTO-9Oh.css","assets/checkin-5sWXcWz-.css","assets/care-Dpiya92P.css","assets/deleg-B78AyGiA.css","assets/rounds-t_BspUgQ.css","assets/load-D4HDLGn9.css","assets/rpe-bnkAgTn1.css","assets/player-picker-DKJmBmGK.css","assets/overview-TxKzPLJJ.css","assets/perm-BqqKntz1.css","assets/sysadmin-C317WFzM.css","assets/map-Cg7ZZ7R9.css","assets/account-B8M3dnFW.css","assets/sync-B1_riwWe.css","assets/apply-Dd1_Kh0o.css","assets/reports-DI4X0kyU.css","assets/history-DEjLKMzW.css","assets/radar-chart-DEdhTedM.css","assets/comp-form-WnrBGfp4.css","assets/cal-picker--SXV_E6M.css","assets/idgoals-Bc98nNNW.css","assets/idlink-NHXiiLkn.css","assets/lang-switch-DONDXxkT.css","assets/coach-nav-BVX8UjqA.css","assets/sync-badge-B40hrrVQ.css","assets/body-map-CsNuZ9cS.css","assets/id-pend-card-Cd8dh7Fk.css","assets/athlete-k1WgtGzT.css","assets/id-report-view-D7Ul3I7b.css","assets/parent-CROHOHZ7.css","assets/web-DqXXysnD.css","assets/yj.whg1yXj4.js","assets/_plugin-vue_export-helper.BCo6x5W8.js","assets/icons.DP-6-9dJ.js","assets/body.p1I5dEff.js","assets/exlib.BFtVAkOa.js","assets/trainlog.D4UAoxvd.js","assets/pages-bind-bind.6Rr2HSsn.js","assets/pysearch.C5jwWI6i.js","assets/idview.BqliHFrQ.js","assets/pages-index-index.DlI8CqL9.js","assets/care.BTbAxe2t.js","assets/warm-view.Dst08n-y.js","assets/pages-coach-tv.BAPXhawM.js","assets/care-tag.4Jb0QiXM.js","assets/identity.CIdVLkUj.js","assets/common-en-ui.Db0hM4Lu.js","assets/pages-coach-deleg.DcGu7U9m.js","assets/pages-coach-login.qy6h-Is6.js","assets/warm-edit.CypYb7X4.js","assets/mock-demo.sf7OHIkC.js","assets/pages-report-report.C5WZs6S_.js","assets/radar-chart.CR69mNoP.js","assets/pages-coach-team.BKl_p5mT.js","assets/sync-badge.B3M2ijM9.js","assets/pages-coach-players.ygHp82W8.js","assets/pages-coach-tennis.Df75wIjF.js","assets/pages-coach-apply.BQP5U3YG.js","assets/pages-coach-load.CY-Qotv9.js","assets/pages-coach-checkin.-fV03ObS.js","assets/comp-form.BiWX8oFL.js","assets/cal-picker.Te4Yc7i2.js","assets/pages-coach-overview.Bed8eyCx.js","assets/pages-coach-perm.DUhNw1xj.js","assets/lang-switch.fJlqb8-W.js","assets/pages-coach-entry.oGSE8aTG.js","assets/player-picker.B8jlYZjI.js","assets/pages-coach-plan.C9JTE1mj.js","assets/pages-coach-idgoals.jIpYTpBw.js","assets/pages-coach-private.DCUIjkE9.js","assets/pages-coach-rpe.D6_vLqvD.js","assets/handoff-team.C8GzMSvc.js","assets/id-report-view.BChBSBWg.js","assets/pages-me-athlete.xE-gaStT.js","assets/id-pend-card.EBX5-VJ5.js","assets/pages-coach-idlink.CWb5yeT5.js","assets/pages-coach-sysadmin.CSgm46UG.js","assets/ex-demo.CaeFzHSh.js","assets/body-map.DcFw-w9B.js","assets/pages-coach-rounds.jb91efXI.js","assets/pages-coach-trainlog.D6cc4CmP.js","assets/pages-coach-map.DYF9znRY.js","assets/pages-web-web.B-JPzBhn.js","assets/rc_core.D0HUhFVJ.js","assets/pages-coach-sync.XrvzPJJH.js","assets/pages-me-parent.BWegWiJk.js","assets/pages-coach-account.CaxFV54X.js","assets/coach-nav.Db_hCIHj.js","assets/pages-coach-history.BdyuadOe.js","assets/pages-coach-care.DJZUdxtN.js","assets/pages-coach-reports.DImdKCJ7.js","assets/pages-coach-home.DD1Dwb6-.js","assets/pages-coach-batchgo.8NtOxdHw.js","assets/common-pinyin-dict.fON5MYFj.js","assets/index-DbtxGX1y.js","assets/uni.fcdfa131.css"];   // 這一版所有程式檔（打包時填入）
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
