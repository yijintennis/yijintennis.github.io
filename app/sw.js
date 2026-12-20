/* 奕晉體能 App 外殼離線快取（2026-12-20 極速化）
 * 只存「同網站的 App 程式檔與圖示」，讓球場訊號差、斷網時也能打開 App。
 * 不碰任何後台請求（script.google.com）與資料：球員資料只存在依帳號分開的本機暫存，登出就清。
 * index.html 一律先走網路（有新版就拿新版），斷網才用上次存的；version.json 一律走網路（新版本提醒照常）。
 * 打包後的程式檔名有雜湊、內容不會變 → 先用存的，沒有再下載。
 * 回滾：把這個檔換成只有 self.registration.unregister() 的版本即可。 */
const V = 'yj-shell-202612200214';
const PRE = ["assets/index-1BxpUBG6.css","assets/index-9H6lKTcP.css","assets/bind-DCJOkFNe.css","assets/report-CrecEKVt.css","assets/login-E1PALVh6.css","assets/home-BGxfKCC9.css","assets/tv-CTqYGTwe.css","assets/players-BFQ7PcMn.css","assets/entry-CzSaxhXp.css","assets/team-BQtTMcgf.css","assets/trainlog-BQvWVtpj.css","assets/private-B-sixRKA.css","assets/plan-DEYdS8VE.css","assets/handoff-team-3lPnE1iC.css","assets/warm-edit-DbWyGkiY.css","assets/tennis-Ca2J_Iv2.css","assets/batchgo-DEGEWZCR.css","assets/ex-demo-CKS2il8_.css","assets/warm-view-C2i0dFnv.css","assets/care-tag-6NTO-9Oh.css","assets/checkin-7hqc9FSA.css","assets/care-Dpiya92P.css","assets/deleg-B78AyGiA.css","assets/rounds-AqZg8rp7.css","assets/load-D4HDLGn9.css","assets/rpe-FXaXgnJB.css","assets/player-picker-DKJmBmGK.css","assets/overview-TxKzPLJJ.css","assets/perm-BqqKntz1.css","assets/sysadmin-BbNmvSKf.css","assets/map-Cg7ZZ7R9.css","assets/account-B8M3dnFW.css","assets/sync-CVTHa1Hq.css","assets/apply-Dd1_Kh0o.css","assets/reports-DI4X0kyU.css","assets/history-C9cz_bds.css","assets/radar-chart-DEdhTedM.css","assets/comp-form-WnrBGfp4.css","assets/cal-picker--SXV_E6M.css","assets/idgoals-Bc98nNNW.css","assets/idlink-NHXiiLkn.css","assets/lang-switch-DONDXxkT.css","assets/coach-nav-BVX8UjqA.css","assets/sync-badge-B40hrrVQ.css","assets/body-map-CsNuZ9cS.css","assets/id-pend-card-Cd8dh7Fk.css","assets/athlete-k1WgtGzT.css","assets/id-report-view-D7Ul3I7b.css","assets/parent-CROHOHZ7.css","assets/web-DMBnCGUE.css","assets/yj.whg1yXj4.js","assets/icons.DP-6-9dJ.js","assets/body.p1I5dEff.js","assets/_plugin-vue_export-helper.BCo6x5W8.js","assets/pysearch.D3vA45Xt.js","assets/pages-bind-bind.A_nphBmn.js","assets/idview.BqliHFrQ.js","assets/trainlog.D4UAoxvd.js","assets/pages-coach-login.CJh_wqAG.js","assets/pages-index-index.Dc5p0t1W.js","assets/pages-coach-tv.CyUz_ryF.js","assets/care.DTg6bvwU.js","assets/identity.DnNIzObF.js","assets/common-en-ui.Cs5s52T7.js","assets/mock-demo.m_1FR1kS.js","assets/warm-edit.DtDXbA7a.js","assets/pages-coach-team.Ch7RKM5Y.js","assets/pages-report-report.C-4Il8vI.js","assets/ex-demo.qtLJAoV5.js","assets/handoff-team.XtK8CBzQ.js","assets/care-tag.Cr52bDqZ.js","assets/warm-view.DMMSRAQ7.js","assets/pages-coach-tennis.gfVwVbgO.js","assets/pages-coach-players.JmlY0poY.js","assets/pages-coach-deleg.vb2RVKg4.js","assets/pages-coach-rpe.BJn3nFZi.js","assets/pages-coach-entry.fscMNBsy.js","assets/pages-coach-checkin.Ci4bPDGq.js","assets/player-picker.Dbw2pinP.js","assets/pages-coach-apply.CPGxlx69.js","assets/pages-coach-overview.CoQhI_AE.js","assets/pages-coach-load.CFwA8PbS.js","assets/pages-coach-sync.CAK_dHkd.js","assets/id-pend-card.DbJjRshc.js","assets/radar-chart.701UZpvN.js","assets/body-map.P9ktu75q.js","assets/pages-web-web.B7_-_wKa.js","assets/lang-switch.TmE8lkWT.js","assets/pages-coach-sysadmin.CZRsmm78.js","assets/pages-coach-home.DqcOg0Io.js","assets/cal-picker.una3LBAy.js","assets/rc_core.D0HUhFVJ.js","assets/pages-coach-private.B6zIodru.js","assets/sync-badge.Bym5sWec.js","assets/pages-coach-plan.BaMIfMP4.js","assets/pages-coach-map.DIsyWFnY.js","assets/comp-form.D1LwPE1l.js","assets/pages-coach-trainlog.DQM1W9A0.js","assets/pages-coach-batchgo.CXJ_zM0N.js","assets/pages-coach-idgoals.CZUf49mM.js","assets/coach-nav.D6YSoH0q.js","assets/pages-coach-account.yjIJ1eBo.js","assets/pages-coach-idlink.BAOJXzpv.js","assets/pages-coach-rounds.DLDiWJfB.js","assets/id-report-view.BGq9yMs4.js","assets/pages-me-parent.Cxkf46jO.js","assets/pages-me-athlete.Bs0XQEEL.js","assets/pages-coach-perm.CoolAvZ8.js","assets/pages-coach-reports.evn_J8tV.js","assets/pages-coach-care.CzK82sPq.js","assets/pages-coach-history.DlDN8WMd.js","assets/common-pinyin-dict.fON5MYFj.js","assets/index-Bjae_sRQ.js","assets/uni.fcdfa131.css"];   // 這一版所有程式檔（打包時填入）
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
