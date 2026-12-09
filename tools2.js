// 計算系ツール（tools2.js）
function fmt(n){ return n.toLocaleString('ja-JP'); }

function initTax(){
  var price=document.getElementById('price'), rate=document.getElementById('rate'),
      mode=document.getElementById('mode'), round=document.getElementById('round'), out=document.getElementById('out');
  function R(x){
    if(round.value==='round') return Math.round(x);
    if(round.value==='ceil') return Math.ceil(x-1e-9);
    return Math.floor(x+1e-9);
  }
  var MAX_PRICE=999999999999, lastText='';
  function calc(){
    var copyMsg=document.getElementById('copymsg');
    if(copyMsg) copyMsg.textContent='';
    if(price.value===''){ lastText=''; out.innerHTML='金額を入力してください。'; return; }
    var p=parseFloat(price.value);
    if(isNaN(p)){ lastText=''; out.innerHTML='金額は数値で入力してください。'; return; }
    if(p<0){ lastText=''; out.innerHTML='金額は0以上で入力してください。'; return; }
    if(p>MAX_PRICE){ lastText=''; out.innerHTML='金額は999,999,999,999円以下で入力してください。'; return; }
    var r=parseFloat(rate.value)/100;
    if(mode.value==='excl'){
      var tax=R(p*r), incl=p+tax;
      lastText='税込価格：'+fmt(incl)+'円（うち消費税 '+fmt(tax)+'円）';
      out.innerHTML='税込価格：<b>'+fmt(incl)+'円</b>（うち消費税 '+fmt(tax)+'円）';
    }else{
      var excl=R(p/(1+r)), tax2=p-excl;
      lastText='税抜価格：'+fmt(excl)+'円（うち消費税 '+fmt(tax2)+'円）';
      out.innerHTML='税抜価格：<b>'+fmt(excl)+'円</b>（うち消費税 '+fmt(tax2)+'円）';
    }
  }
  [price,rate,mode,round].forEach(function(el){ el.addEventListener('input',calc); el.addEventListener('change',calc); });
  var lastCountedTuple='';
  function countSuccessfulUse(){
    try {
      var count=(parseInt(sessionStorage.getItem('muse_repeat_tax'),10)||0)+1;
      sessionStorage.setItem('muse_repeat_tax',String(count));
      if(count===3){
        try { if(typeof gtag==='function'){ gtag('event','repeat_use_3plus',{tool:'tax',use_count:3}); } } catch(e) {}
      }
    } catch(e) {}
  }
  [price,rate,mode,round].forEach(function(el){ el.addEventListener('change',function(){
    if(!lastText) return;
    var tuple=price.value+'|'+rate.value+'|'+mode.value+'|'+round.value;
    if(tuple===lastCountedTuple) return;
    lastCountedTuple=tuple;
    countSuccessfulUse();
  }); });
  var sampleBtn=document.getElementById('sample');
  if(sampleBtn) sampleBtn.onclick=function(){ price.value='1980'; rate.value='10'; mode.value='excl'; round.value='floor'; calc(); };
  var copyBtn=document.getElementById('copy');
  if(copyBtn) copyBtn.onclick=function(){
    var copyMsg=document.getElementById('copymsg');
    if(!lastText){ if(copyMsg) copyMsg.textContent='コピーできる結果がありません。先に金額を入力してください。'; return; }
    function done(){ if(copyMsg) copyMsg.textContent='コピーしました。'; }
    if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(lastText).then(done,function(){ fallback(); }); }else{ fallback(); }
    function fallback(){ var ta=document.createElement('textarea'); ta.value=lastText; document.body.appendChild(ta); ta.select(); try{ document.execCommand('copy'); done(); }catch(e){ if(copyMsg) copyMsg.textContent='コピーできませんでした。結果を長押し／選択してコピーしてください。'; } document.body.removeChild(ta); }
  };
}

