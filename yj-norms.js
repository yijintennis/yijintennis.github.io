/* 奕晉｜國際網球體能常模＋分級（個人報告 report.html 與團體報告 team-report.html 共用，只維護這一份）
 * 版本 2026-12-29-v5（馬克 12/29：各國測法、場地本來就略有不同，照樣給球員參考。衝刺、反向跳、30-15 開放對照，補 U12、握力、發球速度；只有平均值的研究顯示「國際平均」不上色）（來源核對：group_report_20261222/intl_norms_registry.json＋intl_norms_核對報告.md）
 *
 * 規則
 *  ・只收「網球選手」研究；一般青少年常模不准當網球常模。
 *  ・能不能比，看「這筆研究資料」適用的年齡、性別、競技程度、測法（AGE／N／PROTO），程式裡沒有寫死任何年齡上限。
 *    目前收的研究都是青少年（12～未滿 18 歲），所以 18 歲以上自然是「無對照」；找到成人網球選手研究時，在 AGE 加一段、在 N 補數字即可。
 *  ・測法略有差異照樣對照（參考用）；完全不同的測驗（例如 5-10-5 對 5-0-5、藥球重量不同）不硬比。
 *  ・有實際百分位表（DTB 男 U14）就直接內插；其他用平均±SD 換算＝估算（est:true，畫面要標「估算」）。
 *  ・時間類越小越好（low:true）。
 *  ・四色：≥75 領先（深綠）／50–74 中上（淺綠）／25–49 中間（黃）／<25 加油區（橘）；沒有適用常模＝灰「無對照」。
 *  ・顏色代表與適用國際研究參考族群比較的大約位置，不代表世界排名，也不是合格或不合格的判定。
 */
