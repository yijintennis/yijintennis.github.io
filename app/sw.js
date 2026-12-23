/* 奕晉體能 App 外殼離線快取（2026-12-20 極速化）
 * 只存「同網站的 App 程式檔與圖示」，讓球場訊號差、斷網時也能打開 App。
 * 不碰任何後台請求（script.google.com）與資料：球員資料只存在依帳號分開的本機暫存，登出就清。
 * index.html 一律先走網路（有新版就拿新版），斷網才用上次存的；version.json 一律走網路（新版本提醒照常）。
 * 打包後的程式檔名有雜湊、內容不會變 → 先用存的，沒有再下載。
 * 回滾：把這個檔換成只有 self.registration.unregister() 的版本即可。 */
const V = 'yj-shell-202612230045';
const PRE = ["assets/index-1BxpUBG6.css","assets/index-9H6lKTcP.css","assets/bind-DCJOkFNe.css","assets/report-CrecEKVt.css","assets/login-E1PALVh6.css","assets/home-BGxfKCC9.css","assets/tv-CTqYGTwe.css","assets/players-BFQ7PcMn.css","assets/entry-Def_n_9b.css","assets/team-BQtTMcgf.css","assets/trainlog-BQvWVtpj.css","assets/private-B-sixRKA.css","assets/plan-DEYdS8VE.css","assets/handoff-team-3lPnE1iC.css","assets/warm-edit-DbWyGkiY.css","assets/tennis-Ca2J_Iv2.css","assets/batchgo-XxOxaVqj.css","assets/ex-demo-CKS2il8_.css","assets/warm-view-C2i0dFnv.css","assets/care-tag-6NTO-9Oh.css","assets/checkin-5sWXcWz-.css","assets/care-Dpiya92P.css","assets/deleg-B78AyGiA.css","assets/rounds-D6HjXHDi.css","assets/load-D4HDLGn9.css","assets/rpe-bnkAgTn1.css","assets/player-picker-DKJmBmGK.css","assets/overview-TxKzPLJJ.css","assets/perm-BqqKntz1.css","assets/sysadmin-C317WFzM.css","assets/map-Cg7ZZ7R9.css","assets/account-B8M3dnFW.css","assets/sync-B1_riwWe.css","assets/apply-Dd1_Kh0o.css","assets/reports-DnJMYtlM.css","assets/history-Dq4esiKg.css","assets/radar-chart-DEdhTedM.css","assets/comp-form-WnrBGfp4.css","assets/cal-picker--SXV_E6M.css","assets/idgoals-Bc98nNNW.css","assets/idlink-NHXiiLkn.css","assets/lang-switch-DONDXxkT.css","assets/coach-nav-0Rmq7DyG.css","assets/sync-badge-B40hrrVQ.css","assets/body-map-CsNuZ9cS.css","assets/id-pend-card-Cd8dh7Fk.css","assets/athlete-CnOeek4M.css","assets/id-report-view-D7Ul3I7b.css","assets/parent-C53BFh3V.css","assets/web-Bwfw1Woj.css","assets/yj.whg1yXj4.js","assets/icons.DP-6-9dJ.js","assets/_plugin-vue_export-helper.BCo6x5W8.js","assets/body.p1I5dEff.js","assets/idview.BqliHFrQ.js","assets/exlib.BYdiOceV.js","assets/pysearch.7PoYsxeQ.js","assets/pages-bind-bind.DAurxU85.js","assets/pages-coach-login.DEb3XGwU.js","assets/trainlog.D4UAoxvd.js","assets/identity.C7buQ-xH.js","assets/care.DTPPEK1C.js","assets/pages-index-index.BmwszqsO.js","assets/warm-view._JxAXjUU.js","assets/pages-coach-tv.BSUZQO_i.js","assets/care-tag.Mx-ZxlET.js","assets/pages-coach-team.CiMCa5sa.js","assets/common-en-ui.Db0hM4Lu.js","assets/pages-coach-deleg.BI-EVc2-.js","assets/player-picker.DwtLJY6Z.js","assets/pages-coach-rpe.B2sos1K2.js","assets/mock-demo.DwP41x83.js","assets/warm-edit.Bj48j59-.js","assets/ex-demo.DPCz1WKX.js","assets/pages-coach-overview.D7hJt_ig.js","assets/pages-coach-checkin.BH_Ekj_P.js","assets/pages-coach-tennis.DbTugj0e.js","assets/pages-report-report.C962WBPI.js","assets/pages-coach-load.DVH5fSfa.js","assets/pages-coach-entry.SlZBpv6P.js","assets/pages-coach-perm.ragum_wz.js","assets/handoff-team.DNJ6Dyxa.js","assets/pages-coach-players.qarnqY3_.js","assets/pages-coach-rounds.Cm8YVItV.js","assets/pages-coach-care.BLsaNmvf.js","assets/pages-coach-apply.VFNSFgZP.js","assets/pages-coach-account.DoYsggt6.js","assets/pages-coach-private.CeCljKVN.js","assets/pages-coach-map.DmUE9EYP.js","assets/id-pend-card.Cj3ER6Bd.js","assets/pages-coach-plan.ag2xdt7d.js","assets/pages-coach-sysadmin.DpXeCdDi.js","assets/lang-switch.CDG0_c01.js","assets/pages-coach-sync.BjXGvy9_.js","assets/pages-coach-home.k-oW56I6.js","assets/comp-form.CVQHMXBN.js","assets/sync-badge.BzdJoDWJ.js","assets/radar-chart.J0TcMjgV.js","assets/coach-nav.BTdWAAN-.js","assets/pages-coach-trainlog.DHQLgP6c.js","assets/rc_core.D0HUhFVJ.js","assets/body-map.CTZeZyL9.js","assets/pages-coach-idlink.DfjBL6DR.js","assets/pages-web-web.B05t4yY-.js","assets/pages-coach-batchgo.cNo5_Gap.js","assets/cal-picker.BF_HJKEC.js","assets/pages-me-athlete.BAvAeIyU.js","assets/common-pinyin-dict.fON5MYFj.js","assets/id-report-view.BlCI8z5w.js","assets/pages-coach-idgoals.NSmIZKLD.js","assets/pages-me-parent.jkPy_Vbd.js","assets/pages-coach-reports.H4etKVwi.js","assets/pages-coach-history.C2aerI-W.js","assets/index-C3Ub-Mks.js","assets/uni.fcdfa131.css"];   // 這一版所有程式檔（打包時填入）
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
