/* 2026-12-22 資安 P0：網頁端（分站輸入、報告、冬訓競賽、分組草稿、舊表單）共用的登入與連線
 * 規則：
 *  1. 網址不帶登入憑證：不讀 #tk=、不讀 ?token=；舊版 App 帶進來的 #tk 一律丟掉（不使用）並從網址移除。
 *  2. 後台網址由網域決定：正式網域一律接正式後台，網址參數（?api=）不再有作用。
 *     本機測試（127.0.0.1／localhost）才讀同網域 App 寫的 yj_env_api，而且只接受 Apps Script 網址。
 *  3. 登入身分＝App 存在這台裝置的同一份（yj_coach_token）；網頁自己登入也存在同一個位置 → App 登出、網頁也一起登出。
 *  4. 所有請求用 POST，憑證放在內容裡；舊的「GET 讀取」包成合併請求（action: multi）送出。
 *  5. 登入用 POST（密碼不出現在網址）。
 */
(function () {
  'use strict';
  var PROD = 'https://script.google.com/macros/s/AKfycbzui0D7wBTHs02oqO87bbabZdvdvEW0FuHtmxMWfQAot30pm5C62AkjBvQSxltp8ldE/exec';
  var GAS_RE = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]{20,}\/exec$/;
  var host = location.hostname;
  var LOCAL = host === '127.0.0.1' || host === 'localhost' || host === '[::1]';
  var api = PROD;
  if (LOCAL) {
    var e = ''; try { e = localStorage.getItem('yj_env_api') || ''; } catch (x) { e = ''; }
    api = GAS_RE.test(e) ? e : '';
  }
  // 舊版 App 帶 #tk=… 進來：不用、直接從網址拿掉
  try { if (/(^|[#&])(tk|ac)=/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search); } catch (x) { /* 無 */ }
  try { sessionStorage.removeItem('yj_tk'); sessionStorage.removeItem('yj_api'); } catch (x) { /* 無 */ }

  // uni-app 的儲存格式：字串直接存原文；物件存成 {"type":"object","data":…}
  function uniGet(k) {
    var v = ''; try { v = localStorage.getItem(k) || ''; } catch (x) { return ''; }
    if (!v) return '';
    if (v.charAt(0) === '{') { try { var j = JSON.parse(v); if (j && typeof j === 'object' && 'data' in j) return String(j.data || ''); } catch (x) { /* 不是 JSON：原文 */ } }
    return v;
  }
  function uniSet(k, v) { try { localStorage.setItem(k, String(v)); } catch (x) { /* 無 */ } }
  function token() { return uniGet('yj_coach_token'); }
  function acct() { return uniGet('yj_coach_acct'); }
  // 舊網頁登入留下的 yj_token（沒有工作階段登記、14 天）：不再使用，清掉
  try { localStorage.removeItem('yj_token'); } catch (x) { /* 無 */ }

  function post(body) {
    if (!api) return Promise.reject(new Error('找不到後台設定，請從 App 打開這一頁'));
    return fetch(api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) }).then(function (r) { return r.json(); });
  }
  /** 一般請求（POST，憑證放內容） */
  function call(params) { return post(Object.assign({ token: token() }, params)); }
  /** 舊的「GET 讀取」：包成合併請求，後台走同一條路；回傳跟原本 GET 一樣 */
  function get(params) {
    var p = Object.assign({}, params); delete p.token;
    return post({ action: 'multi', token: token(), calls: [{ m: 'G', p: p }] }).then(function (d) {
      if (d && Array.isArray(d.multi)) return d.multi[0] || { error: '伺服器回應格式錯誤' };
      return d;   // 後台回的是整體錯誤（例如請先登入）
    });
  }
  /** 網頁自己登入（POST），存進 App 同一個位置 */
  function login(user, pass) {
    return post({ action: 'login', user: user, pass: pass, _dt: 'web' }).then(function (r) {
      if (r && r.token) { uniSet('yj_coach_token', r.token); uniSet('yj_coach_name', r.name || ''); uniSet('yj_coach_acct', String(r.user || user).trim().toLowerCase()); }
      return r;
    });
  }
  function logout() {
    var t = token();
    ['yj_coach_token', 'yj_coach_name', 'yj_coach_acct'].forEach(function (k) { try { localStorage.removeItem(k); } catch (x) { /* 無 */ } });
    if (t && api) return post({ action: 'logout', token: t }).catch(function () { return null; });
    return Promise.resolve(null);
  }
  window.YJA = { api: api, token: token, acct: acct, call: call, get: get, login: login, logout: logout, local: LOCAL };
})();
