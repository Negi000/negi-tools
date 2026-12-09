// 共通ユーティリティ
function parseCSV(text, delim) {
  delim = delim || ',';
  const rows = []; let row = [], cur = '', inQ = false;
  const s = String(text).replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (inQ) {
      if (c === '"') { if (s[i + 1] === '"') { cur += '"'; i++; } else inQ = false; }
      else cur += c;
    } else if (c === '"') inQ = true;
    else if (c === delim) { row.push(cur); cur = ''; }
    else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
    else cur += c;
  }
  row.push(cur); rows.push(row);
  return rows.filter(r => !(r.length === 1 && r[0] === ''));
}
function toCSV(rows, delim) {
  delim = delim || ',';
  return rows.map(r => r.map(v => {
    v = v == null ? '' : String(v);
    return (v.indexOf(delim) >= 0 || /["\n]/.test(v)) ? '"' + v.replace(/"/g, '""') + '"' : v;
  }).join(delim)).join('\n');
}
function download(name, text, bom) {
  const body = (bom === false ? '' : '\uFEFF') + text;
  const blob = new Blob([body], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function readFile(input, cb) {
  const f = input.files && input.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = () => cb(String(r.result));
  r.readAsText(f);
}
function copyText(text, btn) {
  const done = () => {
    if (!btn) return;
    const orig = btn.textContent;
    btn.textContent = 'コピーしました';
    setTimeout(() => { btn.textContent = orig; }, 1600);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
  } else fallbackCopy(text, done);
}
function fallbackCopy(text, done) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); } catch (e) { /* 失敗時は無視 */ }
  ta.remove();
  done();
}
function delimOf(id) {
  const el = document.getElementById(id);
  if (!el) return ',';
  return el.value === 'tab' ? '\t' : el.value;
}

// CSV重複削除
function initDedupe() {
  const MAX_CHARS = 1000000;
  const MAX_ROWS = 50000;
  let suppressRepeatCount = false;
  const countSuccessfulUse = () => {
    try {
      const count = (parseInt(sessionStorage.getItem('muse_repeat_csv-dedupe'), 10) || 0) + 1;
      sessionStorage.setItem('muse_repeat_csv-dedupe', String(count));
      if (count === 3) {
        try { if (typeof gtag === 'function') { gtag('event', 'repeat_use_3plus', { tool: 'csv-dedupe', use_count: 3 }); } } catch (e) {}
      }
    } catch (e) {}
  };
  const run = () => {
    const text = document.getElementById('in').value;
    const colSel = document.getElementById('col').value;
    const err = document.getElementById('err'); err.textContent = '';
    if (!text.trim()) { err.textContent = 'CSVが入力されていません。'; return; }
    if (text.length > MAX_CHARS) { try{ if(typeof gtag==='function'){ gtag('event','limit_reached',{tool:'csv-dedupe',limit_type:'chars',limit_value:MAX_CHARS,actual_value:text.length}); } }catch(e){} err.textContent = 'CSVは' + MAX_CHARS.toLocaleString('ja-JP') + '文字以下で入力してください（現在 ' + text.length.toLocaleString('ja-JP') + '文字）。'; return; }
    const delim = delimOf('delim');
    let rows;
    try { rows = parseCSV(text, delim); } catch (e) { err.textContent = '読み込みに失敗しました。'; return; }
    const hasHeader = document.getElementById('header').checked;
    const head = hasHeader ? rows.slice(0, 1) : [];
    const body = hasHeader ? rows.slice(1) : rows.slice();
    if (body.length === 0) { err.textContent = hasHeader ? 'データ行がありません。見出しだけでなく、データ行も入力してください。' : 'データ行がありません。'; return; }
    if (body.length > MAX_ROWS) { try{ if(typeof gtag==='function'){ gtag('event','limit_reached',{tool:'csv-dedupe',limit_type:'rows',limit_value:MAX_ROWS,actual_value:body.length}); } }catch(e){} err.textContent = 'データ行は' + MAX_ROWS.toLocaleString('ja-JP') + '行以下で入力してください（現在 ' + body.length.toLocaleString('ja-JP') + '行）。'; return; }
    const ci = colSel === 'all' ? -1 : parseInt(colSel, 10);
    if (ci >= 0 && body.every(r => r.length <= ci)) { err.textContent = '指定した列がデータにありません。列の数とデータの列数を確認してください。'; return; }
    const trimKey = document.getElementById('trimkey').checked;
    const noCase = document.getElementById('nocase').checked;
    const norm = v => { let k = String(v == null ? '' : v); if (trimKey) k = k.trim(); if (noCase) k = k.toLowerCase(); return k; };
    const seen = new Set(); const out = [];
    for (const r of body) {
      const key = ci < 0 ? r.map(norm).join('\u0001') : norm(r[ci]);
      if (!seen.has(key)) { seen.add(key); out.push(r); }
    }
    const result = head.concat(out);
    document.getElementById('stat').textContent =
      '元の件数 ' + body.length + ' 件 → 重複を除いて ' + out.length + ' 件（' + (body.length - out.length) + ' 件を削除）';
    document.getElementById('out').textContent = toCSV(result, delim);
    if (!suppressRepeatCount) countSuccessfulUse();
    document.getElementById('dl').onclick = () => download('deduped.csv', toCSV(result, delim));
    document.getElementById('copy').onclick = e => copyText(toCSV(result, delim), e.target);
  };
  document.getElementById('run').onclick = run;
  document.getElementById('copy').onclick = () => { document.getElementById('err').textContent = '先に「重複を削除する」を押して結果を作成してください。'; };
  document.getElementById('dl').onclick = () => { document.getElementById('err').textContent = '先に「重複を削除する」を押して結果を作成してください。'; };
  var sampleBtn = document.getElementById('sample');
  if (sampleBtn) sampleBtn.onclick = function () {
    document.getElementById('in').value = '名前,メールアドレス\n田中,tanaka@example.com\n佐藤,sato@example.com\n田中,tanaka@example.com\n鈴木,suzuki@example.com\n高橋,takahashi@example.com';
    suppressRepeatCount = true;
    try { run(); } finally { suppressRepeatCount = false; }
  };
  document.getElementById('file').onchange = e => readFile(e.target, t => document.getElementById('in').value = t);
  document.getElementById('colnum').onchange = e => {
    const v = e.target.value;
    document.getElementById('col').innerHTML =
      '<option value="all">行全体</option>' +
      Array.from({ length: parseInt(v, 10) || 0 }, (_, i) => '<option value="' + i + '">' + (i + 1) + '列目</option>').join('');
  };
}

// CSV⇔JSON変換
function initCsvJson() {
  const MAX_CHARS = 1000000;
  const MAX_ITEMS = 50000;
  let suppressRepeatCount = false;
  const countSuccessfulUse = () => {
    try {
      const count = (parseInt(sessionStorage.getItem('muse_repeat_csv-json'), 10) || 0) + 1;
      sessionStorage.setItem('muse_repeat_csv-json', String(count));
      if (count === 3) {
        try { if (typeof gtag === 'function') { gtag('event', 'repeat_use_3plus', { tool: 'csv-json', use_count: 3 }); } } catch (e) {}
      }
    } catch (e) {}
  };
  const overChars = text => text.length > MAX_CHARS ? '入力は' + MAX_CHARS.toLocaleString('ja-JP') + '文字以下で入力してください（現在 ' + text.length.toLocaleString('ja-JP') + '文字）。' : '';
  document.getElementById('file').onchange = e => readFile(e.target, t => document.getElementById('in').value = t);
  document.getElementById('dl').onclick = () => { document.getElementById('err').textContent = '先に「CSV → JSON」または「JSON → CSV」を押して結果を作成してください。'; };
  document.getElementById('copy').onclick = () => { document.getElementById('err').textContent = '先に「CSV → JSON」または「JSON → CSV」を押して結果を作成してください。'; };
  var sampleCsvBtn = document.getElementById('sampleCsv');
  if (sampleCsvBtn) sampleCsvBtn.onclick = function () {
    document.getElementById('in').value = '名前,年齢,会員\n田中,30,true\n佐藤,25,false\n鈴木,40,true';
    suppressRepeatCount = true;
    try { document.getElementById('toJson').click(); } finally { suppressRepeatCount = false; }
  };
  var sampleJsonBtn = document.getElementById('sampleJson');
  if (sampleJsonBtn) sampleJsonBtn.onclick = function () {
    document.getElementById('in').value = '[{"名前":"田中","年齢":30},{"名前":"佐藤","年齢":25}]';
    suppressRepeatCount = true;
    try { document.getElementById('toCsv').click(); } finally { suppressRepeatCount = false; }
  };
  const typed = v => {
    if (v === '') return '';
    if (/^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?$/.test(v)) return Number(v);
    if (v === 'true') return true;
    if (v === 'false') return false;
    if (v === 'null') return null;
    return v;
  };
  document.getElementById('toJson').onclick = () => {
    const err = document.getElementById('err'); err.textContent = '';
    const textIn = document.getElementById('in').value;
    if (!textIn.trim()) { err.textContent = 'CSVが入力されていません。'; return; }
    const oc = overChars(textIn); if (oc) { try{ if(typeof gtag==='function'){ gtag('event','limit_reached',{tool:'csv-json',limit_type:'chars',limit_value:MAX_CHARS,actual_value:textIn.length}); } }catch(e){} err.textContent = oc; return; }
    const delim = delimOf('delim');
    const rows = parseCSV(textIn, delim);
    if (rows.length < 1) { err.textContent = 'CSVが入力されていません。'; return; }
    if (rows.length < 2) { err.textContent = 'データ行がありません。見出しだけでなく、データ行も入力してください。'; return; }
    if (rows.length - 1 > MAX_ITEMS) { try{ if(typeof gtag==='function'){ gtag('event','limit_reached',{tool:'csv-json',limit_type:'rows',limit_value:MAX_ITEMS,actual_value:rows.length-1}); } }catch(e){} err.textContent = 'データ行は' + MAX_ITEMS.toLocaleString('ja-JP') + '行以下で入力してください（現在 ' + (rows.length - 1).toLocaleString('ja-JP') + '行）。'; return; }
    const useTypes = document.getElementById('types').checked;
    const head = rows[0];
    const objs = rows.slice(1).map(r => { const o = {}; head.forEach((h, i) => o[h] = useTypes ? typed(r[i] ?? '') : (r[i] ?? '')); return o; });
    const text = JSON.stringify(objs, null, 2);
    document.getElementById('out').textContent = text;
    if (!suppressRepeatCount) countSuccessfulUse();
    document.getElementById('dl').onclick = () => download('converted.json', text, false);
    document.getElementById('copy').onclick = e => copyText(text, e.target);
  };
  document.getElementById('toCsv').onclick = () => {
    const err = document.getElementById('err'); err.textContent = '';
    const textIn = document.getElementById('in').value;
    if (!textIn.trim()) { err.textContent = 'JSONが入力されていません。'; return; }
    const oc = overChars(textIn); if (oc) { try{ if(typeof gtag==='function'){ gtag('event','limit_reached',{tool:'csv-json',limit_type:'chars',limit_value:MAX_CHARS,actual_value:textIn.length}); } }catch(e){} err.textContent = oc; return; }
    let data;
    try { data = JSON.parse(textIn); }
    catch (e) { err.textContent = 'JSONとして読み込めませんでした：' + e.message; return; }
    if (!Array.isArray(data) || !data.length || !data.every(o => o && typeof o === 'object' && !Array.isArray(o))) {
      err.textContent = 'オブジェクトの配列（[{...}, {...}]）を入力してください。'; return;
    }
    if (data.length > MAX_ITEMS) { try{ if(typeof gtag==='function'){ gtag('event','limit_reached',{tool:'csv-json',limit_type:'items',limit_value:MAX_ITEMS,actual_value:data.length}); } }catch(e){} err.textContent = '件数は' + MAX_ITEMS.toLocaleString('ja-JP') + '件以下で入力してください（現在 ' + data.length.toLocaleString('ja-JP') + '件）。'; return; }
    const delim = delimOf('delim');
    const keys = [...new Set(data.flatMap(o => Object.keys(o)))];
    const rows = [keys].concat(data.map(o => keys.map(k => o[k] == null ? '' : (typeof o[k] === 'object' ? JSON.stringify(o[k]) : o[k]))));
    const text = toCSV(rows, delim);
    document.getElementById('out').textContent = text;
    if (!suppressRepeatCount) countSuccessfulUse();
    document.getElementById('dl').onclick = () => download('converted.csv', text);
    document.getElementById('copy').onclick = e => copyText(text, e.target);
  };
}

// JSON整形
function sortKeysDeep(v) {
  if (Array.isArray(v)) return v.map(sortKeysDeep);
  if (v && typeof v === 'object') {
    const o = {};
    Object.keys(v).sort().forEach(k => { o[k] = sortKeysDeep(v[k]); });
    return o;
  }
  return v;
}
function jsonErrPos(input, e) {
  const m = /position\s+(\d+)/i.exec(e.message || '');
  if (!m) return '';
  const pos = parseInt(m[1], 10);
  const upto = String(input).slice(0, pos);
  const line = upto.split('\n').length;
  const col = pos - upto.lastIndexOf('\n');
  return '（' + line + '行目・' + col + '文字目あたり）';
}
function initJsonFormat() {
  const MAX = 1000000;
  const countSuccessfulUse = () => {
    try {
      const count = (parseInt(sessionStorage.getItem('muse_repeat_json-format'), 10) || 0) + 1;
      sessionStorage.setItem('muse_repeat_json-format', String(count));
      if (count === 3) {
        try { if (typeof gtag === 'function') { gtag('event', 'repeat_use_3plus', { tool: 'json-format', use_count: 3 }); } } catch (e) {}
      }
    } catch (e) {}
  };
  const preRunMsg = '先に「整形する」または「圧縮する」を押してください。';
  const sampleBtn = document.getElementById('sample');
  if (sampleBtn) sampleBtn.onclick = () => { document.getElementById('in').value = '{"name":"山田太郎","age":30,"skills":["JavaScript","Python"],"address":{"city":"東京","zip":"100-0001"}}'; };
  const clearResult = () => { document.getElementById('out').textContent = ''; document.getElementById('stat').textContent = ''; };
  const checkInput = raw => {
    const err = document.getElementById('err');
    if (!raw.trim()) { err.textContent = 'JSONを入力してください。'; clearResult(); return false; }
    if (raw.length > MAX) { try{ if(typeof gtag==='function'){ gtag('event','limit_reached',{tool:'json-format',limit_type:'chars',limit_value:MAX,actual_value:raw.length}); } }catch(e){} err.textContent = '入力は' + MAX.toLocaleString('ja-JP') + '文字以下で入力してください（現在 ' + raw.length.toLocaleString('ja-JP') + '文字）。'; clearResult(); return false; }
    return true;
  };
  const preRun = () => { document.getElementById('stat').textContent = preRunMsg; };
  document.getElementById('dl').onclick = preRun;
  document.getElementById('copy').onclick = preRun;
  const parse = () => JSON.parse(document.getElementById('in').value);
  const run = () => {
    const err = document.getElementById('err'); err.textContent = '';
    const raw = document.getElementById('in').value;
    if (!checkInput(raw)) return;
    let data;
    try { data = parse(); }
    catch (e) { err.textContent = 'JSONとして読み込めませんでした：' + e.message + jsonErrPos(document.getElementById('in').value, e); clearResult(); return; }
    if (document.getElementById('sortkeys').checked) data = sortKeysDeep(data);
    const indent = parseInt(document.getElementById('indent').value, 10);
    const text = JSON.stringify(data, null, indent);
    document.getElementById('stat').textContent = '正しいJSONです（' + text.length + ' 文字）';
    document.getElementById('out').textContent = text;
    countSuccessfulUse();
    document.getElementById('dl').onclick = () => download('formatted.json', text, false);
    document.getElementById('copy').onclick = ev => copyText(text, ev.target);
  };
  document.getElementById('run').onclick = run;
  document.getElementById('mini').onclick = () => {
    const err = document.getElementById('err'); err.textContent = '';
    const raw = document.getElementById('in').value;
    if (!checkInput(raw)) return;
    try {
      let data = parse();
      if (document.getElementById('sortkeys').checked) data = sortKeysDeep(data);
      const text = JSON.stringify(data);
      if (document.getElementById('stat').textContent === preRunMsg) document.getElementById('stat').textContent = '';
      document.getElementById('out').textContent = text;
      countSuccessfulUse();
      document.getElementById('dl').onclick = () => download('minified.json', text, false);
      document.getElementById('copy').onclick = ev => copyText(text, ev.target);
    } catch (e) { err.textContent = 'JSONとして読み込めませんでした：' + e.message + jsonErrPos(document.getElementById('in').value, e); clearResult(); }
  };
}

// 行の重複削除・並べ替え
function initLines() {
  const countSuccessfulUse = () => {
    try {
      const count = (parseInt(sessionStorage.getItem('muse_repeat_lines'), 10) || 0) + 1;
      sessionStorage.setItem('muse_repeat_lines', String(count));
      if (count === 3) {
        try { if (typeof gtag === 'function') { gtag('event', 'repeat_use_3plus', { tool: 'lines', use_count: 3 }); } } catch (e) {}
      }
    } catch (e) {}
  };
  const sampleBtn = document.getElementById('sample');
  if (sampleBtn) sampleBtn.onclick = () => { document.getElementById('in').value = 'りんご\nバナナ\nりんご\n\nみかん\nバナナ\nぶどう'; };
  const statEl = document.getElementById('stat');
  const preRunMsg = () => { statEl.textContent = '先に「整形する」を押してください。'; };
  document.getElementById('dl').onclick = preRunMsg;
  document.getElementById('copy').onclick = preRunMsg;
  document.getElementById('run').onclick = () => {
    const raw = document.getElementById('in').value;
    if (raw.trim() === '') { statEl.textContent = 'テキストが入力されていません。'; document.getElementById('out').textContent = ''; return; }
    if (raw.length > 1000000) { try{ if(typeof gtag==='function'){ gtag('event','limit_reached',{tool:'lines',limit_type:'chars',limit_value:1000000,actual_value:raw.length}); } }catch(e){} statEl.textContent = '入力が上限（1,000,000文字）を超えています（現在 ' + raw.length.toLocaleString('ja-JP') + '文字）。文字数を減らしてから整形してください。'; return; }
    let lines = raw.split(/\r?\n/);
    const before = lines.length;
    if (before > 50000) { try{ if(typeof gtag==='function'){ gtag('event','limit_reached',{tool:'lines',limit_type:'rows',limit_value:50000,actual_value:before}); } }catch(e){} statEl.textContent = '行数が上限（50,000行）を超えています（現在 ' + before.toLocaleString('ja-JP') + '行）。行数を減らしてから整形してください。'; return; }
    if (document.getElementById('trim').checked) lines = lines.map(s => s.trim());
    if (document.getElementById('noempty').checked) lines = lines.filter(s => s !== '');
    if (document.getElementById('dedupe').checked) lines = [...new Set(lines)];
    const sort = document.getElementById('sort').value;
    if (sort === 'asc') lines.sort((a, b) => a.localeCompare(b, 'ja'));
    if (sort === 'desc') lines.sort((a, b) => b.localeCompare(a, 'ja'));
    if (sort === 'numasc') lines.sort((a, b) => (parseFloat(a) || 0) - (parseFloat(b) || 0));
    if (sort === 'numdesc') lines.sort((a, b) => (parseFloat(b) || 0) - (parseFloat(a) || 0));
    if (sort === 'reverse') lines.reverse();
    const text = lines.join('\n');
    document.getElementById('stat').textContent = '元の行数 ' + before + ' 行 → ' + lines.length + ' 行' + (lines.length === 0 ? '（結果は空です）' : '');
    document.getElementById('out').textContent = text;
    countSuccessfulUse();
    document.getElementById('dl').onclick = () => download('lines.txt', text);
    document.getElementById('copy').onclick = e => copyText(text, e.target);
  };
}