function initDiscount(){
  var price=document.getElementById('price'), pct=document.getElementById('pct'), out=document.getElementById('out');
  var MAX_PRICE=999999999999, lastText='';
  function calc(){
    var copyMsg=document.getElementById('copymsg');
    if(copyMsg) copyMsg.textContent='';
    if(price.value===''){ lastText=''; out.innerHTML='元の価格を入力してください。'; return; }
    var p=parseFloat(price.value);
    if(isNaN(p)){ lastText=''; out.innerHTML='元の価格は数値で入力してください。'; return; }
    if(p<0){ lastText=''; out.innerHTML='元の価格は0以上で入力してください。'; return; }
    if(p>MAX_PRICE){ lastText=''; out.innerHTML='元の価格は999,999,999,999円以下で入力してください。'; return; }
    if(pct.value===''){ lastText=''; out.innerHTML='割引率を入力してください。'; return; }
    var d=parseFloat(pct.value);
    if(isNaN(d)){ lastText=''; out.innerHTML='割引率は数値で入力してください。'; return; }
    if(d<0){ lastText=''; out.innerHTML='割引率は0%以上で入力してください。'; return; }
    if(d>100){ lastText=''; out.innerHTML='割引率は100%以下で入力してください。'; return; }
    var off=Math.round(p*d/100), final=p-off;
    lastText='割引後の価格：'+fmt(final)+'円（'+fmt(off)+'円引き）';
    out.innerHTML='割引後の価格：<b>'+fmt(final)+'円</b>（'+fmt(off)+'円引き）';
  }
  document.querySelectorAll('[data-pct]').forEach(function(b){
    b.addEventListener('click',function(){ pct.value=b.getAttribute('data-pct'); calc(); });
  });
  [price,pct].forEach(function(el){ el.addEventListener('input',calc); el.addEventListener('change',calc); });
  var lastCountedTuple='';
  function countSuccessfulUse(){
    try {
      var count=(parseInt(sessionStorage.getItem('muse_repeat_discount'),10)||0)+1;
      sessionStorage.setItem('muse_repeat_discount',String(count));
      if(count===3){
        try { if(typeof gtag==='function'){ gtag('event','repeat_use_3plus',{tool:'discount',use_count:3}); } } catch(e) {}
      }
    } catch(e) {}
  }
  [price,pct].forEach(function(el){ el.addEventListener('change',function(){
    if(!lastText) return;
    var tuple=price.value+'|'+pct.value;
    if(tuple===lastCountedTuple) return;
    lastCountedTuple=tuple;
    countSuccessfulUse();
  }); });
  var sampleBtn=document.getElementById('sample');
  if(sampleBtn) sampleBtn.onclick=function(){ price.value='5000'; pct.value='20'; calc(); };
  var copyBtn=document.getElementById('copy');
  if(copyBtn) copyBtn.onclick=function(){
    var copyMsg=document.getElementById('copymsg');
    if(!lastText){ if(copyMsg) copyMsg.textContent='コピーできる結果がありません。先に元の価格と割引率を入力してください。'; return; }
    function done(){ if(copyMsg) copyMsg.textContent='コピーしました。'; }
    if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(lastText).then(done,function(){ fallback(); }); }else{ fallback(); }
    function fallback(){ var ta=document.createElement('textarea'); ta.value=lastText; document.body.appendChild(ta); ta.select(); try{ document.execCommand('copy'); done(); }catch(e){ if(copyMsg) copyMsg.textContent='コピーできませんでした。結果を長押し／選択してコピーしてください。'; } document.body.removeChild(ta); }
  };
}

