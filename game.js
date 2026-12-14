'use strict';
const $ = id => document.getElementById(id);
const canvas = $('ticket');
const ctx = canvas.getContext('2d');
const ink = '#191527';
const palette = [
  ['紫','#bfa2ff'],['ピンク','#ff9dce'],['赤','#ff656f'],['オレンジ','#ffab65'],
  ['黄','#ffe679'],['緑','#82e8b0'],['青','#87beff'],['白','#fffaf2']
];
const ms = 86400000;
const dayISO = n => new Date(n*ms).toISOString().slice(0,10);
function today() {
  const now = new Date();
  return Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/ms;
}
const dates = [dayISO(today()+30),dayISO(today()-99)];
const names = ['',''];
let index = 0, mode = 0, lastDay = today(), shareText;
const choices = [...document.querySelectorAll('#modes button')];

function text(value,x,y,size,weight=800,align='left',max=1300) {
  ctx.textAlign = align;
  ctx.font = weight + ' ' + size + 'px "Helvetica Neue",Arial,"Hiragino Sans","Yu Gothic",sans-serif';
  ctx.fillText(value,x,y,max);
}
function sparkle(x,y,r) {
  ctx.beginPath();
  ctx.moveTo(x,y-r);
  for (const [sx,sy] of [[1,0],[0,1],[-1,0],[0,-1]]) ctx.quadraticCurveTo(x,y,x+sx*r,y+sy*r);
  ctx.fill();
}

function render(name,day,count) {
  const color = palette[index][1];
  ctx.clearRect(0,0,1500,960);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(0,0,1500,960,48);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.rect(0,0,1500,960);
  ctx.clip();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0,143);
  ctx.lineTo(1500,143);
  ctx.stroke();
  ctx.fillStyle = ink;
  sparkle(95,74,46);
  text('FAN  CLUB    /    ' + (mode ? 'ANNIVERSARY' : 'COUNTDOWN'),167,91,46);
  text('✶   記念用・入場不可',1431,91,36,800,'right');
  text(name,73,285,94,900,'left',1290);
  text(mode ? 'を推し始めて' : 'まであと',79,367,54);
  text(count,55,700,390,900,'left',715);
  const unitX = 80 + Math.min(ctx.measureText(String(count)).width,715);
  text(mode ? '日目' : '日',unitX,689,90,900);
  ctx.save();
  ctx.translate(1209,526);
  ctx.rotate(-.5);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 5;
  for (let r=0;r<4;r++) {
    ctx.beginPath();
    ctx.ellipse(0,0,246-r*18,82-r*10,0,0,2*Math.PI);
    ctx.stroke();
  }
  ctx.rotate(.22);
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.moveTo(0,147);
  ctx.bezierCurveTo(-27,120,-207,-7,-122,-101);
  ctx.bezierCurveTo(-96,-131,-35,-115,0,-73);
  ctx.bezierCurveTo(44,-122,91,-119,120,-100);
  ctx.bezierCurveTo(205,-6,35,114,0,147);
  ctx.fill();
  ctx.fillStyle = color;
  sparkle(43,-27,45);
  ctx.restore();
  ctx.fillStyle = ink;
  sparkle(1044,397,55);
  sparkle(1399,630,46);
  ctx.setLineDash([16,16]);
  ctx.beginPath();
  ctx.moveTo(0,775);
  ctx.lineTo(1500,775);
  ctx.stroke();
  ctx.setLineDash([]);
  text(mode ? 'SINCE' : 'DATE',78,892,47);
  const weekday = ['SUN','MON','TUE','WED','THU','FRI','SAT'][new Date(day).getUTCDay()];
  text(day.replaceAll('-','.') + '   ' + weekday,1424,901,83,900,'right');
  ctx.restore();
  ctx.globalCompositeOperation='destination-out';
  for (const x of [0,1500]) {
    ctx.beginPath();
    ctx.arc(x,775,39,0,Math.PI*2);
    ctx.fill();
  }
  ctx.globalCompositeOperation='source-over';
}

function update() {
  lastDay = today();
  const target = $('date').value;
  const amount = Date.parse(target)/ms - lastDay;
  const valid = /^\d{4}-\d\d-\d\d$/.test(target) && (mode ? amount <= 0 : amount >= 0);
  $('save').disabled = $('share').disabled = !valid;
  $('message').textContent = '';
  document.querySelector('textarea').hidden = true;
  if (!valid) {
    $('summary').textContent = mode ? '今日以前の日付を選んでください。' : '今日以降の日付を選んでください。';
    canvas.hidden = true;
    return;
  }
  canvas.hidden = false;
  dates[mode] = target;
  names[mode] = $('name').value;
  const name = names[mode].trim() || $('name').placeholder;
  const count = mode ? 1-amount : amount;
  const description = name + (mode ? 'を推し始めて' + count + '日目' : 'まであと' + count + '日');
  $('summary').textContent = description + (mode ? '（初日を含む）' : '');
  canvas.setAttribute('aria-label',description + '、' + target + 'の記念チケット');
  shareText = description + '！ ' + target.replaceAll('-','.') + '\n#推しまで何日';
  render(name,target,count);
}
function setMode(n) {
  mode = n;
  choices.forEach((b,i) => b.setAttribute('aria-pressed',i===n));
  $('nameLabel').textContent = mode ? '推しの名前' : 'イベント名';
  $('name').placeholder = mode ? '推し' : '次のライブ';
  $('name').value = names[mode];
  $('dateLabel').textContent = mode ? '推し始めた日' : 'イベントの日';
  $('date').min = mode ? '0001-01-01' : dayISO(today());
  $('date').max = mode ? dayISO(today()) : '9999-12-31';
  $('date').value = dates[mode];
  update();
}
palette.forEach(([label,color],i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.style.backgroundColor = color;
  b.setAttribute('aria-label',label);
  b.setAttribute('aria-pressed',index===i);
  b.onclick = () => {
    index = i;
    [...$('colors').children].forEach((button,j) => button.setAttribute('aria-pressed',i===j));
    document.documentElement.style.setProperty('--tint',color);
    update();
  };
  $('colors').append(b);
});
choices.forEach((b,i) => b.onclick = () => setMode(i));
document.querySelector('form').oninput = update;
document.querySelector('form').onsubmit = e => {
  e.preventDefault();
  update();
  if ($('save').disabled) return;
  const a = document.createElement('a');
  a.download = 'fan-ticket-' + dates[mode] + '.png';
  a.href = canvas.toDataURL('image/png');
  a.click();
};
$('share').textContent = navigator.share ? 'シェア' : '文をコピー';
$('share').onclick = async () => {
  update();
  if ($('share').disabled) return;
  const url = location.href.split(/[?#]/)[0];
  if (navigator.share) {
    try { await navigator.share({title:'推しまで何日？',text:shareText,url}); return; }
    catch (e) { if (e.name==='AbortError') return; }
  }
  const text = shareText + '\n' + url;
  try {
    await navigator.clipboard.writeText(text);
    $('message').textContent = '日数とリンクをコピーしました。';
  } catch {
    $('message').textContent = '下の文を選択してコピーしてください。';
    const field = document.querySelector('textarea');
    field.hidden = false;
    field.value = text;
    field.select();
  }
};
function refreshDate() {
  if (lastDay === today()) return;
  if (mode) $('date').max = dayISO(today());
  else $('date').min = dayISO(today());
  update();
}
setInterval(refreshDate,30000);
window.addEventListener('focus',refreshDate);
setMode(0);
