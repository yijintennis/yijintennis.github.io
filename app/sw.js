/* 奕晉體能 App 外殼離線快取（2026-12-20 極速化）
 * 只存「同網站的 App 程式檔與圖示」，讓球場訊號差、斷網時也能打開 App。
 * 不碰任何後台請求（script.google.com）與資料：球員資料只存在依帳號分開的本機暫存，登出就清。
 * index.html 一律先走網路（有新版就拿新版），斷網才用上次存的；version.json 一律走網路（新版本提醒照常）。
 * 打包後的程式檔名有雜湊、內容不會變 → 先用存的，沒有再下載。
 * 回滾：把這個檔換成只有 self.registration.unregister() 的版本即可。 */
const V = 'yj-shell-202612251405';
const PRE = ["assets/index-1BxpUBG6.css","assets/index-9H6lKTcP.css","assets/bind-DCJOkFNe.css","assets/report-CrecEKVt.css","assets/login-Bw2z-w1Q.css","assets/home-BhJPFASe.css","assets/tv-CTqYGTwe.css","assets/players-BFQ7PcMn.css","assets/entry-Def_n_9b.css","assets/team-BQtTMcgf.css","assets/trainlog-CQ-Gw4I4.css","assets/private-be6_syba.css","assets/plan-CrubBxTl.css","assets/handoff-team-3lPnE1iC.css","assets/warm-edit-DbWyGkiY.css","assets/tennis-Ca2J_Iv2.css","assets/batchgo-8dii5CV4.css","assets/ex-demo-CKS2il8_.css","assets/warm-view-C2i0dFnv.css","assets/lm-ctl-CW5gnKKf.css","assets/checkin-5sWXcWz-.css","assets/care-Dpiya92P.css","assets/deleg-B78AyGiA.css","assets/rounds-D6HjXHDi.css","assets/load-D4HDLGn9.css","assets/rpe-bnkAgTn1.css","assets/player-picker-DKJmBmGK.css","assets/overview-TxKzPLJJ.css","assets/perm-DnBEDNYe.css","assets/sysadmin-C317WFzM.css","assets/map-Cg7ZZ7R9.css","assets/account-DPLvBhco.css","assets/sync-B1_riwWe.css","assets/apply-Dd1_Kh0o.css","assets/reports-DnJMYtlM.css","assets/history-BsJPHWd0.css","assets/radar-chart-DEdhTedM.css","assets/comp-form-WnrBGfp4.css","assets/cal-picker--SXV_E6M.css","assets/idgoals-Bc98nNNW.css","assets/idlink-BNopByeq.css","assets/lang-switch-DONDXxkT.css","assets/coach-nav-BnfNFuSP.css","assets/sync-badge-B40hrrVQ.css","assets/body-map-ChKY0Qe6.css","assets/gv-grant-panel-sclWpviL.css","assets/gv-player-view-5DyXW7Zd.css","assets/gv-admin-dlg-BGFKLtuv.css","assets/id-pend-card-Cd8dh7Fk.css","assets/athlete-9W0oNVex.css","assets/id-report-view-CnbnwfYd.css","assets/parent-DG7u5gjn.css","assets/grants-BH3pWThf.css","assets/login-JdGlrvIm.css","assets/center-BEbFrkys.css","assets/web-Bwfw1Woj.css","assets/body.p1I5dEff.js","assets/_plugin-vue_export-helper.BCo6x5W8.js","assets/yj.whg1yXj4.js","assets/icons.DP-6-9dJ.js","assets/charts.BtgcGjFB.js","assets/pysearch.DzGpZnQM.js","assets/idview.9_uR1qOd.js","assets/grant.BzVpvCv7.js","assets/trainlog.DGdSARTX.js","assets/pages-bind-bind.EwIOI5x5.js","assets/pages-index-index.D9VdnpsU.js","assets/care.Chzx8qX2.js","assets/pages-coach-login.D4XIBvRs.js","assets/pages-coach-tv.DiZpyUDD.js","assets/identity.D3LBrxKn.js","assets/warm-edit.B37408kF.js","assets/gv-view.CRUnbPU0.js","assets/mock-demo.BLFzDWn8.js","assets/common-en-ui.DdLvpghY.js","assets/pages-coach-team.fr-8FvhX.js","assets/ex-demo.CtBY0Kue.js","assets/handoff-team.CCoYeOw2.js","assets/pages-report-report.BOJ8Srxg.js","assets/lm-ctl.C3W0n8j6.js","assets/pages-coach-entry.DSPQi46z.js","assets/pages-coach-players.ebzhFm0H.js","assets/pages-coach-checkin.BXpGSHHr.js","assets/warm-view.C4i0Th6P.js","assets/pages-coach-deleg.ClYy-4bC.js","assets/pages-coach-tennis.D9__J2tO.js","assets/pages-coach-overview.BzxKH9yQ.js","assets/pages-coach-load.CCvA4hA4.js","assets/player-picker.WCpV2x8J.js","assets/pages-coach-plan.Bz8a0Lnq.js","assets/pages-coach-rpe.gpOEtl_-.js","assets/pages-coach-apply.C3qM5_KA.js","assets/pages-coach-private.CeVLLLaS.js","assets/pages-coach-sync.Cc6W-iff.js","assets/pages-coach-trainlog.2xNWp5E2.js","assets/pages-coach-home.Cqp3Zfeb.js","assets/pages-coach-map.EvIgZb2R.js","assets/pages-coach-batchgo.o4kjK8Ys.js","assets/rc_core.D0HUhFVJ.js","assets/pages-coach-sysadmin.CF3bcTuD.js","assets/pages-coach-account.CjpCBCLV.js","assets/lang-switch.CczLvwMV.js","assets/sync-badge.DYv_Vq4n.js","assets/radar-chart.jYaNNxo1.js","assets/pages-coach-grants.DJB4nKXp.js","assets/gv-admin-dlg.B2-9zUFA.js","assets/id-pend-card.Dj-3kEuA.js","assets/cal-picker.JcQIue8s.js","assets/pages-coach-idlink.Mv_55eP5.js","assets/pages-coach-care.Dl9uxxz6.js","assets/pages-coach-idgoals.CBDeFq_z.js","assets/pages-web-web.CnuSzPqL.js","assets/pages-viewer-center.CX39bukD.js","assets/pages-viewer-login.mpmDXEKT.js","assets/body-map.BJ5SuF4Q.js","assets/comp-form.CSnhe8zc.js","assets/pages-coach-rounds.CFs9LR1y.js","assets/coach-nav.BfH4IfWb.js","assets/common-pinyin-dict.fON5MYFj.js","assets/pages-coach-reports.C5tg0jK3.js","assets/gv-grant-panel.DC1E-TYF.js","assets/id-report-view.Lda2LqCF.js","assets/pages-me-parent.Bo4t7rq3.js","assets/pages-coach-perm.Dk3vXdep.js","assets/gv-player-view.vrV0uXku.js","assets/pages-coach-history.CbPtli0p.js","assets/pages-me-athlete.PkXZwyme.js","assets/index-CxFLvN3H.js","assets/uni.7d6d495e.css"];   // 這一版所有程式檔（打包時填入）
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
    // 2026-12-23：GitHub Pages 首頁有 10 分鐘瀏覽器快取 → 一定要問伺服器（no-cache），不然剛上新版會先拿到舊首頁
    e.respondWith(fetch(u.pathname + u.search, { cache: 'no-cache', credentials: 'same-origin' }).then((r) => { if (r.ok) { const c2 = r.clone(); caches.open(V).then((c) => c.put(scope + 'index.html', c2)); } return r; })
      .catch(() => caches.open(V).then((c) => c.match(scope + 'index.html')).then((hit) => hit || Response.error())));
    return;
  }
  if (u.pathname.startsWith(scope + 'assets/') || /^[^/]+\.(png|webmanifest)$/.test(u.pathname.slice(scope.length))) {   // 有雜湊的程式檔、圖示
    e.respondWith(caches.open(V).then((c) => c.match(req).then((hit) => hit || fetch(req).then((r) => { if (r.ok) c.put(req, r.clone()); return r; }))));
  }
  // 其他（version.json、報告／競賽網頁）：不攔，照舊走網路
});