function initAge(){
  var birth=document.getElementById('birth'), asof=document.getElementById('asof'), out=document.getElementById('out');
  var today=new Date(); asof.value=today.toISOString().slice(0,10);
  var MIN_DATE='1900-01-01', MAX_DATE='2100-12-31', lastText='';
  function calc(){
    var copyMsg=document.getElementById('copymsg');
    if(copyMsg) copyMsg.textContent='';
    if(!birth.value){ lastText=''; out.innerHTML='生年月日を入力してください。'; return; }
    if(!asof.value){ lastText=''; out.innerHTML='基準日を入力してください。'; return; }
    var b=new Date(birth.value+'T00:00:00'), a=new Date(asof.value+'T00:00:00');
    if(isNaN(b.getTime())){ lastText=''; out.innerHTML='生年月日は日付で入力してください。'; return; }
    if(isNaN(a.getTime())){ lastText=''; out.innerHTML='基準日は日付で入力してください。'; return; }
    if(birth.value<MIN_DATE){ lastText=''; out.innerHTML='生年月日は1900年1月1日以降で入力してください。'; return; }
    if(birth.value>MAX_DATE||asof.value>MAX_DATE){ lastText=''; out.innerHTML='日付は2100年12月31日までで入力してください。'; return; }
    if(b>a){ lastText=''; out.innerHTML='生年月日は基準日以前の日付で入力してください。'; return; }
    var age=a.getFullYear()-b.getFullYear();
    var md=(a.getMonth()-b.getMonth())||(a.getDate()-b.getDate());
    if(md<0) age--;
    var next=new Date(a.getFullYear(), b.getMonth(), b.getDate());
    if(next<a) next=new Date(a.getFullYear()+1, b.getMonth(), b.getDate());
    var days=Math.round((next-a)/86400000);
    var total=Math.round((a-b)/86400000);
    lastText='満年齢：'+age+'歳（次の誕生日まであと '+days+' 日）／生まれてから：'+fmt(total)+'日';
    out.innerHTML='満年齢：<b>'+age+'歳</b>（次の誕生日まであと '+days+' 日）<br>生まれてから：<b>'+fmt(total)+'日</b>';
  }
  [birth,asof].forEach(function(el){ el.addEventListener('input',calc); el.addEventListener('change',calc); });
  var lastCountedTuple='';
  function countSuccessfulUse(){
    try {
      var count=(parseInt(sessionStorage.getItem('muse_repeat_age'),10)||0)+1;
      sessionStorage.setItem('muse_repeat_age',String(count));
      if(count===3){
        try { if(typeof gtag==='function'){ gtag('event','repeat_use_3plus',{tool:'age',use_count:3}); } } catch(e) {}
      }
    } catch(e) {}
  }
  [birth,asof].forEach(function(el){ el.addEventListener('change',function(){
    if(!lastText) return;
    var tuple=birth.value+'|'+asof.value;
    if(tuple===lastCountedTuple) return;
    lastCountedTuple=tuple;
    countSuccessfulUse();
  }); });
  var sampleBtn=document.getElementById('sample');
  if(sampleBtn) sampleBtn.onclick=function(){ birth.value='1990-04-15'; asof.value='2026-12-03'; calc(); };
  var copyBtn=document.getElementById('copy');
  if(copyBtn) copyBtn.onclick=function(){
    var copyMsg=document.getElementById('copymsg');
    if(!lastText){ if(copyMsg) copyMsg.textContent='コピーできる結果がありません。先に生年月日と基準日を入力してください。'; return; }
    function done(){ if(copyMsg) copyMsg.textContent='コピーしました。'; }
    if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(lastText).then(done,function(){ fallback(); }); }else{ fallback(); }
    function fallback(){ var ta=document.createElement('textarea'); ta.value=lastText; document.body.appendChild(ta); ta.select(); try{ document.execCommand('copy'); done(); }catch(e){ if(copyMsg) copyMsg.textContent='コピーできませんでした。結果を長押し／選択してコピーしてください。'; } document.body.removeChild(ta); }
  };
}

