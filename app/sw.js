/* 奕晉體能 App 外殼離線快取（2026-12-20 極速化）
 * 只存「同網站的 App 程式檔與圖示」，讓球場訊號差、斷網時也能打開 App。
 * 不碰任何後台請求（script.google.com）與資料：球員資料只存在依帳號分開的本機暫存，登出就清。
 * index.html 一律先走網路（有新版就拿新版），斷網才用上次存的；version.json 一律走網路（新版本提醒照常）。
 * 打包後的程式檔名有雜湊、內容不會變 → 先用存的，沒有再下載。
 * 回滾：把這個檔換成只有 self.registration.unregister() 的版本即可。 */
const V = 'yj-shell-202612250222';
const PRE = ["assets/index-1BxpUBG6.css","assets/index-9H6lKTcP.css","assets/bind-DCJOkFNe.css","assets/report-CrecEKVt.css","assets/login-Bw2z-w1Q.css","assets/home-BhJPFASe.css","assets/tv-CTqYGTwe.css","assets/players-BFQ7PcMn.css","assets/entry-Def_n_9b.css","assets/team-BQtTMcgf.css","assets/trainlog-CQ-Gw4I4.css","assets/private-be6_syba.css","assets/plan-CrubBxTl.css","assets/handoff-team-3lPnE1iC.css","assets/warm-edit-DbWyGkiY.css","assets/tennis-Ca2J_Iv2.css","assets/batchgo-8dii5CV4.css","assets/ex-demo-CKS2il8_.css","assets/warm-view-C2i0dFnv.css","assets/lm-ctl-CW5gnKKf.css","assets/checkin-5sWXcWz-.css","assets/care-Dpiya92P.css","assets/deleg-B78AyGiA.css","assets/rounds-D6HjXHDi.css","assets/load-D4HDLGn9.css","assets/rpe-bnkAgTn1.css","assets/player-picker-DKJmBmGK.css","assets/overview-TxKzPLJJ.css","assets/perm-DnBEDNYe.css","assets/sysadmin-C317WFzM.css","assets/map-Cg7ZZ7R9.css","assets/account-DPLvBhco.css","assets/sync-B1_riwWe.css","assets/apply-Dd1_Kh0o.css","assets/reports-DnJMYtlM.css","assets/history-BsJPHWd0.css","assets/radar-chart-DEdhTedM.css","assets/comp-form-WnrBGfp4.css","assets/cal-picker--SXV_E6M.css","assets/idgoals-Bc98nNNW.css","assets/idlink-BNopByeq.css","assets/lang-switch-DONDXxkT.css","assets/coach-nav-BdO5tssG.css","assets/sync-badge-B40hrrVQ.css","assets/body-map-ChKY0Qe6.css","assets/gv-grant-panel-sclWpviL.css","assets/gv-player-view-5DyXW7Zd.css","assets/gv-admin-dlg-BGFKLtuv.css","assets/id-pend-card-Cd8dh7Fk.css","assets/athlete-9W0oNVex.css","assets/id-report-view-CnbnwfYd.css","assets/parent-DG7u5gjn.css","assets/grants-BH3pWThf.css","assets/login-JdGlrvIm.css","assets/center-BEbFrkys.css","assets/web-Bwfw1Woj.css","assets/yj.whg1yXj4.js","assets/body.p1I5dEff.js","assets/_plugin-vue_export-helper.BCo6x5W8.js","assets/icons.DP-6-9dJ.js","assets/pysearch.BGaXxM7O.js","assets/charts.BtgcGjFB.js","assets/idview.9_uR1qOd.js","assets/trainlog.DGdSARTX.js","assets/gv-view.CmjCMecP.js","assets/care.DIsyGvxV.js","assets/pages-index-index.BUbc8QPC.js","assets/grant.jDUw3TY9.js","assets/identity.DtN89wto.js","assets/pages-coach-tv.CCWA4hBt.js","assets/pages-bind-bind.Cj0qC1Nn.js","assets/pages-coach-login.fepBbnCt.js","assets/common-en-ui.CYB4FLji.js","assets/mock-demo.C0i5a1Rh.js","assets/pages-coach-team.CqrxM-jp.js","assets/warm-edit.Bc7_jp3L.js","assets/warm-view.CFQJFXhC.js","assets/pages-report-report.DPqVfTdX.js","assets/pages-coach-entry.Burtr0cV.js","assets/pages-coach-overview.76zg-WoH.js","assets/pages-coach-players.CbcBy6nO.js","assets/radar-chart.CcBmWt1X.js","assets/lm-ctl.DkuAXQs2.js","assets/handoff-team.BGzE-CqV.js","assets/pages-coach-home.NBoDCfS0.js","assets/pages-coach-checkin.B-O1Woxb.js","assets/gv-admin-dlg.BwFNAdvo.js","assets/id-pend-card.DNgZjCfq.js","assets/pages-web-web.B7p1BjDc.js","assets/pages-coach-map.Dzi3AWHZ.js","assets/pages-coach-deleg.DkhZMNmj.js","assets/body-map.lLQIHHA2.js","assets/pages-coach-plan.Db2ese17.js","assets/pages-viewer-login.DwjExaqs.js","assets/pages-coach-trainlog.DIVx-TDt.js","assets/coach-nav.dpDcWAO9.js","assets/sync-badge.BvHVkFTg.js","assets/ex-demo.B6oUTAqi.js","assets/pages-coach-grants.3ftsXmo3.js","assets/pages-coach-private.B3W2pLj_.js","assets/pages-viewer-center.BzLmBhbL.js","assets/id-report-view.BWKld9rx.js","assets/player-picker.DDeikrMa.js","assets/pages-coach-tennis.hQowy4pW.js","assets/pages-coach-apply.Ec3VtIpL.js","assets/lang-switch.Cj3wzQOO.js","assets/pages-coach-sync.D5DWTzTU.js","assets/comp-form.BBnozQuh.js","assets/rc_core.D0HUhFVJ.js","assets/cal-picker.CqmDBuF_.js","assets/pages-coach-rpe.CI37zDEt.js","assets/common-pinyin-dict.fON5MYFj.js","assets/pages-coach-load.Bzl0Ky7K.js","assets/pages-coach-account.DdBiwg7Z.js","assets/pages-coach-rounds.CLa5Tlz5.js","assets/pages-coach-sysadmin.9VVJqcR-.js","assets/gv-grant-panel.BZxwh_RD.js","assets/pages-me-parent.BhonE_9g.js","assets/pages-coach-idgoals.B86VMbIE.js","assets/pages-coach-idlink.C_2v57I9.js","assets/pages-coach-reports.CBg8UK0B.js","assets/pages-coach-care.BGGT8Bwi.js","assets/pages-coach-history.p2daAjoY.js","assets/pages-coach-batchgo.DUcIcsfa.js","assets/gv-player-view.C4OP-UYv.js","assets/pages-me-athlete.2J5bVaq6.js","assets/pages-coach-perm.oJWAjOki.js","assets/index-BMzE4xha.js","assets/uni.7d6d495e.css"];   // 這一版所有程式檔（打包時填入）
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
