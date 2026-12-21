/* 奕晉體能 App 外殼離線快取（2026-12-20 極速化）
 * 只存「同網站的 App 程式檔與圖示」，讓球場訊號差、斷網時也能打開 App。
 * 不碰任何後台請求（script.google.com）與資料：球員資料只存在依帳號分開的本機暫存，登出就清。
 * index.html 一律先走網路（有新版就拿新版），斷網才用上次存的；version.json 一律走網路（新版本提醒照常）。
 * 打包後的程式檔名有雜湊、內容不會變 → 先用存的，沒有再下載。
 * 回滾：把這個檔換成只有 self.registration.unregister() 的版本即可。 */
const V = 'yj-shell-202612210501';
const PRE = ["assets/index-1BxpUBG6.css","assets/index-9H6lKTcP.css","assets/bind-DCJOkFNe.css","assets/report-CrecEKVt.css","assets/login-E1PALVh6.css","assets/home-BGxfKCC9.css","assets/tv-CTqYGTwe.css","assets/players-BFQ7PcMn.css","assets/entry-Def_n_9b.css","assets/team-BQtTMcgf.css","assets/trainlog-BQvWVtpj.css","assets/private-B-sixRKA.css","assets/plan-DEYdS8VE.css","assets/handoff-team-3lPnE1iC.css","assets/warm-edit-DbWyGkiY.css","assets/tennis-Ca2J_Iv2.css","assets/batchgo-DfxakFNV.css","assets/ex-demo-CKS2il8_.css","assets/warm-view-C2i0dFnv.css","assets/care-tag-6NTO-9Oh.css","assets/checkin-5sWXcWz-.css","assets/care-Dpiya92P.css","assets/deleg-B78AyGiA.css","assets/rounds-t_BspUgQ.css","assets/load-D4HDLGn9.css","assets/rpe-bnkAgTn1.css","assets/player-picker-DKJmBmGK.css","assets/overview-TxKzPLJJ.css","assets/perm-BqqKntz1.css","assets/sysadmin-C317WFzM.css","assets/map-Cg7ZZ7R9.css","assets/account-B8M3dnFW.css","assets/sync-B1_riwWe.css","assets/apply-Dd1_Kh0o.css","assets/reports-DI4X0kyU.css","assets/history-DEjLKMzW.css","assets/radar-chart-DEdhTedM.css","assets/comp-form-WnrBGfp4.css","assets/cal-picker--SXV_E6M.css","assets/idgoals-Bc98nNNW.css","assets/idlink-NHXiiLkn.css","assets/lang-switch-DONDXxkT.css","assets/coach-nav-BVX8UjqA.css","assets/sync-badge-B40hrrVQ.css","assets/body-map-CsNuZ9cS.css","assets/id-pend-card-Cd8dh7Fk.css","assets/athlete-k1WgtGzT.css","assets/id-report-view-D7Ul3I7b.css","assets/parent-CROHOHZ7.css","assets/web-DMBnCGUE.css","assets/yj.whg1yXj4.js","assets/_plugin-vue_export-helper.BCo6x5W8.js","assets/body.p1I5dEff.js","assets/icons.DP-6-9dJ.js","assets/idview.BqliHFrQ.js","assets/pages-index-index.B5cbCV82.js","assets/pages-bind-bind.D8Bm1YTl.js","assets/trainlog.D4UAoxvd.js","assets/pages-coach-login.ColjrN2T.js","assets/id-pend-card.DaBDLISs.js","assets/pysearch.L8ghn592.js","assets/common-en-ui.CsGS6f1M.js","assets/identity.BTT3CTqb.js","assets/sync-badge.7o2QVC4x.js","assets/care-tag.BkxLJXBV.js","assets/cal-picker.CXFT0eBi.js","assets/mock-demo.DoF5-NXg.js","assets/care.TucXmg7y.js","assets/pages-coach-tv.CzwbLh9x.js","assets/pages-coach-overview.BnS68OZK.js","assets/warm-view.DHrpE58s.js","assets/player-picker.9fxtKCWK.js","assets/pages-coach-rpe.CCjXNFj4.js","assets/pages-coach-deleg.x3TosTmP.js","assets/ex-demo.c3Q8cZth.js","assets/lang-switch.Dtf_uq07.js","assets/pages-coach-checkin.zARZl6Gp.js","assets/pages-report-report.BdFmDPqV.js","assets/pages-coach-idlink.BZCK8qur.js","assets/pages-coach-team.D8JHL8l0.js","assets/pages-coach-idgoals.C8UlUcfQ.js","assets/pages-coach-players.CdzvsYjH.js","assets/pages-coach-apply.CLvSDTYN.js","assets/pages-coach-load.-hhQ39Mx.js","assets/radar-chart.DNoqHAqR.js","assets/comp-form.DgERhvW2.js","assets/pages-coach-account.DqkiWwNe.js","assets/pages-coach-sync.Cx57b8W-.js","assets/pages-coach-perm.DpDEc3gT.js","assets/pages-coach-tennis.B6SggeGC.js","assets/pages-coach-map.DJIc5OwR.js","assets/warm-edit.Kjp4GjVZ.js","assets/handoff-team.Co-D_hf6.js","assets/rc_core.D0HUhFVJ.js","assets/pages-coach-care.5o8gZ8dO.js","assets/pages-coach-rounds.BA-HuPDA.js","assets/id-report-view.C75ZAngN.js","assets/pages-coach-entry.DKjGqlCD.js","assets/pages-coach-reports.03SbSSf-.js","assets/body-map.B6nTa_U2.js","assets/pages-coach-plan.DRG1cYuL.js","assets/coach-nav.XQQlWeNC.js","assets/pages-web-web.Bus_zvOR.js","assets/pages-coach-sysadmin.y-a381ID.js","assets/pages-coach-private.BgwUpmbb.js","assets/pages-me-athlete.C8ZDpMkn.js","assets/pages-me-parent.D5Pv8uV1.js","assets/pages-coach-home.ChoQnu0M.js","assets/pages-coach-trainlog.BXmNNr0S.js","assets/pages-coach-batchgo.DNih-UyY.js","assets/pages-coach-history.B4DaymOm.js","assets/common-pinyin-dict.fON5MYFj.js","assets/index-BtlPnOg0.js","assets/uni.fcdfa131.css"];   // 這一版所有程式檔（打包時填入）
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