// 日本の祝日（祝日法ベースで算出。振替休日・国民の休日を含む。1980〜2099年が対象）
var _holidayCache={};
function jpHolidays(year){
  if(_holidayCache[year]) return _holidayCache[year];
  var set={};
  function key(m,d){ return m+'/'+d; }
  function add(m,d){ set[key(m,d)]=true; }
  function nthMonday(m,n){ var dt=new Date(year,m-1,1); var off=(8-dt.getDay())%7; return 1+off+(n-1)*7; }
  // 固定日
  add(1,1); add(2,11); add(2,23); add(4,29); add(5,3); add(5,4); add(5,5);
  add(8,11); add(11,3); add(11,23);
  // ハッピーマンデー
  add(1,nthMonday(1,2)); add(7,nthMonday(7,3)); add(9,nthMonday(9,3)); add(10,nthMonday(10,2));
  // 春分・秋分（近似式、1980〜2099年）
  var t=year-1980;
  add(3, Math.floor(20.8431+0.242194*t)-Math.floor(t/4));
  add(9, Math.floor(23.2488+0.242194*t)-Math.floor(t/4));
  // 振替休日（祝日が日曜なら、祝日でない最も近い後日）
  var base=Object.keys(set).map(function(k){ var p=k.split('/'); return new Date(year, +p[0]-1, +p[1]); });
  base.forEach(function(dt){
    if(dt.getDay()===0){
      var nx=new Date(dt);
      do { nx.setDate(nx.getDate()+1); } while(set[key(nx.getMonth()+1, nx.getDate())]);
      add(nx.getMonth()+1, nx.getDate());
    }
  });
  // 国民の休日（平日が祝日に挟まれた場合）
  for(var m=1;m<=12;m++){
    var dim=new Date(year,m,0).getDate();
    for(var d=2;d<dim;d++){
      if(set[key(m,d)]) continue;
      var dow=new Date(year,m-1,d).getDay();
      if(dow===0||dow===6) continue;
      if(set[key(m,d-1)] && set[key(m,d+1)]) add(m,d);
    }
  }
  _holidayCache[year]=set;
  return set;
}
function isBizDay(dt){
  var dow=dt.getDay();
  if(dow===0||dow===6) return false;
  return !jpHolidays(dt.getFullYear())[(dt.getMonth()+1)+'/'+dt.getDate()];
}
var WDAYS=['日','月','火','水','木','金','土'];
function fmtDate(dt){
  return dt.getFullYear()+'年'+(dt.getMonth()+1)+'月'+dt.getDate()+'日（'+WDAYS[dt.getDay()]+'）';
}

