/* 奕晉體能 App 外殼離線快取（2026-12-20 極速化）
 * 只存「同網站的 App 程式檔與圖示」，讓球場訊號差、斷網時也能打開 App。
 * 不碰任何後台請求（script.google.com）與資料：球員資料只存在依帳號分開的本機暫存，登出就清。
 * index.html 一律先走網路（有新版就拿新版），斷網才用上次存的；version.json 一律走網路（新版本提醒照常）。
 * 打包後的程式檔名有雜湊、內容不會變 → 先用存的，沒有再下載。
 * 回滾：把這個檔換成只有 self.registration.unregister() 的版本即可。 */
const V = 'yj-shell-202612230035';
const PRE = ["assets/index-1BxpUBG6.css","assets/index-9H6lKTcP.css","assets/bind-DCJOkFNe.css","assets/report-CrecEKVt.css","assets/login-E1PALVh6.css","assets/home-BGxfKCC9.css","assets/tv-CTqYGTwe.css","assets/players-BFQ7PcMn.css","assets/entry-Def_n_9b.css","assets/team-BQtTMcgf.css","assets/trainlog-BQvWVtpj.css","assets/private-B-sixRKA.css","assets/plan-DEYdS8VE.css","assets/handoff-team-3lPnE1iC.css","assets/warm-edit-DbWyGkiY.css","assets/tennis-Ca2J_Iv2.css","assets/batchgo-XxOxaVqj.css","assets/ex-demo-CKS2il8_.css","assets/warm-view-C2i0dFnv.css","assets/care-tag-6NTO-9Oh.css","assets/checkin-5sWXcWz-.css","assets/care-Dpiya92P.css","assets/deleg-B78AyGiA.css","assets/rounds-D6HjXHDi.css","assets/load-D4HDLGn9.css","assets/rpe-bnkAgTn1.css","assets/player-picker-DKJmBmGK.css","assets/overview-TxKzPLJJ.css","assets/perm-BqqKntz1.css","assets/sysadmin-C317WFzM.css","assets/map-Cg7ZZ7R9.css","assets/account-B8M3dnFW.css","assets/sync-B1_riwWe.css","assets/apply-Dd1_Kh0o.css","assets/reports-BG1QanCK.css","assets/history-Dq4esiKg.css","assets/radar-chart-DEdhTedM.css","assets/comp-form-WnrBGfp4.css","assets/cal-picker--SXV_E6M.css","assets/idgoals-Bc98nNNW.css","assets/idlink-NHXiiLkn.css","assets/lang-switch-DONDXxkT.css","assets/coach-nav-0Rmq7DyG.css","assets/sync-badge-B40hrrVQ.css","assets/body-map-CsNuZ9cS.css","assets/id-pend-card-Cd8dh7Fk.css","assets/athlete-CnOeek4M.css","assets/id-report-view-D7Ul3I7b.css","assets/parent-C53BFh3V.css","assets/web-Bwfw1Woj.css","assets/_plugin-vue_export-helper.BCo6x5W8.js","assets/yj.whg1yXj4.js","assets/body.p1I5dEff.js","assets/icons.DP-6-9dJ.js","assets/exlib.CEyv0FHr.js","assets/idview.BqliHFrQ.js","assets/pysearch.D6kxCLs7.js","assets/identity.B8MeX-jc.js","assets/trainlog.D4UAoxvd.js","assets/pages-coach-login.pvGeL1K-.js","assets/pages-bind-bind.oekICsx7.js","assets/warm-edit.tjQQU2O_.js","assets/care-tag.ijUn7AUA.js","assets/care.dVcxxutn.js","assets/common-en-ui.Db0hM4Lu.js","assets/pages-coach-team.BqkBFcHU.js","assets/pages-coach-tv.D4fy60tv.js","assets/pages-coach-deleg._Xch8LUy.js","assets/mock-demo.uDbcZKmb.js","assets/pages-coach-tennis.OiGaOzi-.js","assets/pages-coach-load.Caa3z4r_.js","assets/pages-report-report.BkV231A3.js","assets/pages-coach-checkin.BmKII1wI.js","assets/warm-view.B5n5zWe2.js","assets/ex-demo.BE2CA3j4.js","assets/handoff-team.3seSeyN0.js","assets/pages-index-index.C9uozxaH.js","assets/pages-coach-overview.CdTN6seB.js","assets/radar-chart.CF4eAWHc.js","assets/pages-coach-map.Ru7aOnOR.js","assets/pages-coach-plan.BGMTO4oe.js","assets/pages-coach-players.BfWphRmA.js","assets/comp-form.CQTPocll.js","assets/pages-coach-apply.C-OvLnpb.js","assets/pages-coach-private.CXjZ8pUK.js","assets/pages-coach-sync.Cd8dDE5y.js","assets/pages-coach-account.DF7ZcYGD.js","assets/pages-coach-trainlog.8mapoHMu.js","assets/pages-coach-sysadmin.CM3pj3Xd.js","assets/pages-coach-rpe.BDgyAVrz.js","assets/player-picker.DpaFySYu.js","assets/cal-picker.Bd1zax_R.js","assets/sync-badge.D7uMd3ge.js","assets/pages-coach-batchgo.BomLmfXF.js","assets/pages-coach-home.f2PHAZz-.js","assets/rc_core.D0HUhFVJ.js","assets/pages-coach-idgoals.CT_6x_9a.js","assets/id-pend-card.k5U_ahZE.js","assets/pages-web-web.DQdg6qq2.js","assets/pages-coach-reports.C5IGvuK-.js","assets/lang-switch.DR2_Zs-e.js","assets/pages-coach-perm.CJGGE0zQ.js","assets/pages-coach-entry.C_sg-Mii.js","assets/body-map.DM9diw3W.js","assets/coach-nav.BSHUFClF.js","assets/id-report-view.ymOcdJ2M.js","assets/pages-coach-care.BQHcmeJr.js","assets/pages-coach-idlink.BG_Iks9D.js","assets/pages-coach-rounds.DmGGPYav.js","assets/pages-me-parent.Cm7RXeqb.js","assets/pages-me-athlete.Z2h8-Er8.js","assets/pages-coach-history.DNGqTOIA.js","assets/common-pinyin-dict.fON5MYFj.js","assets/index-B4cvpIMa.js","assets/uni.fcdfa131.css"];   // 這一版所有程式檔（打包時填入）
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
