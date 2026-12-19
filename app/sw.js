/* 奕晉體能 App 外殼離線快取（2026-12-20 極速化）
 * 只存「同網站的 App 程式檔與圖示」，讓球場訊號差、斷網時也能打開 App。
 * 不碰任何後台請求（script.google.com）與資料：球員資料只存在依帳號分開的本機暫存，登出就清。
 * index.html 一律先走網路（有新版就拿新版），斷網才用上次存的；version.json 一律走網路（新版本提醒照常）。
 * 打包後的程式檔名有雜湊、內容不會變 → 先用存的，沒有再下載。
 * 回滾：把這個檔換成只有 self.registration.unregister() 的版本即可。 */
const V = 'yj-shell-202612192353';
const PRE = ["assets/index-1BxpUBG6.css","assets/index-9H6lKTcP.css","assets/bind-DCJOkFNe.css","assets/report-CrecEKVt.css","assets/login-E1PALVh6.css","assets/home-BGxfKCC9.css","assets/tv-CTqYGTwe.css","assets/players-BFQ7PcMn.css","assets/entry-CzSaxhXp.css","assets/team-BQtTMcgf.css","assets/trainlog-BQvWVtpj.css","assets/private-B-sixRKA.css","assets/plan-DEYdS8VE.css","assets/handoff-team-3lPnE1iC.css","assets/warm-edit-DbWyGkiY.css","assets/tennis-Ca2J_Iv2.css","assets/batchgo-DEGEWZCR.css","assets/ex-demo-CKS2il8_.css","assets/warm-view-C2i0dFnv.css","assets/care-tag-6NTO-9Oh.css","assets/checkin-7hqc9FSA.css","assets/care-Dpiya92P.css","assets/deleg-B78AyGiA.css","assets/rounds-AqZg8rp7.css","assets/load-D4HDLGn9.css","assets/rpe-FXaXgnJB.css","assets/player-picker-DKJmBmGK.css","assets/overview-TxKzPLJJ.css","assets/perm-BqqKntz1.css","assets/sysadmin-BbNmvSKf.css","assets/map-Cg7ZZ7R9.css","assets/account-B8M3dnFW.css","assets/sync-CVTHa1Hq.css","assets/apply-Dd1_Kh0o.css","assets/reports-DI4X0kyU.css","assets/history-C9cz_bds.css","assets/radar-chart-DEdhTedM.css","assets/comp-form-WnrBGfp4.css","assets/cal-picker--SXV_E6M.css","assets/idgoals-Bc98nNNW.css","assets/idlink-NHXiiLkn.css","assets/lang-switch-DONDXxkT.css","assets/coach-nav-BVX8UjqA.css","assets/sync-badge-B40hrrVQ.css","assets/body-map-uf-ZDkR2.css","assets/id-pend-card-Cd8dh7Fk.css","assets/athlete-k1WgtGzT.css","assets/id-report-view-D7Ul3I7b.css","assets/parent-CROHOHZ7.css","assets/web-DMBnCGUE.css","assets/_plugin-vue_export-helper.BCo6x5W8.js","assets/yj.whg1yXj4.js","assets/icons.DP-6-9dJ.js","assets/body.B_cI74j3.js","assets/idview.BqliHFrQ.js","assets/pysearch.D-mPbZMD.js","assets/pages-bind-bind.Bk-tIu1f.js","assets/trainlog.D4UAoxvd.js","assets/pages-coach-login.BK1ihyuk.js","assets/pages-coach-tv.MZAHCmUK.js","assets/pages-index-index.9YjLl9aV.js","assets/common-en-ui.Cs5s52T7.js","assets/care.aQEPr-mK.js","assets/identity.i4BD0NF7.js","assets/pages-coach-team.CjRYIsNo.js","assets/mock-demo.DdAsrmMR.js","assets/handoff-team.7xpCH2MY.js","assets/pages-report-report.B5sc3Wun.js","assets/warm-edit.CDyR5bbS.js","assets/warm-view.DQfkG6NF.js","assets/care-tag.BUkMsywS.js","assets/pages-coach-tennis.B9Yw5FUK.js","assets/pages-coach-players.Cjnr4bVH.js","assets/ex-demo.BeZ06-zf.js","assets/pages-coach-deleg.CucejsuE.js","assets/pages-coach-checkin.DSdTamMh.js","assets/pages-coach-trainlog.BHCN_1Ph.js","assets/pages-coach-entry.CUrJaveu.js","assets/pages-coach-rpe.DyFU6LU9.js","assets/pages-coach-load.kyOVwNOs.js","assets/pages-coach-plan.BtPW6G61.js","assets/pages-coach-private.D9RBxFbR.js","assets/player-picker.u1gvtA6l.js","assets/pages-coach-overview.BXnGPEN4.js","assets/pages-coach-batchgo.Duf7cGOf.js","assets/pages-coach-map.C0CHM0oA.js","assets/pages-coach-apply.CSdnDGRH.js","assets/pages-coach-account.B76avYJl.js","assets/pages-coach-perm.BYlzuMfz.js","assets/radar-chart.gn64PaxI.js","assets/pages-coach-home.G_6vEkNd.js","assets/cal-picker.DakPsbSY.js","assets/sync-badge.l3WJjcCf.js","assets/pages-coach-sync.Dxpg9o9R.js","assets/pages-coach-sysadmin.DveZ-kh7.js","assets/rc_core.D0HUhFVJ.js","assets/pages-coach-care._IqGA-lF.js","assets/id-pend-card.BTBEEtqY.js","assets/lang-switch.Bm4LD5B0.js","assets/pages-web-web.DBCH7Tsu.js","assets/pages-coach-rounds.C-aRunK2.js","assets/body-map.DclQCg8j.js","assets/pages-coach-idgoals.D4CLdP6Q.js","assets/comp-form.CWRl6XLk.js","assets/coach-nav.BVKozRTs.js","assets/id-report-view.DyExOEAq.js","assets/pages-coach-idlink.DEAz6aVS.js","assets/pages-me-athlete.CeEd0iSd.js","assets/pages-coach-reports.e1yf1ms_.js","assets/common-pinyin-dict.fON5MYFj.js","assets/pages-me-parent.BS8rp1bk.js","assets/pages-coach-history.CUVPXzoA.js","assets/index-wqh074gR.js","assets/uni.fcdfa131.css"];   // 這一版所有程式檔（打包時填入）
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