function initDays(){
  var a=document.getElementById('a'), b=document.getElementById('b'), out1=document.getElementById('out1'),
      base=document.getElementById('base'), n=document.getElementById('n'), biz=document.getElementById('biz'), out2=document.getElementById('out2');
  var MIN_DATE='1900-01-01', MAX_DATE='2100-12-31', MAX_N=36500, lastText1='', lastText2='';
  function copyText(text,msgEl,emptyMsg){
    if(!text){ if(msgEl) msgEl.textContent=emptyMsg; return; }
    function done(){ if(msgEl) msgEl.textContent='コピーしました。'; }
    if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(done,function(){ fallback(); }); }else{ fallback(); }
    function fallback(){ var ta=document.createElement('textarea'); ta.value=text; document.body.appendChild(ta); ta.select(); try{ document.execCommand('copy'); done(); }catch(e){ if(msgEl) msgEl.textContent='コピーできませんでした。結果を長押し／選択してコピーしてください。'; } document.body.removeChild(ta); }
  }
  function calc1(){
    var copyMsg=document.getElementById('copymsg1');
    if(copyMsg) copyMsg.textContent='';
    if(!a.value){ lastText1=''; out1.innerHTML='日付1を入力してください。'; return; }
    if(!b.value){ lastText1=''; out1.innerHTML='日付2を入力してください。'; return; }
    var da=new Date(a.value+'T00:00:00'), db=new Date(b.value+'T00:00:00');
    if(isNaN(da.getTime())){ lastText1=''; out1.innerHTML='日付1は日付で入力してください。'; return; }
    if(isNaN(db.getTime())){ lastText1=''; out1.innerHTML='日付2は日付で入力してください。'; return; }
    if(a.value<MIN_DATE||b.value<MIN_DATE){ lastText1=''; out1.innerHTML='日付は1900年1月1日以降で入力してください。'; return; }
    if(a.value>MAX_DATE||b.value>MAX_DATE){ lastText1=''; out1.innerHTML='日付は2100年12月31日までで入力してください。'; return; }
    var d=Math.round((db-da)/86400000);
    var lo=da<=db?da:db, hi=da<=db?db:da;
    var bizCount=0, cur=new Date(lo);
    while(cur<=hi){ if(isBizDay(cur)) bizCount++; cur.setDate(cur.getDate()+1); }
    lastText1='日数の差：'+fmt(Math.abs(d))+'日'+(d<0?'（2つ目の日付が前）':'')+'／その間の営業日：'+fmt(bizCount)+'日';
    out1.innerHTML='日数の差：<b>'+fmt(Math.abs(d))+'日</b>'+(d<0?'（2つ目の日付が前）':'')+
      '<br>その間の営業日（土日・祝日を除く、両端を含む）：<b>'+fmt(bizCount)+'日</b>';
  }
  function calc2(){
    var copyMsg=document.getElementById('copymsg2');
    if(copyMsg) copyMsg.textContent='';
    if(!base.value){ lastText2=''; out2.innerHTML='基準日を入力してください。'; return; }
    if(n.value===''){ lastText2=''; out2.innerHTML='日数を入力してください。'; return; }
    var d=new Date(base.value+'T00:00:00');
    if(isNaN(d.getTime())){ lastText2=''; out2.innerHTML='基準日は日付で入力してください。'; return; }
    if(base.value<MIN_DATE){ lastText2=''; out2.innerHTML='基準日は1900年1月1日以降で入力してください。'; return; }
    if(base.value>MAX_DATE){ lastText2=''; out2.innerHTML='基準日は2100年12月31日までで入力してください。'; return; }
    var num=parseInt(n.value,10);
    if(isNaN(num)){ lastText2=''; out2.innerHTML='日数は数値で入力してください。'; return; }
    if(num<-MAX_N||num>MAX_N){ lastText2=''; out2.innerHTML='日数は-36,500から36,500の範囲で入力してください。'; return; }
    if(biz.checked && num!==0){
      var step=num>0?1:-1, left=Math.abs(num);
      while(left>0){ d.setDate(d.getDate()+step); if(isBizDay(d)) left--; }
    }else{
      d.setDate(d.getDate()+num);
    }
    var resStr=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);
    if(resStr<MIN_DATE||resStr>MAX_DATE){ lastText2=''; out2.innerHTML='計算結果が1900年1月1日から2100年12月31日の範囲を超えます。'; return; }
    lastText2='計算結果：'+fmtDate(d)+(biz.checked?'（営業日計算）':'');
    out2.innerHTML='計算結果：<b>'+fmtDate(d)+'</b>'+(biz.checked?'（営業日計算）':'');
  }
  [a,b].forEach(function(el){ el.addEventListener('change',calc1); el.addEventListener('input',calc1); });
  [base,n,biz].forEach(function(el){ el.addEventListener('change',calc2); el.addEventListener('input',calc2); });
  var lastCountedTuple1='', lastCountedTuple2='';
  function countSuccessfulUse(){
    try {
      var count=(parseInt(sessionStorage.getItem('muse_repeat_days'),10)||0)+1;
      sessionStorage.setItem('muse_repeat_days',String(count));
      if(count===3){
        try { if(typeof gtag==='function'){ gtag('event','repeat_use_3plus',{tool:'days',use_count:3}); } } catch(e) {}
      }
    } catch(e) {}
  }
  [a,b].forEach(function(el){ el.addEventListener('change',function(){
    if(!lastText1) return;
    var tuple=a.value+'|'+b.value;
    if(tuple===lastCountedTuple1) return;
    lastCountedTuple1=tuple;
    countSuccessfulUse();
  }); });
  [base,n,biz].forEach(function(el){ el.addEventListener('change',function(){
    if(!lastText2) return;
    var tuple=base.value+'|'+n.value+'|'+(biz.checked?'1':'0');
    if(tuple===lastCountedTuple2) return;
    lastCountedTuple2=tuple;
    countSuccessfulUse();
  }); });
  var sample1=document.getElementById('sample1');
  if(sample1) sample1.onclick=function(){ a.value='2026-12-01'; b.value='2026-12-31'; calc1(); };
  var sample2=document.getElementById('sample2');
  if(sample2) sample2.onclick=function(){ base.value='2026-12-03'; n.value='30'; biz.checked=false; calc2(); };
  var copy1=document.getElementById('copy1');
  if(copy1) copy1.onclick=function(){ copyText(lastText1, document.getElementById('copymsg1'), 'コピーできる結果がありません。先に日付1と日付2を入力してください。'); };
  var copy2=document.getElementById('copy2');
  if(copy2) copy2.onclick=function(){ copyText(lastText2, document.getElementById('copymsg2'), 'コピーできる結果がありません。先に基準日と日数を入力してください。'); };
}