(function (root) {
  'use strict';
  var VERSION = '2026-12-29-v5';

  var SRC = {
    DTB2014: { title: "Fitness testing of tennis players: How valuable is it?", doi: "10.1136/bjsports-2013-093152", level: "DTB national/regional squad junior players (exact selection criteria not stated in this paper)", short: 'Fernandez-Fernandez et al. 2014', cite: 'Fernandez-Fernandez J, Ulbricht A, Ferrauti A. Fitness testing of tennis players: How valuable is it? Br J Sports Med. 2014;48(Suppl 1):i22–i31. doi:10.1136/bjsports-2013-093152',
      who: { 'zh-Hant': '德國網協（DTB）青少年選手', 'zh-Hans': '德国网协（DTB）青少年选手', en: 'German Tennis Federation (DTB) junior squad players' } },
    DOBOS2021: { title: "Neuromuscular Fitness Is Associated with Success in Sport for Elite Female, but Not Male Tennis Players", doi: "10.3390/ijerph18126512", level: "elite national (Hungary top 40 per age group)", short: 'Dobos et al. 2021', cite: 'Dobos K, Novak D, Barbaros P. Neuromuscular fitness is associated with success in sport for elite female, but not male tennis players. Int J Environ Res Public Health. 2021;18(12):6512. doi:10.3390/ijerph18126512',
      who: { 'zh-Hant': '匈牙利菁英青少年網球選手（全國排名前 40）', 'zh-Hans': '匈牙利精英青少年网球选手（全国排名前 40）', en: 'Hungarian elite junior tennis players (national top-40)' } },
    AX2025: { title: "Physical Performance Tests in 8008 Competitive Youth Tennis Players: A Systematic Review and Meta-Analysis of Normative Values", doi: "10.1002/ejsc.70023", level: "competitive youth (pooled)", short: 'Axman et al. 2025', cite: 'Axman et al. Eur J Sport Sci. 2025;25(9):e70023. doi:10.1002/ejsc.70023',
      who: { 'zh-Hant': '各國青少年網球選手（45 篇研究合併）', 'zh-Hans': '各国青少年网球选手（45 篇研究合并）', en: 'Competitive youth tennis players (45 studies pooled)' } },
    HD2020: { title: "Does the length used in the 30-15 International Fitness Test (40- vs 28-m) influence the maximal running speed achieved by under-18 players from different sports?", doi: "10.21134/eurjhm.2020.45.08 (as printed on PDF; doi.org resolves 10.21134/eurjhm.2020.45.8)", level: "regional", short: 'Hernández-Davó 2020', cite: 'Hernández-Davó JL. Does the length used in the 30-15 International Fitness Test (40- vs 28-m) influence the maximal running speed achieved by under-18 players from different sports? Eur J Hum Mov. 2020;45. doi:10.21134/eurjhm.2020.45.8',
      who: { 'zh-Hant': '西班牙 U18 男子網球選手（地區級，n=12）', 'zh-Hans': '西班牙 U18 男子网球选手（地区级，n=12）', en: 'Spanish U18 male regional tennis players (n=12)' } }
  };

  // [平均, 標準差, n]；pct＝原文百分位表（原始數值由小到大的 P10…P90）
  var N = {
    sprint10m: { src: 'DTB2014', proto: 'sprintStart', low: true, unit: 's', M: { U12: [2.04, .07, 102], U14: [1.96, .11, 229], U16: [1.85, .11, 137], U18: [1.77, .11, 77] }, F: { U12: [2.03, .09, 65], U14: [1.98, .08, 149], U16: [1.96, .15, 73], U18: [1.96, .09, 37] },
      pct: { M: { U14: [1.85, 1.89, 1.93, 1.94, 1.97, 1.99, 2.01, 2.04, 2.09] } } },
    sprint20m: { src: 'DTB2014', proto: 'sprintStart', low: true, unit: 's', M: { U12: [3.64, .19, 102], U14: [3.47, .16, 229], U16: [3.25, .17, 137], U18: [3.09, .12, 77] }, F: { U12: [3.61, .14, 65], U14: [3.50, .14, 149], U16: [3.41, .14, 73], U18: [3.38, .19, 37] },
      pct: { M: { U14: [3.25, 3.34, 3.39, 3.42, 3.47, 3.51, 3.56, 3.60, 3.68] } } },
    cmjNoArm: { src: 'DTB2014', proto: 'cmjMetric', low: false, unit: 'cm', caution: true, M: { U12: [28.9, 3.8, 102], U14: [31.0, 4.2, 229], U16: [36.5, 4.4, 137], U18: [39.9, 4.1, 77] }, F: { U12: [28.6, 4.0, 65], U14: [29.8, 3.8, 149], U16: [31.1, 3.6, 73], U18: [31.1, 3.9, 37] },
      pct: { M: { U14: [26.2, 27.3, 28.5, 29.7, 30.6, 32.0, 33.2, 34.6, 36.4] } } },
    gripStrength: { src: 'DTB2014', proto: 'grip', low: false, unit: 'kg', M: { U12: [21.6, 3.8, 102], U14: [28.3, 6.2, 229], U16: [39.7, 8.9, 137], U18: [49.8, 7.7, 77] }, F: { U12: [20.6, 4.1, 65], U14: [27.4, 5.2, 149], U16: [32.1, 4.0, 73], U18: [35.7, 5.0, 37] },
      pct: { M: { U14: [22, 23, 25, 26, 27, 28, 30, 33, 37] } } },
    serveSpeed: { src: 'DTB2014', proto: 'serve', low: false, unit: 'km/h', M: { U12: [121.5, 9.3, 102], U14: [137.7, 11.9, 229], U16: [160.1, 12.2, 137], U18: [176.9, 10.8, 77] }, F: { U12: [112.2, 9.2, 65], U14: [127.8, 10.6, 149], U16: [142.3, 10.3, 73], U18: [150.9, 8.3, 37] },
      pct: { M: { U14: [124.1, 127.8, 131.8, 134.7, 136.3, 138.0, 142.9, 146.8, 154.3] } } },
    // 原文受試者平均年齡：U14 組 12.4±1.4 歲、U18 組 16.2±1.6 歲 → 對應實際 11～未滿 14、14～未滿 18
    broadJump: { src: 'DOBOS2021', proto: 'broadJump', age: { U14: [11, 14], U18: [14, 18] }, low: false, unit: 'cm', M: { U14: [182, 16, 40], U18: [223, 23, 40] }, F: { U14: [169, 19, 40], U18: [185, 16, 40] } },
    // 30-15 IFT：28 m 版本（網球場地版）；只對照 16 歲以上男生（原文受試者 16.8±0.8 歲）
    IFT30_15: { src: 'HD2020', proto: 'iftLength', low: false, unit: 'km/h', minAge: 16, M: { U18: [20.8, 1.87, 12] } }
  };

  // 年齡段：研究原文多半只寫 U14／U16／U18，學院以下面的實際年齡對應（[含, 不含]）。以後有成人研究就加一段，例如 ADULT: [18, 40]
  var AGE = { U12: [10, 12], U14: [12, 14], U16: [14, 16], U18: [16, 18] };
  // 只有「平均值」的研究（Axman 2025 統合分析，原文沒有標準差）：顯示國際平均，不上色。鍵＝滿幾歲；原文 n<10 或明顯誤植的格子不收
  var REF = {
    spiderRun: { src: 'AX2025', low: true, unit: 's', M: { 11: 18.85, 12: 18.29, 13: 17.13, 14: 16.52, 15: 16.31 }, F: { 12: 18.80, 13: 17.73, 14: 17.45 } },
    gripStrengthNd: { src: 'AX2025', low: false, unit: 'kg', M: { 11: 19.69, 12: 22.60, 13: 21.77, 14: 34.39, 15: 41.60, 16: 43.70 }, F: { 11: 19.59, 12: 23.48, 13: 24.98, 14: 30.92, 15: 27.00 } },
    broadJump: { src: 'AX2025', low: false, unit: 'cm', M: { 9: 143.95, 10: 159.80 }, F: { 9: 135.93, 10: 163.83 } }
  };
  // 測法說明（2026-12-29 起全部開放對照；ok=false 仍可單獨關掉某一類）
  var PROTO = {
    sprintStart: { ok: true, q: 1, zh: '10／20 公尺衝刺', hans: '10／20 米冲刺', en: '10/20 m sprint' },
    cmjMetric:   { ok: true, q: 2, zh: '反向跳（不擺臂）', hans: '纵跳（不摆臂）', en: 'CMJ (no arm swing)' },
    iftLength:   { ok: true, q: 3, zh: '30-15 間歇體能', hans: '30-15 间歇体能', en: '30-15 IFT' },
    grip:        { ok: true, q: 0, zh: '慣用手握力', hans: '惯用手握力', en: 'Dominant grip' },
    serve:       { ok: true, q: 0, zh: '發球速度', hans: '发球速度', en: 'Serve speed' },
    broadJump:   { ok: true, q: 0, zh: '雙腳立定跳遠（標準測法）', hans: '双脚立定跳远（标准测法）', en: 'Standing broad jump (standard)' }
  };

  // 不做國際對照的原因（灰色「無對照」旁邊的說明用）
  var NO_INTL = {
    cmjHeight: '擺臂反向跳：已核對的網球常模都是不擺臂',
    agility515L: '5-10-5：網球文獻用的是 5-0-5，測法不同', agility515R: '5-10-5：網球文獻用的是 5-0-5，測法不同',
    agility515Reactive: '反應式變向：找不到網球常模', spiderRun: '蜘蛛跑：文獻只有平均值，不分級',
    lateralJumpL: '側向跳：找不到網球常模', lateralJumpR: '側向跳：找不到網球常模',
    rotationalThrowL: '藥球轉體：文獻只有平均值、沒有分布，不能分級', rotationalThrowR: '藥球轉體：文獻只有平均值、沒有分布，不能分級',
    servingThrow: '發球站姿拋擲跟文獻的雙手過頭拋不同', pullUp: '引體向上／懸垂：找不到網球常模', pushUp: '伏地挺身：文獻協定不同'
  };

  var TIER = {
    'zh-Hant': ['領先', '中上', '中間', '加油區', '無對照'],
    'zh-Hans': ['领先', '中上', '中间', '加油区', '无对照'],
    en: ['Leading', 'Above average', 'Middle', 'Work-on zone', 'No reference']
  };
  var TIER_RANGE = {
    'zh-Hant': ['前 25%', '前 26–50%', '後 26–50%', '後 25%', '沒有適用的國際網球研究'],
    'zh-Hans': ['前 25%', '前 26–50%', '后 26–50%', '后 25%', '没有适用的国际网球研究'],
    en: ['Top 25%', '26–50%', '51–75%', 'Bottom 25%', 'No applicable tennis study']
  };
  var NOTE = {
    'zh-Hant': '各國測試方法與場地略有不同，國際比較供參考。顏色是大約位置，不代表世界排名，也不是合格或不合格的判定。',
    'zh-Hans': '各国测试方法与场地略有不同，国际比较供参考。颜色是大约位置，不代表世界排名，也不是合格或不合格的判定。',
    en: 'Test methods and venues differ slightly between studies, so international comparisons are for reference. Colours show an approximate position. They are not a world ranking and not a pass/fail judgement.'
  };
  var EST = {
    'zh-Hant': '用研究的平均值與標準差估算（原文沒有百分位表）', 'zh-Hans': '用研究的平均值与标准差估算（原文没有百分位表）', en: 'Estimated from the study mean and SD (no percentile table published)'
  };

  function num(v) { var x = parseFloat(v); return isFinite(x) && x > 0 ? x : null; }
  function sexOf(g) { g = String(g || '').trim(); return g === '女' || /^f/i.test(g) ? 'F' : g === '男' || /^m/i.test(g) ? 'M' : ''; }
  function ageOf(birthday, testDate) {
    var p = function (s) { var m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : null; };
    var b = p(birthday), t = p(testDate);
    return b != null && t != null ? (t - b) / (365.2425 * 864e5) : null;
  }
  function groupOf(age) { return age == null ? null : age < 14 ? 'U14' : age < 16 ? 'U16' : 'U18'; }
  /** 這個年齡、性別有沒有任何一筆研究資料涵蓋（只看資料，不寫死年齡） */
  function cohortOf(key, sex, age) {
    var d = N[key]; if (!d || !sex || age == null) return null;
    if (d.minAge && age < d.minAge) return null;
    var A = d.age || AGE, gs = Object.keys(A);
    for (var i = 0; i < gs.length; i++) { var r = A[gs[i]]; if (age >= r[0] && age < r[1] && d[sex] && d[sex][gs[i]]) return gs[i]; }
    return null;
  }
  function eligible(age) { return Object.keys(N).some(function (k) { return !!(cohortOf(k, 'M', age) || cohortOf(k, 'F', age)); }); }
  /** 為什麼沒有顏色：{ code: 'none'（沒有網球研究）／'cohort'（年齡、性別不在研究範圍）／'proto'（測法待確認）, text } */
  function why(key, sex, age, lang) {
    var L = lang === 'zh-Hans' ? 'hans' : lang === 'en' ? 'en' : 'zh', d = N[key];
    if (!d) return { code: 'none', text: NO_INTL[key] || '' };
    if (!cohortOf(key, sex, age)) return { code: 'cohort', text: { zh: '這個年齡／性別沒有適用的國際網球研究', hans: '这个年龄／性别没有适用的国际网球研究', en: 'No tennis study for this age/sex' }[L] };
    var p = PROTO[d.proto]; if (p && !p.ok) return { code: 'proto', text: p[L] };
    return null;
  }
  // 報告「分組」用（團體報告：U14／U16／U18／18+）
  function bandOf(age) { return age == null ? '' : age < 14 ? 'U14' : age < 16 ? 'U16' : age < 18 ? 'U18' : '18+'; }

  function Phi(z) {
    var t = 1 / (1 + .3275911 * Math.abs(z) / Math.SQRT2);
    var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-z * z / 2);
    return .5 * (1 + (z < 0 ? -y : y));
  }
  function tierOf(p) { return p == null ? 4 : p >= 75 ? 0 : p >= 50 ? 1 : p >= 25 ? 2 : 3; }

  /** 找常模：key＝測項代號，sex＝'M'/'F'，age＝歲（小數）。沒有就回 null */
  function lookup(key, sex, age) {
    var d = N[key], g = cohortOf(key, sex, age); if (!g) return null;
    var pr = PROTO[d.proto]; if (pr && !pr.ok) return null;   // 測法還沒確認：不評分
    var m = d[sex][g];
    var pct = d.pct && d.pct[sex] && d.pct[sex][g];
    return { key: key, src: d.src, sex: sex, group: g, mean: m[0], sd: m[1], n: m[2], low: d.low, unit: d.unit, pct: pct || null, caution: !!d.caution };
  }

  /** 國際平均（畫面上直接寫數字用）：有分級常模用那一組的平均，沒有就看 REF；都沒有回 null */
  function meanOf(key, sex, age) {
    var n = lookup(key, sex, age); if (n) return { mean: n.mean, src: n.src, graded: true };
    var r = REF[key], v = r && sex && age != null && r[sex] ? r[sex][Math.floor(age)] : null;
    return v == null ? null : { mean: v, src: r.src, graded: false };
  }

  /** 分級：回 { p（表現百分位 1–99）, est（是不是估算）, tier（0–3）, label（'<10'／'>90'／數字） } */
  function grade(norm, v) {
    v = num(v); if (!norm || v == null) return null;
    var p, est, label;
    if (norm.pct) {
      var a = norm.pct, raw;   // 原始數值百分位（P10…P90）
      if (v <= a[0]) raw = 10 - 1e-9; else if (v >= a[8]) raw = 90 + 1e-9;
      else { for (var i = 0; i < 8; i++) if (v >= a[i] && v <= a[i + 1]) { raw = 10 * (i + 1) + (a[i + 1] === a[i] ? 0 : 10 * (v - a[i]) / (a[i + 1] - a[i])); break; } }
      p = norm.low ? 100 - raw : raw; est = false;
      label = p < 10 ? '<10' : p > 90 ? '>90' : String(Math.round(p));
      p = Math.max(5, Math.min(95, Math.round(p)));
    } else {
      p = Math.max(1, Math.min(99, Math.round(Phi((norm.low ? norm.mean - v : v - norm.mean) / norm.sd) * 100)));
      est = true; label = String(p);
    }
    return { p: p, est: est, tier: tierOf(p), label: label };
  }

  /** 一次做完：rec 要有 gender、birthday、testDate（或直接給 age） */
  function rate(key, v, sexOrRec, age) {
    var sex = typeof sexOrRec === 'object' ? sexOf(sexOrRec.gender) : sexOrRec;
    if (typeof sexOrRec === 'object' && age == null) age = ageOf(sexOrRec.birthday, sexOrRec.testDate);
    var n = lookup(key, sex, age); if (!n) return null;
    var g = grade(n, v); if (!g) return null;
    g.norm = n; return g;
  }

  // ───── 測項目錄（團體報告用；跟 App 的 integrate.js 同一套代號） ─────
  // cat：intl＝有國際對照的主要五項；其他依能力分類。dec＝顯示小數位。pair＝左右成對。
  var M = [
    ['sprint10m', '10 公尺衝刺', '10 米冲刺', '10 m sprint', 's', 1, 2, 'speed'],
    ['sprint20m', '20 公尺衝刺', '20 米冲刺', '20 m sprint', 's', 1, 2, 'speed'],
    ['sprint30m', '30 公尺衝刺', '30 米冲刺', '30 m sprint', 's', 1, 2, 'speed'],
    ['agility515', '5-10-5 變向', '5-10-5 变向', '5-10-5 agility', 's', 1, 2, 'agility', ['agility515L', 'agility515R']],
    ['agility515Reactive', '反應式變向', '反应式变向', 'Reactive agility', 's', 1, 2, 'agility'],
    ['spiderRun', '蜘蛛跑', '蜘蛛跑', 'Spider run', 's', 1, 2, 'agility'],
    ['cmjNoArm', '反向跳（不擺臂）', '纵跳（不摆臂）', 'CMJ (no arm swing)', 'cm', 0, 1, 'power'],
    ['cmjHeight', '擺臂反向跳', '摆臂纵跳', 'CMJ (arm swing)', 'cm', 0, 1, 'power'],
    ['broadJump', '立定跳遠', '立定跳远', 'Broad jump', 'cm', 0, 0, 'power'],
    ['lateralJump', '側向跳', '侧向跳', 'Lateral jump', 'cm', 0, 0, 'power', ['lateralJumpL', 'lateralJumpR']],
    ['hop10_5', '10/5 連續跳 RSI', '10/5 连续跳 RSI', '10/5 hop RSI', '', 0, 2, 'power'],
    ['isoMidThighForce', '大腿中段等長拉', '大腿中段等长拉', 'IMTP', 'N', 0, 0, 'strength'],
    ['gripStrength', '握力（慣用手）', '握力（惯用手）', 'Grip (dominant)', 'kg', 0, 1, 'strength'],
    ['gripStrengthNd', '握力（非慣用手）', '握力（非惯用手）', 'Grip (non-dominant)', 'kg', 0, 1, 'strength'],
    ['pullUp', '引體向上', '引体向上', 'Pull-up', '', 0, 0, 'strength'],
    ['pushUp', '伏地挺身', '俯卧撑', 'Push-up', 'reps', 0, 0, 'strength'],
    ['isoUpperLimb', '上肢等長', '上肢等长', 'Upper-limb isometric', 'N', 0, 0, 'strength'],
    ['rotationalThrow', '藥球轉體', '药球转体', 'Rotational MB throw', 'm', 0, 1, 'throw', ['rotationalThrowL', 'rotationalThrowR']],
    ['servingThrow', '藥球發球拋擲', '药球发球抛掷', 'Serve MB throw', 'm', 0, 1, 'throw'],
    ['IFT30_15', '30-15 間歇體能', '30-15 间歇体能', '30-15 IFT', 'km/h', 0, 1, 'cardio'],
    ['singleLegLand', '單腿落地穩定', '单腿落地稳定', 'Single-leg landing', 's', 1, 2, 'control', ['singleLegLandL', 'singleLegLandR']],
    ['singleLegDJ', '單腿落下跳 RSI', '单腿落下跳 RSI', 'Single-leg drop jump RSI', '', 0, 2, 'control', ['singleLegDJL', 'singleLegDJR']],
    ['doubleUnder', '跳繩雙搖', '跳绳双摇', 'Double unders', 'reps', 0, 0, 'other'],
    ['serveSpeed', '發球球速', '发球球速', 'Serve speed', 'km/h', 0, 0, 'other']
  ].map(function (a) { return { k: a[0], zh: a[1], hans: a[2], en: a[3], unit: a[4], low: !!a[5], dec: a[6], cat: a[7], lr: a[8] || null, intl: !!(N[a[0]] || REF[a[0]]) }; });
  var CAT = { speed: ['速度', '速度', 'Speed'], agility: ['變向', '变向', 'Agility'], power: ['下肢爆發', '下肢爆发', 'Lower-body power'], strength: ['力量', '力量', 'Strength'],
              throw: ['投擲', '投掷', 'Throws'], cardio: ['心肺', '心肺', 'Aerobic'], control: ['控制', '控制', 'Control'], other: ['其他', '其他', 'Other'] };
  var INTL_KEYS = ['sprint10m', 'sprint20m', 'cmjNoArm', 'broadJump', 'gripStrength', 'serveSpeed', 'IFT30_15'];

  root.YJNorms = { VERSION: VERSION, SRC: SRC, NORMS: N, NO_INTL: NO_INTL, TIER: TIER, TIER_RANGE: TIER_RANGE, NOTE: NOTE, EST: EST,
    num: num, sexOf: sexOf, ageOf: ageOf, groupOf: groupOf, bandOf: bandOf, eligible: eligible, Phi: Phi, tierOf: tierOf,
    REF: REF, meanOf: meanOf, lookup: lookup, why: why, cohortOf: cohortOf, AGE: AGE, PROTO: PROTO, grade: grade, rate: rate, METRICS: M, CAT: CAT, INTL_KEYS: INTL_KEYS };
})(typeof window !== 'undefined' ? window : this);
