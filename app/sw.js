/* 奕晉體能 App 外殼離線快取（2026-12-20 極速化）
 * 只存「同網站的 App 程式檔與圖示」，讓球場訊號差、斷網時也能打開 App。
 * 不碰任何後台請求（script.google.com）與資料：球員資料只存在依帳號分開的本機暫存，登出就清。
 * index.html 一律先走網路（有新版就拿新版），斷網才用上次存的；version.json 一律走網路（新版本提醒照常）。
 * 打包後的程式檔名有雜湊、內容不會變 → 先用存的，沒有再下載。
 * 回滾：把這個檔換成只有 self.registration.unregister() 的版本即可。 */
const V = 'yj-shell-202612280805';
const PRE = ["assets/index-1BxpUBG6.css","assets/index-9H6lKTcP.css","assets/bind-DCJOkFNe.css","assets/report-CrecEKVt.css","assets/login-Bw2z-w1Q.css","assets/home-BhJPFASe.css","assets/tv-CTqYGTwe.css","assets/players-BFQ7PcMn.css","assets/entry-vz0O6VPE.css","assets/team-BQtTMcgf.css","assets/trainlog-CQ-Gw4I4.css","assets/private-be6_syba.css","assets/plan-CrubBxTl.css","assets/handoff-team-3lPnE1iC.css","assets/warm-edit-DbWyGkiY.css","assets/tennis-Ca2J_Iv2.css","assets/batchgo-8dii5CV4.css","assets/ex-demo-CKS2il8_.css","assets/warm-view-C2i0dFnv.css","assets/lm-ctl-CW5gnKKf.css","assets/checkin-5sWXcWz-.css","assets/care-Dpiya92P.css","assets/deleg-B78AyGiA.css","assets/rounds-D6HjXHDi.css","assets/load-D4HDLGn9.css","assets/rpe-bnkAgTn1.css","assets/player-picker-DKJmBmGK.css","assets/overview-TxKzPLJJ.css","assets/perm-DnBEDNYe.css","assets/sysadmin-C317WFzM.css","assets/map-Cg7ZZ7R9.css","assets/account-DPLvBhco.css","assets/sync-B1_riwWe.css","assets/apply-Dd1_Kh0o.css","assets/reports-DnJMYtlM.css","assets/history-BsJPHWd0.css","assets/radar-chart-DEdhTedM.css","assets/comp-form-WnrBGfp4.css","assets/cal-picker--SXV_E6M.css","assets/idgoals-Bc98nNNW.css","assets/idlink-BNopByeq.css","assets/lang-switch-DONDXxkT.css","assets/coach-nav-BnfNFuSP.css","assets/sync-badge-B40hrrVQ.css","assets/body-map-ChKY0Qe6.css","assets/gv-grant-panel-sclWpviL.css","assets/gv-player-view-5DyXW7Zd.css","assets/gv-admin-dlg-BGFKLtuv.css","assets/id-pend-card-Cd8dh7Fk.css","assets/athlete-9W0oNVex.css","assets/id-report-view-CnbnwfYd.css","assets/parent-DG7u5gjn.css","assets/grants-BH3pWThf.css","assets/login-JdGlrvIm.css","assets/center-BEbFrkys.css","assets/web-Bwfw1Woj.css","assets/yj.whg1yXj4.js","assets/_plugin-vue_export-helper.BCo6x5W8.js","assets/body.p1I5dEff.js","assets/idview.9_uR1qOd.js","assets/pysearch.7SOzp3Pm.js","assets/icons.DP-6-9dJ.js","assets/charts.BtgcGjFB.js","assets/pages-index-index.D-lImhit.js","assets/care.BbE6hhP9.js","assets/grant.Bc4JFc2g.js","assets/pages-bind-bind.DXa49Ley.js","assets/trainlog.DGdSARTX.js","assets/identity.TxTgCRDL.js","assets/gv-view.BOJ8Tbh2.js","assets/pages-coach-tv.CKnUWRg0.js","assets/pages-coach-login.DNz7Q5kR.js","assets/mock-demo.B9mju7p5.js","assets/common-en-ui.DdLvpghY.js","assets/pages-coach-team.DTWu4ADJ.js","assets/handoff-team.Cy-JQh36.js","assets/warm-edit.3CDYIeK_.js","assets/warm-view.DwmmL67A.js","assets/pages-coach-checkin.DLzDLZEM.js","assets/ex-demo.D95jsULp.js","assets/pages-report-report.DuWH-NWT.js","assets/lm-ctl.Co3yex8s.js","assets/pages-coach-entry.BpzCgCy8.js","assets/pages-coach-players.Crcjt4J-.js","assets/pages-coach-rpe.COaIOMvA.js","assets/pages-coach-tennis.DnvpdeWm.js","assets/player-picker.BRe3s-4M.js","assets/gv-admin-dlg.DfF3Bymm.js","assets/pages-coach-plan.BLTQ5gBc.js","assets/pages-coach-deleg.B9dhZNvM.js","assets/id-pend-card.C0RNErau.js","assets/pages-coach-apply.fUHqX_-P.js","assets/pages-coach-trainlog.hKa9qDrG.js","assets/pages-coach-private.ChqjpEdg.js","assets/pages-coach-load.v3hCM3Mf.js","assets/pages-coach-home.Bxjtr9I6.js","assets/radar-chart.CVhj_zVP.js","assets/cal-picker.byidDNa9.js","assets/pages-coach-sync.BI9RA9kI.js","assets/pages-coach-sysadmin.DNDe42Kk.js","assets/sync-badge.Bq3FoS-N.js","assets/pages-coach-map.BxD2NQKU.js","assets/pages-coach-grants.BIgGvhQD.js","assets/id-report-view.DfJyZD8-.js","assets/pages-coach-batchgo.CbCrZhyn.js","assets/pages-coach-account.CrHzBf0u.js","assets/rc_core.D0HUhFVJ.js","assets/pages-coach-rounds.De-vKnq6.js","assets/pages-me-parent.BtoN4kWK.js","assets/lang-switch.DnJvnv4v.js","assets/body-map.CrBVg4Ih.js","assets/comp-form.BbiIbX0w.js","assets/pages-viewer-login.BH3JFYvm.js","assets/pages-web-web.jHkI5aST.js","assets/pages-viewer-center.Ca_FoR9a.js","assets/pages-coach-idgoals.BG91qbZ9.js","assets/pages-coach-overview.Co-69E5W.js","assets/pages-coach-idlink.TB_FFtVK.js","assets/coach-nav.Dh6rsrpL.js","assets/pages-coach-care.Mj7rUPFi.js","assets/gv-grant-panel.Brt2DV7-.js","assets/common-pinyin-dict.fON5MYFj.js","assets/pages-me-athlete.oWGk6GHJ.js","assets/pages-coach-reports.B6TpJyRd.js","assets/gv-player-view.DyeGyvSy.js","assets/pages-coach-history.JRklLNHt.js","assets/pages-coach-perm.xNBi1MyU.js","assets/index-C5RGGpeK.js","assets/uni.7d6d495e.css"];   // 這一版所有程式檔（打包時填入）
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
