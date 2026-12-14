/* 2026-12-14 團體檢測「核對與匯入中心」（取代原本的「完成」頁）
 * 後台：ReviewAPI.gs（stReview／stCheck／stImport／stVerify）
 * 原則：未測不當 0；不同測試條件不比較；每人獨立匯入，某人有問題不擋其他人；匯入後一定讀回 02 比對。
 */
(function () {
  'use strict';
  const SYS = { proto: 1, pullUpMode: 1, notes: 1, summary: 1, nextTest: 1 };
  // 方向：1＝越大越好、-1＝越小越好、0＝只看變化（身體測量、條件）
  const DIR = { sprint10m: -1, sprint20m: -1, sprint30m: -1, agility515L: -1, agility515R: -1, agility515Reactive: -1, spiderRun: -1,
    singleLegLandL: -1, singleLegLandR: -1, cmjHeight: 1, cmjNoArm: 1, broadJump: 1, lateralJumpL: 1, lateralJumpR: 1, singleLegDJL: 1, singleLegDJR: 1,
    rotationalThrowL: 1, rotationalThrowR: 1, servingThrow: 1, IFT30_15: 1, gripStrength: 1, gripStrengthNd: 1, hop10_5: 1, serveSpeed: 1,
    pullUp: 1, pushUp: 1, doubleUnder: 1, squat: 1, isoMidThighForce: 1, isoUpperLimb: 1 };
  const BODY = { height: 1, weight: 1, sittingHeight: 1, legLength: 1, armLength: 1 };
  const MB_F = { rotationalThrowL: 1, rotationalThrowR: 1, servingThrow: 1 };
  const EXTRA = { armLength: ['臂長', 'cm', '身高體重'], pullUp: ['引體／懸垂', '', '引體向上'], pushUp: ['伏地挺身', '次', '伏地挺身'], doubleUnder: ['雙搖 90 秒', '次', '跳繩'], mbWeight: ['藥球重量', 'kg', '藥球'] };
  const MOBN = { trunkFlexExt: '軀幹', hipRot: '髖旋轉', shoulderRot: '肩旋轉', hipShoulderSep: '髖肩分離', ankleDF: '踝背屈' };
  const R = window.__RV = { data: null, loading: false, err: '', filter: 'all', station: '', open: '', sel: null, busy: false, log: {}, edit: {} };
  const e = s => esc(s);
  const num = v => { const s = String(v == null ? '' : v).trim(); return /^-?\d+(\.\d+)?$/.test(s) ? parseFloat(s) : null; };

  // 12/14 P0-3 測試條件：條件不同或不明 → 只顯示原始成績，不算進退步（原始成績照存，不影響匯入）
  const puUnit = v => /秒|s\b|sec/i.test(String(v || '')) ? '秒' : /次|rep/i.test(String(v || '')) ? '次' : '';
  const puNum = v => { const m = String(v == null ? '' : v).match(/^\s*(-?\d+(?:\.\d+)?)/); return m ? m[1] : ''; };
  function condDiff(f, p, prev) {
    if (MB_F[f]) {
      const cm = p.cur.mbWeight ? num(p.cur.mbWeight.v) : null, pm = num(prev.mb);
      if (pm == null) return '上次藥球重量沒有紀錄（這次 ' + (cm == null ? '未填' : cm + ' kg') + '）';
      if (cm == null) return '這次藥球重量沒填（上次 ' + pm + ' kg）';
      if (cm !== pm) return '藥球重量不同：上次 ' + pm + ' kg、這次 ' + cm + ' kg';
    }
    if (f === 'pushUp' && !prev.pp) return '上次是舊版俯臥撐（測法不明）';
    if (f === 'pullUp') {
      const cu = puUnit(p.cur.pullUp && p.cur.pullUp.v) || '次', pu = puUnit(prev.pu || prev.pum) || (puUnit(prev.v) || '');
      if (!pu) return '上次引體的計法（次數／懸垂秒數）沒有紀錄';
      if (cu !== pu) return '測法不同：上次' + (pu === '秒' ? '懸垂秒數' : '引體次數') + '、這次' + (cu === '秒' ? '懸垂秒數' : '引體次數');
    }
    return '';
  }
  function info(f) {
    const m = f.match(/^mobility\.(\w+)\.(L|R|v)$/);
    if (m) return { label: (MOBN[m[1]] || m[1]) + (m[2] === 'v' ? '' : m[2] === 'L' ? ' 左' : ' 右'), unit: '', st: '活動度', mob: true };
    if (EXTRA[f]) return { label: EXTRA[f][0], unit: EXTRA[f][1], st: EXTRA[f][2] };
    const d = FIELD[f];
    if (!d) return { label: f, unit: '', st: '其他' };
    const st = d.st || { name: '其他', f: [] };
    return { label: st.f && st.f.length > 1 && !st.mob ? st.name + ' ' + d.label : st.name, unit: d.unit || '', st: st.name, range: d.range };
  }
  const fmt = (v, u) => { const n = num(v); if (n == null) return String(v); const s = Math.abs(n) >= 100 ? String(Math.round(n * 10) / 10) : String(Math.round(n * 1000) / 1000); return s; };

  /** 一位球員一項：本次、上次、差異、要不要提醒 */
  function cmp(p, f, batch) {
    const cur = p.cur[f], prev = p.prev[f], I = info(f);
    const out = { f, I, cur: cur ? cur.v : '', st: cur ? cur.st : '', prev: prev ? prev.v : '', pdate: prev ? prev.date : '', ptid: prev ? prev.tid : '', diff: '', cls: '', flags: [], note: '' };
    const mk = String(out.cur).match(/^#(無效|延後|紙本)$/);
    if (mk) { out.note = mk[1] === '紙本' ? '紙本待補' : mk[1]; out.cls = 'mk'; out.flags.push(out.note); return out; }
    if (I.mob) {
      const t = { pass: '通過', fail: '未過' };
      out.curT = t[out.cur] || out.cur; out.prevT = t[out.prev] || out.prev;
      if (prev) { if (out.cur === out.prev) { out.diff = '持平'; } else if (out.cur === 'pass') { out.diff = '進步'; out.cls = 'up'; } else { out.diff = '退步'; out.cls = 'dn'; } }
      return out;
    }
    const a = num(f === 'pullUp' ? puNum(out.cur) : out.cur), b = num(f === 'pullUp' ? puNum(out.prev) : out.prev), dir = DIR[f] || 0;
    if (a != null && I.range && (a < I.range[0] || a > I.range[1])) out.flags.push('超出合理範圍 ' + I.range[0] + '～' + I.range[1]);
    if (a != null && batch[f]) { const [med, mad] = batch[f]; if (mad > 0 && Math.abs(a - med) / (1.4826 * mad) > 3.5) out.flags.push('跟同場差很多（中位數 ' + fmt(med) + '）'); }
    if (!prev || a == null || b == null) return out;
    const why = condDiff(f, p, prev); if (why) { out.diff = '測試條件不同，暫不比較'; out.cond = why; out.cls = 'na'; return out; }
    const d = Math.round((a - b) * 1000) / 1000, pct = b ? (a - b) / b * 100 : 0;
    out.pct = Math.round(pct * 10) / 10;
    if (dir === -1 && I.unit === '秒') out.diff = d === 0 ? '持平' : (d > 0 ? '慢 ' : '快 ') + fmt(Math.abs(d)) + ' 秒';
    else out.diff = (d > 0 ? '+' : d < 0 ? '−' : '±') + fmt(Math.abs(d)) + (I.unit ? ' ' + I.unit : '');
    if (dir) { const better = dir > 0 ? d > 0 : d < 0; out.cls = Math.abs(pct) < 1 ? 'eq' : better ? 'up' : 'dn'; }
    if (dir && Math.abs(pct) >= 20) out.flags.push('跟上次差 ' + Math.abs(out.pct) + '%');
    if (f === 'height' && d < -1) out.flags.push('比上次矮 ' + fmt(-d) + ' cm');
    if (BODY[f] && f !== 'height' && f !== 'weight' && Math.abs(d) >= 4) out.flags.push('跟上次差 ' + fmt(Math.abs(d)) + ' cm');
    return out;
  }

  function model() {
    const D = R.data; if (!D) return null;
    const SI = S.sessInfo || {};
    // 沒有場次名單（正式版依日期模式）：預計＝目前名單篩選（例如「12/14大隊體測｜30人」）；篩選「全部」時只算今天有資料的人，不把整個學院名單當成待測
    // 12/14 第一批：預排名單（26 預計檢測）＋教練確認過的歸屬才算本場；名單外＝待確認、個人檢測，都不進本場統計／待補測
    const GP = D.players.filter(p => !p.scope || p.scope === 'group'), side = D.players.filter(p => p.scope && p.scope !== 'group');
    const plan0 = D.plan && D.plan.ids && D.plan.ids.length && !S.sess ? [...new Set(D.plan.ids.concat(GP.map(p => p.id)).map(x => String(+x || x)))] : null;
    const planned = (SI.players && SI.players.length ? SI.players : plan0 || (typeof inGroup === 'function' && S.group && S.group !== 'all' ? (S.players || []).filter(inGroup) : [])).map(x => String(x && typeof x === 'object' ? x.id : x));   // 場次名單是 {id,name} 物件
    const byId = {}; GP.forEach(p => { byId[p.id] = p; });
    const all = new Set(); GP.forEach(p => Object.keys(p.cur).forEach(f => { if (!SYS[f]) all.add(f); }));
    const batch = {};
    all.forEach(f => { const xs = GP.map(p => p.cur[f] && num(p.cur[f].v)).filter(x => x != null).sort((a, b) => a - b); if (xs.length >= 8) { const md = xs[xs.length >> 1]; const ad = xs.map(x => Math.abs(x - md)).sort((a, b) => a - b); batch[f] = [md, ad[ad.length >> 1]]; } });
    const rows = [];
    const seen = new Set();
    planned.concat(GP.map(p => p.id)).forEach(pid => {
      pid = String(+pid || pid); if (seen.has(pid)) return; seen.add(pid);
      const p = byId[pid];
      const rp = (S.players || []).find(x => String(+x.id || x.id) === pid) || {};
      if (!p) { const as = (D.assign || {})[pid]; const ex = as && /缺席|免測|延期補測/.test(as.kind) ? as : null; rows.push({ id: pid, name: rp.name || (D.plan && D.plan.names[pid]) || pid, nodata: !ex, excused: ex, check: null, items: [], missing: [], flags: 0, state: ex ? 'excused' : 'nodata' }); return; }
      const fs = Object.keys(p.cur).filter(f => !SYS[f]);
      const items = fs.map(f => cmp(p, f, batch));
      const missing = [...all].filter(f => !p.cur[f] && f !== 'sittingHeight' && f !== 'mbWeight');
      const flags = items.filter(x => x.flags.length).length;
      const blocked = p.missing.length ? (p.missing.includes('roster') ? '球員總表沒有這個編號' : '球員總表缺' + p.missing.map(k => k === 'birthday' ? '生日' : '性別').join('、')) : '';
      const chk = p.check && p.check.state;
      let state = p.pend === 0 && p.done ? 'done' : blocked ? 'block' : chk === '已核對' ? 'ok' : flags ? 'issue' : 'fine';
      if (p.pend > 0 && p.done) state = blocked ? 'block' : chk === '已核對' ? 'ok' : flags ? 'issue' : 'fine';   // 已匯入又有新補測 → 再匯入一次（更新原編號）
      rows.push({ id: pid, p, name: p.name, items, missing, flags, blocked, state, check: p.check, makeup: chk === '要補測' || missing.length > 0 });
    });
    const n = k => rows.filter(k).length;
    const wv = String(SI.note || (R.sessFull && R.sessFull.note) || '').match(/\[波次\]\s*([\d,，\s]+)/), waveOf = {};
    if (wv) { let k = 0; wv[1].split(/[,，\s]+/).filter(Boolean).forEach((n, w) => { for (let i = 0; i < +n && k < planned.length; i++) { const id = planned[k++]; waveOf[String(+id || id)] = w + 1; } }); }
    rows.forEach(r => { r.wave = waveOf[String(+r.id || r.id)] || 0; });
    const waves = [...new Set(rows.map(r => r.wave).filter(Boolean))].sort((a, b) => a - b);
    return { side, waves, rows, all, planned: planned.length - n(r => r.excused), has: n(r => !r.nodata && !r.excused), pend: n(r => r.p && r.p.pend > 0), fine: n(r => r.state === 'fine' || r.state === 'ok'), need: n(r => r.state === 'issue' || r.state === 'block' || r.nodata), done: n(r => r.p && r.p.done && !r.p.pend), makeup: n(r => r.makeup) };
  }

  async function load(silent) {
    if (R.loading) return; R.loading = true; if (!silent) { R.err = ''; draw(); }
    try { R.data = await api({ action: 'stReview', date: S.date, sess: S.sess || '' }); R.err = ''; if (!R.resumed) { R.resumed = 1; resumeJob(); } if (S.sess && !R.sessFull) { try { const g = await api({ action: 'sessGet', id: S.sess }); R.sessFull = g.session || null; } catch (x) { /* 沒有也能用 */ } } }
    catch (x) { if (x.message !== 'needLogin') R.err = x.message; }
    R.loading = false; draw();
  }

  function head(M) {
    const box = (n, t, cls, f) => `<button class="rvk ${cls || ''} ${R.filter === f ? 'on' : ''}" data-f="${f}"><b>${n}</b><span>${t}</span></button>`;
    return `<div class="rvks">${box(M.planned, '預計檢測', '', 'all')}${box(M.has, '實際有資料', '', 'all')}${box(M.pend, '待匯入', '', 'pend')}${box(M.fine, '初核相符', 'ok', 'fine')}${box(M.need, '需處理', M.need ? 'bad' : '', 'issue')}${box(M.done, '已匯入', 'ok', 'done')}</div>${M.rows.filter(r => r.nodata).length && !S.sess ? `<p class="rvnd">預排名單有 <b>${M.rows.filter(r => r.nodata).length}</b> 位沒有任何成績（請假？缺席？）→ 在下面名單點他的名字，按「生病請假」等原因，就不算應測、不列待補測。</p>` : ''}`;
  }
  function stationTable(M) {
    const sts = {};
    M.rows.filter(r => !r.nodata && !r.excused).forEach(r => {
      const fsOf = new Set(); r.items.forEach(x => fsOf.add(x.I.st)); r.missing.forEach(f => fsOf.add(info(f).st));
      fsOf.forEach(st => { const o = sts[st] = sts[st] || { st, need: 0, done: 0, miss: 0, flag: 0 };
        const its = r.items.filter(x => x.I.st === st), ms = r.missing.filter(f => info(f).st === st);
        o.need++; if (!ms.length && its.every(x => !x.note)) o.done++; else o.miss++; if (its.some(x => x.flags.length && !x.note)) o.flag++; });
    });
    const L = Object.values(sts);
    return `<table class="rvt sttab"><thead><tr><th>站別</th><th>應測</th><th>已測</th><th>待補</th><th>疑義</th></tr></thead><tbody>${L.map(o => `<tr data-st="${e(o.st)}" class="${R.station === o.st ? 'on' : ''}"><td><b>${e(o.st)}</b></td><td>${o.need}</td><td>${o.done}</td><td class="${o.miss ? 'dn' : ''}">${o.miss}</td><td class="${o.flag ? 'dn' : ''}">${o.flag}</td></tr>`).join('')}</tbody></table><p class="hint">點一站，下面只列這一站還沒做完或有疑義的人；點人直接補登。</p>`;
  }
  function filters(M) {
    const c = (f, t) => `<button type="button" class="chip" data-f="${f}" aria-pressed="${R.filter === f}">${t}</button>`;
    const sts = [...new Set([...M.all].map(f => info(f).st))];
    return `<div class="chips" style="margin:10px 0">${c('all', '全部球員')}${c('issue', '只看異常')}${c('makeup', '待補測 ' + M.makeup)}${c('station', '依站別核對')}${c('done', '已匯入紀錄')}</div>
      ${M.waves.length > 1 ? `<div class="chips" style="margin:0 0 10px"><button type="button" class="chip" data-wave="0" aria-pressed="${!R.wave}">全部波次</button>${M.waves.map(w => `<button type="button" class="chip" data-wave="${w}" aria-pressed="${R.wave === w}">第 ${w} 波</button>`).join('')}</div>` : ''}
      ${R.filter === 'station' ? `<section class="card">${stationTable(M)}</section>` : ''}`;
  }
  const stTag = r => r.excused ? `<span class="rvs na">${e(r.excused.kind)}${r.excused.why ? '・' + e(r.excused.why) : ''}</span>` : r.nodata ? '<span class="rvs na">沒有資料</span>'
    : r.state === 'done' ? `<span class="rvs ok">已匯入 ${e(r.p.testIds.join('、'))}</span>`
    : r.state === 'block' ? `<span class="rvs bad">${e(r.blocked)}</span>`
    : r.state === 'issue' ? `<span class="rvs warn">${r.flags} 項要確認</span>`
    : r.state === 'ok' ? '<span class="rvs ok">已核對</span>' : '<span class="rvs ok">初核相符</span>';

  function missText(r) {
    const have = f => !!(r.p && r.p.cur[f]);
    const seen = new Set(), out = [];
    r.missing.forEach(f => {
      if (seen.has(f)) return; seen.add(f);
      const m = f.match(/^(.*?)(L|R)$/) || f.match(/^(mobility\.\w+\.)(L|R)$/);
      if (m) { const o = m[1] + (m[2] === 'L' ? 'R' : 'L'); const I = info(f); const base = I.label.replace(/ ?(左|右|左轉|右轉)$/, '');
        if (r.missing.includes(o)) { seen.add(o); out.push('少' + base + '（左右）'); return; }
        if (have(o)) { out.push(base + (m[2] === 'L' ? '：右有值，左待補' : '：左有值，右待補')); return; } }
      out.push('少' + info(f).label);
    });
    return out;
  }
  const QUICK = [['缺席', '生病請假', '生病請假'], ['缺席', '事假', '事假'], ['免測', '受傷', '受傷（免測）'], ['延期補測', '改天補測', '改天補測'], ['缺席', '沒到，原因不明', '沒到']];
  function playerRow(r) {
    const open = R.open === r.id;
    const lg = R.log[r.id];
    const nd = r.nodata || r.excused;
    const appl = nd ? 0 : r.items.filter(x => !x.note).length + r.missing.length;
    const sub = r.excused ? '不算應測、不列待補測' : r.nodata ? (r.check && r.check.note ? e(r.check.note) : '預排有名，這場沒有任何成績') : `完成 ${r.items.filter(x => !x.note).length}／${appl} 項` + (r.missing.length ? '｜' + e(missText(r).slice(0, 3).join('、')) + (missText(r).length > 3 ? ` 等 ${missText(r).length} 處` : '') : '') + (r.p.done && r.p.pend ? '｜有新補測待匯入' : '') + (r.p.lastTest ? `｜上次 ${e(r.p.lastTest.date)}` : '｜第一次檢測');
    const can = !nd && r.p && r.p.pend > 0 && r.state !== 'block';
    return `<div class="rvp ${open ? 'open' : ''}" data-pid="${e(r.id)}">
      <div class="rvh" data-open="${e(r.id)}">
        ${can ? `<input type="checkbox" class="rvsel" data-sel="${e(r.id)}" ${R.sel.has(r.id) ? 'checked' : ''} aria-label="選取">` : '<span class="rvsel0"></span>'}
        <div class="rvn"><b>${e(r.name)}</b> <small>#${e(r.id)}</small><small>${sub}</small></div>${r.nodata && !open ? '<span class="rvabs">標記請假／缺席 ›</span>' : ''}${stTag(r)}<span class="rvch">${open ? '▾' : '▸'}</span></div>
      ${lg ? `<div class="rvlog ${lg.ok ? 'ok' : 'bad'}">${e(lg.text)}</div>` : ''}
      ${open ? detail(r) : ''}</div>`;
  }
  function detail(r) {
    if (r.excused) return `<div class="rvd"><p class="hint">${e(r.excused.kind)}（${e(r.excused.by)} ${e(r.excused.at)}）${r.excused.why ? '：' + e(r.excused.why) : ''}。不算進應測人數、不列待補測。</p><div class="row"><button class="btn ghost" data-asg="${e(r.id)}|本場團測">取消，改回待測</button></div></div>`;
    if (r.nodata && R.data.plan && R.data.plan.ids && R.data.plan.ids.length && !S.sess) return `<div class="rvd"><p class="hint">這位球員在這場沒有任何成績。<b>點一下就好：</b></p>
      <div class="row rvq">${QUICK.map(q => `<button class="btn" data-asgq="${e(r.id)}|${q[0]}|${q[1]}">${q[2]}</button>`).join('')}</div>
      <p class="hint" style="margin-top:12px">其他原因：寫下來再選狀態</p>
      <input class="rvwhy" data-why="${e(r.id)}" value="${e((R.why || {})[r.id] || '')}" placeholder="原因，例如：生病請假、下週補測" style="width:100%;box-sizing:border-box;padding:8px;border:1px solid var(--line);border-radius:8px;margin-bottom:8px">
      <div class="row"><button class="btn ghost" data-asg="${e(r.id)}|缺席">缺席</button><button class="btn ghost" data-asg="${e(r.id)}|免測">免測（傷病等）</button><button class="btn ghost" data-asg="${e(r.id)}|延期補測">延期補測</button></div></div>`;
    if (r.nodata) return `<div class="rvd"><p class="hint">這位球員在這場沒有任何成績。</p><div class="row"><button class="btn ghost" data-absent="${e(r.id)}">標記缺席／請假</button></div></div>`;
    const list = R.filter === 'station' && R.station ? r.items.filter(x => x.I.st === R.station) : r.items;
    const tr = x => {
      const ed = R.edit[r.id + '|' + x.f];
      const curCell = ed != null ? `<input class="rvin" data-ed="${e(r.id)}|${e(x.f)}" value="${e(ed)}" inputmode="decimal"><button class="btn lime sm" data-save="${e(r.id)}|${e(x.f)}">存</button>`
        : `<b>${e(x.curT || fmt(x.cur))}</b>${x.st === 'done' ? '<small class="ok">已匯入</small>' : ''}`;
      return `<tr class="${x.flags.length ? 'fl' : ''}"><td>${e(x.I.label)}<small>${e(x.I.unit)}</small></td>
        <td class="pv">${x.prev !== '' ? e(x.prevT || fmt(x.prev)) + `<small>${e(String(x.pdate).slice(5).replace('-', '/'))}</small>` : '<small>—</small>'}</td>
        <td class="cv">${curCell}</td>
        <td class="df ${x.cls}">${x.cls === 'up' ? '🟢 ' : x.cls === 'dn' ? '🔴 ' : ''}${e(x.diff || (x.prev === '' ? '第一次' : ''))}${x.pct != null && x.cls !== 'na' && x.pct !== 0 ? `<small>${x.pct > 0 ? '+' : ''}${x.pct}%</small>` : ''}${x.cond ? `<small>${e(x.cond)}</small>` : ''}${x.flags.length ? `<small class="warn">⚠ ${e(x.flags.join('；'))}</small>` : ''}</td>
        <td>${ed != null ? `<button class="lk" data-cancel="${e(r.id)}|${e(x.f)}">取消</button>` : `<button class="lk" data-edit="${e(r.id)}|${e(x.f)}">修改</button>`}</td></tr>`;
    };
    const miss = r.missing.filter(f => !(R.filter === 'station' && R.station) || info(f).st === R.station).map(f => {
      const I = info(f), pv = r.p.prev[f], ed = R.edit[r.id + '|' + f];
      return `<tr class="ms"><td>${e(I.label)}<small>${e(I.unit)}</small></td><td class="pv">${pv ? e(fmt(pv.v)) + `<small>${e(String(pv.date).slice(5).replace('-', '/'))}</small>` : '<small>—</small>'}</td>
        <td class="cv">${ed != null ? `<input class="rvin" data-ed="${e(r.id)}|${e(f)}" value="${e(ed)}" inputmode="decimal"><button class="btn lime sm" data-save="${e(r.id)}|${e(f)}">存</button>` : '<span class="mut">尚未輸入</span>'}</td>
        <td class="df na">待補測</td><td>${ed != null ? `<button class="lk" data-cancel="${e(r.id)}|${e(f)}">取消</button>` : `<button class="lk" data-edit="${e(r.id)}|${e(f)}">補登</button>`}</td></tr>`;
    }).join('');
    const can = r.p.pend > 0 && r.state !== 'block';
    return `<div class="rvd">
      ${r.blocked ? `<p class="rvwarn">⚠ ${e(r.blocked)}：這位暫時不能匯入（其他人不受影響）。請先到 App「球員」補齊，再回來按「重新整理」。</p>` : ''}
      <table class="rvt"><thead><tr><th>檢測項目</th><th>上次</th><th>本次</th><th>差異</th><th></th></tr></thead><tbody>${list.map(tr).join('')}${miss}</tbody></table>
      <p class="hint">「上次」＝這位球員上一次有測這一項的正式紀錄（用球員編號找，改名也找得到）。未測不算 0 分；球重或測法不同不比較。</p>
      <div class="row" style="margin-top:8px">
        ${can ? `<button class="btn" data-imp1="${e(r.id)}">核對無誤，匯入這位</button>` : ''}
        ${!r.p.done || r.p.pend ? `<button class="btn ghost" data-chk="${e(r.id)}|已核對">只標記已核對</button>` : ''}
        <button class="btn ghost" data-chk="${e(r.id)}|要補測">安排補測</button>
        ${r.p.done ? `<a class="btn ghost" href="report.html?id=${encodeURIComponent(r.p.testIds[0] || '')}${FROM_APP ? '&app=1' : ''}">看報告 ›</a>` : ''}
      </div></div>`;
  }

  // 名單外／個人檢測：不進本場統計；教練在這裡決定歸屬
  function sideHTML(M) {
    if (!M.side.length) return '';
    const pend = M.side.filter(p => p.scope === 'pending'), ind = M.side.filter(p => p.scope === 'indiv');
    const who = p => { const cs = Object.values(p.cur); const by = [...new Set(cs.map(c => c.coach).filter(Boolean))].join('、'); const t = cs.map(c => String(c.at || '')).filter(x => x.length > 10).sort(); return `${Object.keys(p.cur).filter(f => !SYS[f]).length} 格・${e(by)}${t.length ? '・' + e(t[0].slice(11, 16)) + '～' + e(t[t.length - 1].slice(11, 16)) : ''}`; };
    return `<section class="card rvside">
      ${pend.length ? `<b>名單外・待確認歸屬 ${pend.length} 人</b><p class="hint">這些人不在這場預排名單，成績先另外放著：不算進本場統計、不影響別人的待補測，確認歸屬前也不能匯入。</p>
        ${pend.map(p => `<div class="rvsd" data-pid="${e(p.id)}"><div><b>${e(p.name)}</b> <small>#${e(p.id)}</small><small>${who(p)}</small></div>
          <div class="row"><button class="btn sm" data-asg="${e(p.id)}|本場團測">算進本場團測</button><button class="btn ghost sm" data-asg="${e(p.id)}|個人檢測">另開個人檢測</button></div></div>`).join('')}` : ''}
      ${ind.length ? `<b style="display:block;margin-top:${pend.length ? 12 : 0}px">個人檢測 ${ind.length} 人</b><p class="hint">跟本場團測分開，各自存成一筆正式紀錄。</p>
        ${ind.map(p => `<div class="rvsd" data-pid="${e(p.id)}"><div><b>${e(p.name)}</b> <small>#${e(p.id)}</small><small>${who(p)}${p.assign ? '・' + e(p.assign.by) + ' 設定' : ''}</small></div>
          <div class="row">${p.pend ? `<button class="btn sm" data-imp1="${e(p.id)}">匯入個人檢測</button>` : `<span class="rvs ok">已匯入 ${e((p.testIds || []).join('、'))}</span>`}<button class="btn ghost sm" data-asg="${e(p.id)}|本場團測">改算本場團測</button></div></div>`).join('')}` : ''}
    </section>`;
  }
  async function assign(pid, kind, why) {
    if (R.busy) return;
    if (/缺席|免測|延期補測/.test(kind) && (!why || why.trim().length < 2)) { const t = document.querySelector(`[data-why="${CSS.escape(pid)}"]`); why = t ? t.value : ''; if (why.trim().length < 2) { toast('請先在旁邊寫一句原因（例如：生病請假）', 4000); if (t) t.focus(); return; } }
    R.busy = '設定中…'; draw();
    try { await api({ action: 'stAssign', date: S.date, sess: S.sess || '', items: JSON.stringify([{ playerId: rawId(pid), kind, reason: why || '' }]) }, true); toast('已設定：' + kind); R.busy = ''; await load(true); }
    catch (x) { R.busy = ''; toast('設定失敗：' + x.message, 5000); draw(); }
  }

  function draw() {
    if (S.tab !== 'finish') return;
    const app = document.getElementById('app'); document.getElementById('foot').hidden = true;
    if (!R.sel) R.sel = new Set();
    if (!R.data) { app.innerHTML = R.err ? `<div class="card empty">讀不到核對資料：${e(R.err)}<p><button class="btn" id="rvRe">再試一次</button></p></div>` : '<div class="list"><div class="skel"></div><div class="skel"></div></div>'; const b = document.getElementById('rvRe'); if (b) b.onclick = () => load(); return; }
    const M = model();
    let rows = M.rows;
    if (R.filter === 'issue') rows = rows.filter(r => r.state === 'issue' || r.state === 'block' || r.nodata);
    if (R.filter === 'makeup') rows = rows.filter(r => r.makeup);
    if (R.filter === 'done') rows = rows.filter(r => r.p && r.p.done);
    if (R.filter === 'pend') rows = rows.filter(r => r.p && r.p.pend > 0);
    if (R.filter === 'fine') rows = rows.filter(r => r.state === 'fine' || r.state === 'ok');
    if (R.filter === 'station' && R.station) rows = rows.filter(r => !r.nodata && (r.missing.some(f => info(f).st === R.station) || r.items.some(x => x.I.st === R.station && (x.note || x.flags.length))));
    if (R.wave) rows = rows.filter(r => r.wave === R.wave);
    // 問題球員排前面
    const rank = r => r.state === 'block' ? 0 : r.state === 'issue' ? 1 : r.nodata ? 2 : r.makeup ? 3 : r.excused ? 5 : 4;
    rows = rows.slice().sort((a, b) => rank(a) - rank(b));
    const ready = M.rows.filter(r => r.p && r.p.pend > 0 && (r.state === 'fine' || r.state === 'ok'));
    [...R.sel].forEach(id => { const r = M.rows.find(x => x.id === id); if (!r || !r.p || !r.p.pend || r.state === 'block') R.sel.delete(id); });
    const shown = new Set(rows.map(r => r.id)), hiddenSel = [...R.sel].filter(id => !shown.has(id)).length;
    const qn = Object.keys(queue).length;
    const SI = S.sessInfo, me = (typeof ownerNames === 'function' && typeof OWNER !== 'undefined' ? ownerNames()[OWNER] : '') || localStorage.getItem('yj_user') || '';
    const notSettler = SI && SI.settler && me && SI.settler !== me;
    app.innerHTML = `<section class="card">
        <div class="rvtitle"><b>${e(S.date.replace(/-/g, '/'))}｜${e((SI && SI.name) || '團體檢測')}</b><button class="btn ghost sm" id="rvRefresh">${R.loading ? '更新中…' : '重新整理'}</button></div>
        ${head(M)}
        ${qn ? `<p class="rvwarn">這台平板還有 ${qn} 格沒上傳，等右上角「已同步」再匯入。</p>` : ''}
        ${notSettler ? `<p class="hint" style="color:var(--warn)">匯入由結算負責人「${e(SI.settler)}」按；你可以核對、修改、安排補測。</p>` : ''}
        <div class="row" style="margin-top:10px">
          <button class="btn" id="rvImpReady" ${!ready.length || qn || notSettler || R.busy ? 'disabled' : ''}>匯入初核相符的 ${ready.length} 人</button>
          <button class="btn ghost" id="rvImpSel" ${!R.sel.size || qn || notSettler || R.busy ? 'disabled' : ''}>匯入勾選的 ${R.sel.size} 人</button>
          <button class="btn ghost" id="rvSelAll" ${!ready.length ? 'disabled' : ''}>全選初核相符</button>
          <button class="btn ghost" id="rvNext" ${!M.rows.some(r => r.state === 'issue' || r.state === 'block') ? 'disabled' : ''}>下一筆異常 ›</button>
        </div>
        ${hiddenSel ? `<p class="rvwarn">有 ${hiddenSel} 位勾選的人不在目前的篩選畫面裡，匯入時也會一起匯入。<button class="lk" id="rvShowSel">看全部</button></p>` : ''}
        <p class="hint">匯入＝存成每位球員的正式紀錄（02 檢測紀錄＋雷達圖分數），球員頁馬上看得到跟上次的比較。有問題的人不會被一起匯入，也不會擋到別人。之後補測的項目，再匯入一次會補進<b>同一個檢測編號</b>，不會多一筆。</p>
        ${R.busy ? `<p class="rvprog">${e(R.busy)}</p>` : ''}
        ${R.job ? `<p class="hint">上次匯入作業 ${e(R.job.id)}：成功 ${R.job.ok} 人${R.job.bad ? `，<b style="color:var(--bad)">要處理 ${R.job.bad} 人</b>` : ''}</p>` : ''}
      </section>
      ${pvHTML()}
      ${sideHTML(M)}
      ${filters(M)}
      <div class="list rvl">${rows.length ? rows.map(playerRow).join('') : '<div class="empty">這個分類沒有球員</div>'}</div>
      <section class="card" style="margin-top:14px"><b>結束這場檢測</b>
        <p class="hint">匯入資料跟結束場次是分開的。結束後這場不能再輸入新成績；還沒匯入的人、待補測的項目會留在「需處理」，之後仍可補。</p>
        ${(() => { const o = openItems(M); return o.pend + o.makeup + o.block + o.nodata && !(SI && SI.status === '已完成') ? `<p class="rvwarn">還沒處理完：未匯入 ${o.pend}・待補測 ${o.makeup}・攔下 ${o.block}・沒成績 ${o.nodata}。結束前請寫原因：</p><textarea id="rvCloseWhy" rows="2" style="width:100%;box-sizing:border-box;font-size:16px;padding:8px;border-radius:10px;border:1px solid var(--line)" placeholder="例如：131 請假；5-10-5 下週一補測"></textarea>` : ''; })()}
        <button class="btn ghost" id="rvClose" ${!S.sess || notSettler ? 'disabled' : ''}>${SI && SI.status === '已完成' ? '這場已結束' : '結束這場檢測'}</button></section>`;
    bind();
  }

  function bind() {
    const $ = s => document.querySelectorAll(s);
    const on = (s, fn) => $(s).forEach(b => b.onclick = ev => { ev.stopPropagation(); fn(b, ev); });
    on('[data-f]', b => { R.filter = b.dataset.f; if (R.filter !== 'station') R.station = ''; draw(); });
    on('[data-st]', b => { R.station = b.dataset.st; draw(); });
    on('[data-wave]', b => { R.wave = +b.dataset.wave; draw(); });
    on('[data-open]', b => { R.open = R.open === b.dataset.open ? '' : b.dataset.open; draw(); const x = document.querySelector(`.rvp[data-pid="${CSS.escape(b.dataset.open)}"]`); if (x && R.open) x.scrollIntoView({ block: 'nearest' }); });
    $('[data-sel]').forEach(c => { c.onclick = ev => ev.stopPropagation(); c.onchange = () => { c.checked ? R.sel.add(c.dataset.sel) : R.sel.delete(c.dataset.sel); draw(); }; });
    on('[data-edit]', b => { const [pid, f] = b.dataset.edit.split('|'); const p = R.data.players.find(x => x.id === pid); R.edit[b.dataset.edit] = p && p.cur[f] ? p.cur[f].v : ''; draw(); const i = document.querySelector(`[data-ed="${CSS.escape(b.dataset.edit)}"]`); if (i) { i.focus(); i.select(); } });
    on('[data-cancel]', b => { delete R.edit[b.dataset.cancel]; draw(); });
    $('[data-why]').forEach(i => { i.onclick = ev => ev.stopPropagation(); i.oninput = () => { (R.why = R.why || {})[i.dataset.why] = i.value; }; });   // 自動重新整理時不會把打到一半的原因洗掉
    on('[data-asgq]', b => { const [pid, k, w] = b.dataset.asgq.split('|'); assign(pid, k, w); });
    on('[data-asg]', b => { const [pid, k] = b.dataset.asg.split('|'); assign(pid, k, (document.querySelector(`[data-why="${CSS.escape(pid)}"]`) || {}).value || ''); });
    $('.rvin').forEach(i => i.onkeydown = ev => { if (ev.key === 'Enter') { const b = document.querySelector(`[data-save="${CSS.escape(i.dataset.ed)}"]`); b && b.click(); } });
    on('[data-save]', async b => {
      const k = b.dataset.save, [pid, f] = k.split('|'), i = document.querySelector(`[data-ed="${CSS.escape(k)}"]`);
      const v = i ? i.value.trim() : '';
      const I = info(f);
      if (!I.mob && v !== '' && num(v) == null && !/^#(無效|延後|紙本)$/.test(v)) { toast('請輸入數字'); return; }
      b.disabled = true;
      try {
        const st = (R.data.players.find(x => x.id === pid) || {}).staged;
        const r = await api({ action: 'saveStation', date: S.date, entries: [{ playerId: rawId(pid), field: f, value: v }], edit: '1', dev: typeof DEV !== 'undefined' ? DEV : 'review', pend: 0 }, true);
        if (!r.saved && v !== ((R.data.players.find(x => x.id === pid) || { cur: {} }).cur[f] || {}).v) { b.disabled = false; toast(r.notIn && r.notIn.length ? '這場沒有排這一項／這位球員，存不進去' : r.conflicts && r.conflicts.length ? '別台剛改過這格，請重新整理再改' : '沒有存進去（值沒變或被鎖定）', 4000); return; }
        delete R.edit[k]; toast('已存：' + (st || pid) + ' ' + I.label + ' ' + v); await load(true);
      } catch (x) { b.disabled = false; toast('沒存成功：' + x.message, 4000); }
    });
    on('[data-chk]', async b => { const [pid, st] = b.dataset.chk.split('|'); await check([{ playerId: pid, state: st, makeup: st === '要補測' ? missingOf(pid).join('、') : '' }]); });
    on('[data-absent]', async b => { await check([{ playerId: b.dataset.absent, state: '有異常', note: '缺席／請假' }]); });
    on('[data-imp1]', b => doImport([b.dataset.imp1]));
    const g = id => document.getElementById(id);
    if (g('rvRefresh')) g('rvRefresh').onclick = () => { if (typeof refresh === 'function') refresh(true); load(); };
    if (g('rvImpReady')) g('rvImpReady').onclick = () => { const M = model(); doImport(M.rows.filter(r => r.p && r.p.pend > 0 && (r.state === 'fine' || r.state === 'ok')).map(r => r.id)); };
    if (g('rvImpSel')) g('rvImpSel').onclick = () => doImport([...R.sel]);
    if (g('rvClose')) g('rvClose').onclick = closeSess;
    if (g('rvSelAll')) g('rvSelAll').onclick = () => { model().rows.filter(r => r.p && r.p.pend > 0 && (r.state === 'fine' || r.state === 'ok')).forEach(r => R.sel.add(r.id)); draw(); };
    if (g('rvShowSel')) g('rvShowSel').onclick = () => { R.filter = 'all'; R.station = ''; draw(); };
    if (g('rvNext')) g('rvNext').onclick = () => {   // 依畫面順序跳到下一位異常（會循環）
      const L = model().rows.filter(r => r.state === 'issue' || r.state === 'block').map(r => r.id); if (!L.length) return;
      const i = L.indexOf(R.open); R.open = L[(i + 1) % L.length]; R.filter = 'issue'; R.station = ''; draw();
      const x = document.querySelector(`.rvp[data-pid="${CSS.escape(R.open)}"]`); if (x) x.scrollIntoView({ block: 'start' });
    };
    if (g('pvGo')) g('pvGo').onclick = commit;
    if (g('pvNo')) g('pvNo').onclick = () => { R.pv = null; draw(); };
  }
  function rawId(pid) { const p = (S.players || []).find(x => String(+x.id || x.id) === String(pid)); return p ? p.id : pid; }
  function missingOf(pid) { const M = model(); const r = M.rows.find(x => x.id === pid); return r ? r.missing.map(f => info(f).label) : []; }
  async function check(items) {
    try { await api({ action: 'stCheck', date: S.date, sess: S.sess || '', items: JSON.stringify(items) }, true); toast('已記錄'); await load(true); }
    catch (x) { toast('沒記錄成功：' + x.message, 4000); }
  }
  // 匯入＝兩步：伺服端預覽（不寫入）→ 教練看過變更 → 確認匯入（帶作業編號，重送不會重做）
  const JOBK = () => 'yj_rv_job|' + (typeof API_ID !== 'undefined' ? API_ID : String(typeof API !== 'undefined' ? API : '').slice(-12)) + '|' + S.date + '|' + (S.sess || 'd');
  async function doImport(ids) {
    if (!ids.length || R.busy) return;
    R.busy = '計算要匯入的變更…（這一步不會寫入）'; draw();
    try {
      const pv = await api({ action: 'previewImport', date: S.date, sess: S.sess || '', playerIds: JSON.stringify(ids.map(rawId)) }, true);
      R.pv = pv; R.busy = ''; draw(); const x = document.getElementById('rvPv'); if (x) x.scrollIntoView({ block: 'start' });
    } catch (x) { R.busy = ''; if (x.message !== 'needLogin') toast('預覽失敗：' + x.message, 5000); draw(); }
  }
  function pvHTML() {
    const pv = R.pv; if (!pv) return '';
    const c = pv.counts || {}, n = k => c[k] || 0;
    const row = o => `<div class="pvr ${o.action === '攔下' ? 'bad' : ''}"><b>${e(o.name)}</b> <small>#${e(o.playerId)}</small> <span class="rvs ${o.action === '攔下' ? 'bad' : o.action === '無變更' ? 'na' : 'ok'}">${e(o.action)}${o.settle ? '（值跟正式紀錄一樣，只標成已匯入）' : ''}${o.testId ? ' → ' + e(o.testId) : ''}</span>${o.recover ? ' <small class="warn">接回上次中斷的紀錄</small>' : ''}
      ${o.reason ? `<div class="warn">${e(o.reason)}</div>` : ''}
      ${o.changes && o.changes.length && o.action !== '新增' ? `<div class="pvc">${o.changes.map(ch => `${e(info(ch.field).label)}：${ch.old === '' ? '（空）' : e(ch.old)} → <b>${e(ch.value)}</b> <small>${e(ch.kind)}｜${e(ch.coach)}</small>`).join('<br>')}</div>` : o.action === '新增' ? `<div class="pvc">新的一筆，${o.changes.length} 項</div>` : ''}</div>`;
    return `<section class="card pv" id="rvPv"><b>匯入預覽（還沒寫入）</b>
      <div class="pvk"><span>新增 <b>${n('新增')}</b></span><span>補入 <b>${n('補入')}</b></span><span>修改 <b>${n('修改')}</b></span><span>無變更 <b>${n('無變更')}</b></span><span class="${n('攔下') ? 'bad' : ''}">攔下 <b>${n('攔下')}</b></span></div>
      <div class="pvl">${pv.players.map(row).join('')}</div>
      <p class="hint">「攔下」的人這次不會匯入，其他人照常。「修改」會在原檢測編號上更新並留下修改紀錄。</p>
      <div class="row"><button class="btn" id="pvGo" ${!pv.importable ? 'disabled' : ''}>確認匯入 ${pv.importable} 人</button><button class="btn ghost" id="pvNo">取消</button></div></section>`;
  }
  async function commit() {
    const pv = R.pv; if (!pv || R.busy) return;
    const rid = 'rv' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    try { localStorage.setItem(JOBK(), JSON.stringify({ id: rid, at: Date.now(), n: pv.importable })); } catch (x) {}
    R.pv = null; await runJob(rid, pv.previewToken);
  }
  async function runJob(rid, token) {
    R.busy = '匯入中…每位匯入後都會讀回 02 逐格比對（約每人 3～5 秒）'; draw();
    let r = null;
    for (let k = 0; k < 3 && !r; k++) {
      try { r = await api({ action: 'commitImport', previewToken: token || '', requestId: rid }, true); }
      catch (x) {
        if (x.message === 'needLogin') { R.busy = ''; return; }
        if (/過期|不是你建立/.test(x.message)) { R.busy = ''; toast(x.message, 5000); draw(); return; }
        R.busy = '連線中斷，用同一個作業編號重新確認結果（不會重複匯入）…'; draw();
        try { const g = await api({ action: 'importResult', jobId: rid }); if (g.found && g.done) r = g; } catch (y) { /* 再試 */ }
        if (!r) await new Promise(f => setTimeout(f, 3000));
      }
    }
    // 連按兩次／別台同時按：後台回「進行中」→ 每 5 秒查一次結果，不重送
    for (let k = 0; r && r.busy && k < 80; k++) {
      R.busy = '這次匯入還在後台進行中，等它完成…（不會重複匯入）'; draw();
      await new Promise(f => setTimeout(f, 5000));
      try { r = await api({ action: 'importResult', jobId: rid }); r.busy = r.running; } catch (x) { /* 再查 */ }
    }
    // 後台一輪最多約 4 分鐘；沒做完的人自動用同一個作業編號接續（已完成的不會重做）
    for (let k = 0; r && !r.done && r.later && k < 8; k++) {
      R.busy = `已完成 ${r.ok} 人，接續匯入剩下 ${r.later} 人…`; draw();
      try { r = await api({ action: 'commitImport', previewToken: token || '', requestId: rid }, true); } catch (x) { if (x.message === 'needLogin') break; await new Promise(f => setTimeout(f, 3000)); }
    }
    R.busy = '';
    if (!r) { toast('網路不穩，結果還沒拿到。重新整理後會自動找回這次匯入（作業 ' + rid + '）', 6000); draw(); return; }
    showJob(r);
    try { const j = JSON.parse(localStorage.getItem(JOBK()) || 'null'); if (j && j.id === rid) { j.done = 1; localStorage.setItem(JOBK(), JSON.stringify(j)); } } catch (x) {}
    if (typeof refresh === 'function') refresh(true);
    await load(true);
  }
  function showJob(r) {
    let ok = 0, bad = 0;
    (r.results || []).forEach(x => {
      const pid = String(+x.playerId || x.playerId), v = x.verify || {};
      if (x.ok) { ok++; R.log[pid] = { ok: true, text: `${x.already ? '先前已匯入' : x.updated ? '已補進原紀錄' : '已匯入'} ${x.testId}｜讀回 02 比對${typeof v === 'string' ? ' ' + v : ' ' + (v.checked || '') + ' 格一致'}｜雷達圖分數 ✓` }; R.sel.delete(pid); }
      else { bad++; R.log[pid] = { ok: false, text: '沒有匯入：' + (x.error || x.state) + (v.mismatches && v.mismatches.length ? '（' + v.mismatches.map(m => info(m.field).label + ' 暫存 ' + m.staged + '／紀錄 ' + m.saved).join('、') + '）' : '') }; }
    });
    R.job = { id: r.jobId, ok, bad, replay: r.replay };
    toast(`匯入完成 ${ok} 人${bad ? `，${bad} 人要處理（看紅字）` : ''}${r.replay ? '（重送，回傳原本結果）' : ''}`, 5000);
  }
  async function resumeJob() {   // 關頁、逾時後重開 → 用作業編號找回結果
    try {
      const j = JSON.parse(localStorage.getItem(JOBK()) || 'null'); if (!j || j.done || Date.now() - j.at > 86400e3) return;
      const g = await api({ action: 'importResult', jobId: j.id });
      if (g.found) { showJob(g); if (g.done) { j.done = 1; localStorage.setItem(JOBK(), JSON.stringify(j)); } draw(); }
    } catch (x) { /* 下次再找 */ }
  }
  function openItems(M) {   // 結案前還沒處理完的：未匯入／待補測／攔下（缺生日等）
    return { pend: M.rows.filter(r => r.p && r.p.pend > 0).length, makeup: M.rows.filter(r => r.makeup).length, block: M.rows.filter(r => r.state === 'block').length, nodata: M.rows.filter(r => r.nodata).length };
  }
  async function closeSess() {
    if (!S.sess) return;
    const o = openItems(model()), any = o.pend + o.makeup + o.block + o.nodata;
    const why = (document.getElementById('rvCloseWhy') || {}).value || '';
    if (any && why.trim().length < 2) { toast('還有沒處理完的項目，請先寫一句原因（例如：3 人請假、5-10-5 下週補）', 5000); const w = document.getElementById('rvCloseWhy'); if (w) w.focus(); return; }
    if (!window.__rvCloseOk) { window.__rvCloseOk = 1; toast('確定要結束這場檢測？再按一次', 5000); setTimeout(() => { window.__rvCloseOk = 0; }, 5000); return; }
    try {
      const g = await api({ action: 'sessGet', id: S.sess }, true); const s = g.session || {};
      const stamp = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 16).replace('T', ' ');
      const note = (s.note || '') + `\n[結案 ${stamp}] 未匯入 ${o.pend}・待補測 ${o.makeup}・攔下 ${o.block}・沒成績 ${o.nodata}${why.trim() ? '｜原因：' + why.trim() : ''}`;
      await api({ action: 'sessSave', ver: s.ver, sess: Object.assign({}, s, { id: S.sess, status: '已完成', note: note.trim() }) }, true);
      if (S.sessInfo) S.sessInfo.status = '已完成'; toast('這場檢測已結束，未完成的項目和原因已記在場次備註'); draw();
    } catch (x) { toast('沒結束成功：' + x.message, 4000); }
  }

  // 右上角：只有收到後台確認才顯示「已存暫存 hh:mm」；沒送出、同步中、失敗都講清楚，失敗可以點一下重試
  const _api = window.api;
  window.api = async function (p, post) { const r = await _api(p, post); if (p && p.action === 'saveStation' && r && r.at) R.savedAt = String(r.at).slice(11, 16); return r; };
  const _setSync = window.setSync;
  window.setSync = function (cls, txt) {
    const n = Object.keys(queue).length;
    if (cls === 'ok') txt = R.savedAt ? '已存暫存 ' + R.savedAt : '已同步（沒有未送出）';
    else if (cls === 'busy') txt = n ? '本機未送出 ' + n + ' 格・同步中' : '同步中…';
    else if (cls === 'off') txt = (navigator.onLine ? '同步失敗 ' : '離線 ') + n + ' 格，點此重試';
    _setSync(cls, txt);
    const el = document.getElementById('sync'); el.style.cursor = cls === 'off' || cls === 'err' ? 'pointer' : '';
    el.onclick = cls === 'off' ? () => { el.textContent = '重試中…'; flush(); } : null;
  };
  try { const el = document.getElementById('sync'); if (el && !Object.keys(queue).length) el.textContent = '已同步（沒有未送出）'; } catch (x) {}

  // App 首頁「團測待我處理」點進來（?tab=finish）→ 場次讀好就直接切到核對匯入
  if (new URLSearchParams(location.search).get('tab') === 'finish') {
    let n = 0; const t = setInterval(() => { n++; if ((S.sessInfo || !S.sess) && S.loaded) { clearInterval(t); const b = document.querySelector('.tabs [data-tab=finish]'); if (b) b.click(); } else if (n > 60) clearInterval(t); }, 500);
  }

  // 接手原本的「完成」頁
  window.renderFinish = function () { draw(); if (!R.data || Date.now() - (R.t || 0) > 15000) { R.t = Date.now(); load(!!R.data); } };
  const tb = document.querySelector('.tabs [data-tab=finish]'); if (tb) tb.firstChild.textContent = '核對匯入 ';
  const css = document.createElement('style');
  css.textContent = `.rvtitle{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}.btn.sm{min-height:36px;padding:6px 12px;font-size:14px}
  .rvabs{font-size:13px;font-weight:800;color:#8a4b00;background:#fff2d6;border:1px solid #e0a63a;border-radius:999px;padding:4px 10px;margin-right:6px;white-space:nowrap}.rvnd{margin:10px 0 0;padding:10px 12px;border-radius:10px;background:#fff2d6;color:#7a4a00;font-size:14px}.rvq{flex-wrap:wrap;gap:8px}
  .rvks{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;margin-top:12px}.rvk{border:1px solid var(--line);background:#fafaf7;border-radius:12px;padding:10px 6px;text-align:center;cursor:pointer;color:var(--ink)}
  .rvk b{display:block;font-size:24px}.rvk span{font-size:12px;color:var(--mut)}.rvk.ok b{color:var(--ok)}.rvk.bad b{color:var(--bad)}.rvk.on{outline:2px solid var(--g)}
  @media (max-width:640px){.rvks{grid-template-columns:repeat(3,1fr)}}
  .rvl{background:#fff;border-radius:14px;overflow:hidden}.rvp{border-bottom:1px solid var(--line)}.rvh{display:flex;align-items:center;gap:10px;padding:12px 14px;cursor:pointer}
  .rvsel{width:22px;height:22px}.rvsel0{width:22px}.rvn{flex:1;min-width:0}.rvn small{display:block;color:var(--mut);font-size:12px}.rvn b{font-size:16px}.rvn b+small{display:inline;margin-left:4px}
  .rvs{font-size:13px;font-weight:800;border-radius:999px;padding:3px 10px;white-space:nowrap}.rvs.ok{background:#e6f4ea;color:var(--ok)}.rvs.bad{background:#fdecea;color:var(--bad)}.rvs.warn{background:#fff4d6;color:#8a5a00}.rvs.na{background:#eee;color:#777}
  .rvch{color:var(--mut)}.rvd{padding:0 14px 14px}.rvt{width:100%;border-collapse:collapse;font-size:15px}.rvt th{font-size:12px;color:var(--mut);text-align:right;padding:6px;border-bottom:1px solid var(--line)}.rvt th:first-child{text-align:left}
  .rvt td{padding:8px 6px;border-bottom:1px solid #f0f0ea;text-align:right;vertical-align:middle}.rvt td:first-child{text-align:left}.rvt td small{display:block;font-size:11px;color:var(--mut)}
  .rvt tr.fl{background:#fffaf0}.rvt tr.ms td{color:var(--mut)}.rvt .df.up{color:var(--ok);font-weight:800}.rvt .df.dn{color:var(--bad);font-weight:800}.rvt .df.na{color:#888}.rvt small.warn{color:#8a5a00;font-weight:700}.rvt small.ok{color:var(--ok)}
  .rvin{width:90px;padding:6px 8px;border:1.5px solid var(--g);border-radius:8px;text-align:right;margin-right:6px}.lk{border:0;background:none;color:var(--g);font-weight:800;cursor:pointer;padding:6px}
  .rvwarn{background:#fff4e5;border:1px solid #f1d39a;border-radius:10px;padding:8px 10px;color:#6a3a00;font-size:14px}.rvlog{margin:0 14px 10px;padding:8px 10px;border-radius:10px;font-size:13px}.rvlog.ok{background:#e6f4ea;color:var(--ok)}.rvlog.bad{background:#fdecea;color:var(--bad)}
  .rvside .rvsd{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 0;border-top:1px solid var(--line)}.rvside .rvsd small{display:block;color:var(--mut);font-size:12px}.rvprog{font-weight:800;color:var(--g)}.sttab tr{cursor:pointer}.sttab tr.on td{background:#e9f2e7}.sttab td.dn{color:var(--bad);font-weight:800}.pv{border:2px solid var(--g)}.pvk{display:flex;gap:14px;flex-wrap:wrap;margin:10px 0}.pvk b{font-size:20px}.pvk .bad b{color:var(--bad)}.pvl{max-height:50vh;overflow:auto;border-top:1px solid var(--line)}.pvr{padding:8px 4px;border-bottom:1px solid #f0f0ea}.pvr .warn,.warn{color:#8a5a00;font-size:13px}.pvc{font-size:13px;color:var(--mut);margin-top:4px}.mut{color:var(--mut)}`;
  document.head.appendChild(css);
})();