function initChars(){
  var ta=document.getElementById('in'), out=document.getElementById('out');
  var MAX_CHARS=100000, lastText='';
  function calc(){
    var copyMsg=document.getElementById('copymsg');
    if(copyMsg) copyMsg.textContent='';
    var t=ta.value;
    if(t===''){ lastText=''; out.innerHTML='テキストを入力してください。'; return; }
    var chars=[...t].length;
    if(chars>MAX_CHARS){ lastText=''; try{ if(typeof gtag==='function'){ gtag('event','limit_reached',{tool:'chars',limit_type:'chars',limit_value:MAX_CHARS,actual_value:chars}); } }catch(e){} out.innerHTML='テキストは100,000文字以下で入力してください（現在 '+fmt(chars)+'文字）。'; return; }
    var noSpace=[...t.replace(/\s/g,'')].length;
    var noNewline=[...t.replace(/\r\n|\r|\n/g,'')].length;
    var words=(t.match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g)||[]).length;
    var lines=t.split(/\r\n|\r|\n/).length;
    var bytes=new Blob([t]).size;
    var sheets=(noSpace/400).toFixed(1);
    lastText='文字数：'+fmt(chars)+'／空白を除く：'+fmt(noSpace)+'／改行を除く：'+fmt(noNewline)+'／単語数（英数字）：'+fmt(words)+'／行数：'+fmt(lines)+'／バイト数（UTF-8）：'+fmt(bytes)+'／原稿用紙（400字）：約'+sheets+'枚';
    out.innerHTML='文字数：<b>'+fmt(chars)+'</b>／空白を除く：<b>'+fmt(noSpace)+'</b>／改行を除く：<b>'+fmt(noNewline)+'</b>／単語数（英数字）：<b>'+fmt(words)+'</b>／行数：<b>'+fmt(lines)+'</b>／バイト数（UTF-8）：<b>'+fmt(bytes)+'</b>／原稿用紙（400字）：約<b>'+sheets+'</b>枚';
  }
  ta.addEventListener('input',calc);
  var lastCountedTuple='';
  function countSuccessfulUse(){
    try {
      var count=(parseInt(sessionStorage.getItem('muse_repeat_chars'),10)||0)+1;
      sessionStorage.setItem('muse_repeat_chars',String(count));
      if(count===3){
        try { if(typeof gtag==='function'){ gtag('event','repeat_use_3plus',{tool:'chars',use_count:3}); } } catch(e) {}
      }
    } catch(e) {}
  }
  ta.addEventListener('change',function(){
    if(!lastText) return;
    var tuple=ta.value;
    if(tuple===lastCountedTuple) return;
    lastCountedTuple=tuple;
    countSuccessfulUse();
  });
  var sampleBtn=document.getElementById('sample');
  if(sampleBtn) sampleBtn.onclick=function(){ ta.value='吾輩は猫である。名前はまだ無い。\nI am a cat. I have no name yet.'; calc(); };
  var copyBtn=document.getElementById('copy');
  if(copyBtn) copyBtn.onclick=function(){
    var copyMsg=document.getElementById('copymsg');
    if(!lastText){ if(copyMsg) copyMsg.textContent='コピーできる結果がありません。先にテキストを入力してください。'; return; }
    function done(){ if(copyMsg) copyMsg.textContent='コピーしました。'; }
    if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(lastText).then(done,function(){ fallback(); }); }else{ fallback(); }
    function fallback(){ var fb=document.createElement('textarea'); fb.value=lastText; document.body.appendChild(fb); fb.select(); try{ document.execCommand('copy'); done(); }catch(e){ if(copyMsg) copyMsg.textContent='コピーできませんでした。結果を長押し／選択してコピーしてください。'; } document.body.removeChild(fb); }
  };
}
