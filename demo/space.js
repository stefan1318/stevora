(() => {
'use strict';
const base = new URL('.',document.currentScript.src).href;
const art = key => base+'art/'+key+'.webp';
const esc = s => String(s??'').replace(/[<>"'&]/g,c=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[c]));
const shapes = {
 paw:'M5 10a2 2 0 1 1-4 0a2 2 0 1 1 4 0 M11 5a2 2 0 1 1-4 0a2 2 0 1 1 4 0 M17 5a2 2 0 1 1-4 0a2 2 0 1 1 4 0 M23 10a2 2 0 1 1-4 0a2 2 0 1 1 4 0 M12 11C9 11 3 19 7 21C9 22 10 20 12 20S15 22 17 21C21 19 15 11 12 11Z',

 language:'M2 12H22 M12 2C5 7 5 17 12 22C19 17 19 7 12 2 M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12',
 scenes:'M12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9Z',
 automations:'M3 5H18L15 2 M18 5 15 8 M21 19H6L9 16 M6 19 9 22 M3 9V15 M21 9V15',
 lock:'M5 10H19V21H5Z M8 10V7A4 4 0 1 1 16 7V10 M12 14V17',
 hub:'M4 10V4H10 M14 4H20V10 M20 14V20H14 M10 20H4V14 M8 12L12 8 16 12 12 16Z',
 assistant:'M12 2C11 9 9 11 2 12C9 13 11 15 12 22C13 15 15 13 22 12C15 11 13 9 12 2 M20 2V6 M18 4H22',
 energy:'M3 19H21 M6 16V11 M12 16V4 M18 16V8',
 settings:'M12 2L21 7V17L12 22 3 17V7Z M16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12',
 system:'M3 6H21V18H3Z M7 12H7.1 M11 12H11.1 M15 12H18 M6 21H18',
 account:'M16 7A4 4 0 1 1 8 7A4 4 0 1 1 16 7 M4 21Q4 14 12 14T20 21',
 ambient:'M2 12H6 M12 2V6 M18 12H22 M12 18V22 M16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12',
 collection:'M3 6H21 M3 12H21 M3 18H21',

 home:'M3 10 12 3 21 10V20H15V14H9V20H3Z',
 rooms:'M3 7 12 2 21 7 12 12Z M3 7V17L12 22 21 17V7 M12 12V22',
 devices:'M3 4H10V11H3Z M14 4H21V8H14Z M3 15H10V20H3Z M14 12H21V20H14Z',
 active:'M2 12H7L10 4 14 20 17 12H22',
 close:'M6 6 18 18 M6 18 18 6',right:'M9 5 16 12 9 19',left:'M15 5 8 12 15 19',
 power:'M12 2V11 M6.2 5.3A9 9 0 1 0 17.8 5.3',
 turn:'M8 3 4 7 8 11 M4 7H14A6 6 0 0 1 20 13 M16 21 20 17 16 13 M20 17H10A6 6 0 0 1 4 11',
 plus:'M4 12H20 M12 4V20',minus:'M4 12H20',more:'M5 8H12 M16 8H20 M4 16H8 M12 16H20 M12 8a2 2 0 1 0 4 0a2 2 0 1 0 -4 0 M8 16a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',
 bolt:'M14 2 4 14H11L10 22 20 9H13Z', light:'M9 18H15 M10 21H14 M9 15C9 12 5 12 5 8A7 7 0 0 1 19 8C19 12 15 12 15 15Z',
 climate:'M10 14V5A2 2 0 0 1 14 5V14A4 4 0 1 1 10 14 M12 16V10 M17 6H21 M17 10H19',
 speaker:'M4 9H8L13 5V19L8 15H4Z M16 8Q20 12 16 16 M19 5Q25 12 19 19',
 tv:'M2 5H22V17H2Z M8 21H16 M12 17V21',fan:'M12 10C5 3 16 -1 16 6Q16 10 12 10 M14 12C23 5 25 19 18 18Q14 17 14 12 M11 14C14 25 0 21 5 15Q7 13 11 14',
 search:'M18 10A7 7 0 1 1 4 10A7 7 0 1 1 18 10 M16 15L22 21'
};
const icon=k=>'<svg width="22" height="22" aria-hidden="true" viewBox="0 0 24 24"><path d="'+(shapes[k]||shapes.devices)+'"/></svg>';
const brand=base+'brand.png';
// Convert only declared channels and measured power. Energy counters are not instantaneous power.
function electricity(data){
 const cfg=data.electric||{};
 const observations=cfg.readings||[];
 const lookup=new Map(observations.map(s=>[s.id,s]));
 const used=new Set();
 const read=(id,soc=false)=>{
   if(!id)return null;
   used.add(id);
   const item=lookup.get(id);
   if(!data.online||!item||item.state==null||String(item.state).trim()===''||!Number.isFinite(+item.state))return null;
   if(soc)return item.unit==='%' && +item.state>=0&&+item.state<=100?+item.state:null;
   const factor={W:1,kW:1000,MW:1000000}[item.unit];
   return factor?factor*Number(item.state):null;
 };
 const channels=[];
 for(const source of cfg.sources||[]){
   const {type,rate,inverted,from,to,soc}=source;
   if(!['solar','grid','battery','wind','generation','load','home'].includes(type))continue;
   let w=null;
   if(rate||inverted){w=read(rate||inverted);if(!rate&&w!=null)w=-w}
   else if(from||to){
     const into=from?read(from):0, out=to?read(to):0;
     if(into!=null&&out!=null)w=into-out;
   }
   const sid=rate||inverted||from||to||soc;
   channels.push({type,w,partial:source.partial===true,soc:read(soc,true),name:source.name||lookup.get(sid)?.name,id:sid});
 }
 // Some installations provide meters without Energy preferences. Keep separate meters separate.
 const extra=[];
 for(const r of observations){
   if(used.has(r.id))continue;
   const w=read(r.id);
   if(!['W','kW','MW','kWh','Wh','MWh'].includes(r.unit))continue;
   const value=w==null&&['kWh','Wh','MWh'].includes(r.unit)&&data.online&&r.state!=null&&String(r.state).trim()&&Number.isFinite(+r.state)?r.state+' '+r.unit:null;
   extra.push({type:'meter',w,value,name:r.name,id:r.id});
 }
 const group=type=>channels.filter(c=>c.type===type);
 const complete=items=>items.length&&items.every(c=>Number.isFinite(c.w))?items.reduce((sum,c)=>sum+c.w,0):null;
 const sources=channels.filter(c=>!['home','load'].includes(c.type));
 const total=group('home').length?complete(group('home')):complete(sources);
 const home=total!=null&&total>=0&&(group('home').length||(group('grid').length&&cfg.partial!==true&&!sources.some(c=>c.partial)))?total:null;
 const nodes=['solar','wind','generation','grid','battery'].filter(type=>group(type).length).map(type=>{
   const items=group(type);
   return {type,w:complete(items),soc:items.length===1?items[0].soc:null}
 });
 return {nodes,home,meters:[...channels,...extra],has:channels.length+extra.length>0};
}
function appliance(d){
 const name=String(d.family||'')+' '+d.name+' '+d.id+' '+(d.entityId||'');
 if(/pet.?feeder|хранилк|cat.?feeder|dog.?feeder|food.dispenser/i.test(name))return 'feeder';
 if(/pet.?fountain|water.?fountain|поилк|pet.?water|cat.?fountain/i.test(name))return 'fountain';
 if(/litter|котешк.{0,6}тоалет|тоалетн.{0,12}(кот|любим)/i.test(name))return 'litter';
 if(/pet.?door|cat.?flap|pet.?tracker|pet.?accessory|за любимц/i.test(name))return 'pet';
 // A power meter for a heat pump is a reading, not a second controller.
 if(d.type==='sensor'&&['W','kW','MW','kWh','Wh','MWh'].includes(d.unit)&&!/inverter|инвертор/i.test(name))return '';
 if(d.type==='water_heater'||/\bdhw\b|\bdomestic hot water\b|битова гореща вода|бгв/i.test(name))return 'dhw';
 if(/under.?floor|floor.?heat|подов[оаи]|radiant.?floor/i.test(name))return 'floorheat';
 if(d.heatPump||/heat.?pump|термо.?помп/i.test(name))return 'pump';
 if(/inverter|инвертор/i.test(name)&&d.type!=='climate')return 'inverter';
 return '';
}
const model=d=>{
 const family=appliance(d);if(family)return family==='pet'?'sensor':family;

 if(d.type==='light'&&/лампион|floor lamp|нощна лампа|bedside/i.test(d.name))return 'lamp';
 if(d.type==='light'&&/пендел|осветление|pendant/i.test(d.name))return 'pendant';
 if(d.type==='switch'&&/кафе|coffee/i.test(d.name))return 'coffee';
 return ({media_player:/tv|телевиз|екран/i.test(d.name+d.id)?'tv':'speaker',
   light:'light',climate:'climate',switch:'switch',input_boolean:'switch',fan:'fan',camera:'camera',
   lock:'lock',vacuum:'vacuum',cover:'cover',scene:'scene',script:'scene',automation:'scene'})[d.type]||'sensor';
};
const active=d=>['on','playing','heat','cool','dry','fan_only','cleaning','auto','heat_cool','open'].includes(d.state);
const available=d=>!!d.state&&!['unavailable','unknown'].includes(d.state);
const scene=r=>/спал|bed|детск/i.test(r)?'bed':/кух|kitchen/i.test(r)?'kitchen':
 /кабин|офис|office|study|работ/i.test(r)?'office':/трапез|dining/i.test(r)?'dining':
 /bath|баня|тоалет/i.test(r)?'bath':/hallway|коридор|антре|вход|entrance/i.test(r)?'hall':
 /дневна|хол|living|lounge|salon/i.test(r)?'living':'other';
const value=(n,key)=>key==='volume_level'?Math.round(n*100)+'%':n+(key==='temperature'?'°':key==='color_temp_kelvin'?' K':'%');
function mount(host,send){
 const root=host.attachShadow({mode:'open'});
 root.innerHTML='<link rel="stylesheet" href="'+base+'space.css"><main></main>';
 const main=root.querySelector('main');
 let dial=null, queued=null, refresh=0, motion=true, filter='all', previousScroll=0;
 let data,room='',tab='home',id='',query='',angle=0,drag=null,mode='',last='',pending='',timer,held=false;
 const t=(bg,en)=>data.lang==='bg'?bg:en;
 const find=key=>data.devices.find(d=>d.id===key);
 const names=()=>({home:t('Начало','Home'),rooms:t('Стаи','Rooms'),devices:t('Устройства','Devices'),active:t('Активни','Active'),hub:t('Център','Hub')});
 const button=(a,k,title,extra='')=>'<button class="round '+extra+'" data-a="'+a+'" aria-label="'+esc(title)+'" title="'+esc(title)+'">'+icon(k)+'</button>';
 let selection='', systems={},electric,systemPage='';
 function classify(){
  systems={heating:[],pets:[],electricity:[]};
  for(const d of data.devices){
    const type=appliance(d);
    if(['pump','floorheat','dhw'].includes(type))systems.heating.push(d);
    else if(['feeder','fountain','litter','pet'].includes(type))systems.pets.push(d);
    else if(type==='inverter'||d.energyEquipment)systems.electricity.push(d);
  }
  electric=electricity(data);
  if(!electric.has&&!systems.electricity.length)delete systems.electricity;
  if(!systems.heating.length)delete systems.heating;
  if(!systems.pets.length)delete systems.pets;
  if(systemPage&&!systems[systemPage])systemPage='';
 }
 const sectionName=a=>({electricity:t('Енергия','Energy'),heating:t('Отопление','Heating'),pets:t('Любимци','Pets')})[a];
 const kindName=k=>({solar:t('Фотоволтаици','Solar PV'),wind:t('Вятър','Wind'),generation:t('Производство','Generation'),grid:t('Мрежа','Grid'),battery:t('Батерия','Battery'),home:t('Потребление','Consumption'),load:t('Консуматор','Load'),meter:t('Електромер','Meter'),pump:t('Термопомпа','Heat pump'),floorheat:t('Подово отопление','Underfloor heating'),dhw:t('Битова гореща вода','Hot water'),feeder:t('Хранилка','Feeder'),fountain:t('Поилка','Water fountain'),litter:t('Тоалетна','Litter box'),pet:t('Аксесоар','Accessory'),inverter:t('Инвертор','Inverter')})[k];
 const imageFor=k=>({battery:'storage',home:'house',load:'switch',generation:'hub',pet:'sensor',meter:'sensor'})[k]||k;
 const fmt=w=>w==null?'—':new Intl.NumberFormat(data.lang,{maximumFractionDigits:Math.abs(w)>=1000?2:0}).format(Math.abs(w)>=1000?Math.abs(w)/1000:Math.abs(w))+(Math.abs(w)>=1000?' kW':' W');
 const direction=n=>n.w==null?t('Няма данни','No data'):n.w===0?t('В покой','Idle'):n.type==='grid'?n.w<0?t('Износ','Export'):t('Внос','Import'):n.type==='battery'?n.w<0?t('Зареждане','Charging'):t('Отдаване','Discharging'):n.type==='home'?t('Общо','Total'):t('Производство','Generation');
 const shortcut=a=>'<button data-a="systemPage" data-key="'+a+'" aria-label="'+sectionName(a)+'" class="shortcut '+a+(systemPage===a?' sel':'')+'">'+icon(a==='electricity'?'bolt':a==='heating'?'climate':'paw')+'<span>'+sectionName(a)+'</span></button>';
 const shortcuts=()=>Object.keys(systems).map(shortcut).join('');
 function linkedRow(d){
   const kind=appliance(d),field=controls(d).find(c=>c.key==='temperature');
   const now=d.current!=null?esc(d.current)+'°':esc(state(d))+(d.unit&&Number.isFinite(+d.state)?' '+esc(d.unit):'');
   return '<button class="channel" data-a="detail" data-device="'+esc(d.id)+'"><img alt="" src="'+art(kind?imageFor(kind):model(d))+'"><span><b>'+esc(d.name)+'</b><small>'+esc(d.room)+'</small></span><strong>'+now+(field?.value!=null?'<small>'+t('Цел ','Set ')+esc(field.value)+'°</small>':'')+'</strong>'+icon('right')+'</button>';
 }
 function flow(){
  const nodes=electric.nodes;
  const points=nodes.length<=1?[[50,17]]:nodes.length===2?[[20,18],[80,82]]:nodes.length===3?[[20,17],[80,17],[50,83]]:nodes.length===4?[[19,18],[81,18],[19,82],[81,82]]:[[16,16],[50,16],[84,16],[22,83],[78,83]];
  const paths=nodes.map((n,i)=>{
   const [x,y]=points[i],d='M'+x+' '+y+' V'+(y<50?33:67)+' L50 50';
   return '<path d="'+d+'"/><path class="beam '+n.type+(n.w<0?' outgoing':'')+(n.w==null||n.w===0?' quiet':'')+'" d="'+d+'"/>';
  }).join('');
  const entry=(n,i)=>'<button data-a="focus" data-key="'+n.type+'" class="cell '+n.type+(selection===n.type?' chosen':'')+'">'+
    '<img src="'+art(imageFor(n.type))+'" alt=""><span>'+kindName(n.type)+'</span><strong>'+fmt(n.w)+'</strong><small>'+direction(n)+(n.soc!=null?' · '+esc(n.soc)+'%':'')+'</small></button>';
  const labels=nodes.map(entry).join('');
  const center=entry({type:'home',w:electric.home});
  const meters=electric.meters.filter(n=>!selection||selection==='home'||n.type===selection);
  const rows=meters.map(n=>{
   const d=data.devices.find(v=>v.id===n.id||v.entityId===n.id);
   const wrapper=d?'button':'div';
   const label=n.name||kindName(n.type);
   const reading=n.value||fmt(n.w);
   return '<'+wrapper+' class="channel '+n.type+'" '+(d?'data-a="detail" data-device="'+esc(d.id)+'"':'')+'><span class="metericon">'+icon('energy')+'</span><span><b>'+esc(label)+'</b><small>'+kindName(n.type)+(n.type==='battery'&&n.soc!=null?' · '+esc(n.soc)+'%':'')+'</small></span><strong>'+(n.w<0?'−':'')+esc(reading)+'</strong>'+(d?icon('right'):'')+'</'+wrapper+'>';
  }).join('');
  return '<section class="atlas"><div class="mesh"></div><div class="diagram count'+nodes.length+'"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+paths+'</svg>'+labels+center+'</div></section><section class="bank">'+
    (data.demo?'<div class="choices">'+[['day',t('Ден','Day')],['night',t('Нощ','Night')],['wind',t('Вятър','Wind')],['grid',t('Само мрежа','Grid only')]].map(([k,l])=>'<button data-a="scenario" class="'+(k===data.scenario?'sel':'')+'" data-key="'+k+'">'+l+'</button>').join('')+'</div>':'')+
    (systems.electricity.length?'<h2>'+t('Оборудване','Equipment')+'</h2>'+systems.electricity.map(linkedRow).join(''):'')+
    '<div class="heading"><h2>'+(selection?kindName(selection):t('Измервания','Readings'))+'</h2>'+(selection?'<button data-a="focus" data-key="">'+t('Всички','All')+'</button>':'')+'</div>'+rows+
    ((data.links||[]).includes('energy')?'<button class="all" data-a="jump" data-key="energy">'+icon('energy')+t('Енергийна история','Energy history')+icon('right')+'</button>':'')+'</section>';
 }
 function equipment(){
  const list=systems[systemPage];
  const d=list.find(n=>n.id===selection)||list[0], k=appliance(d);
  const current=d.current!=null?esc(d.current)+'°':esc(state(d))+(d.unit&&Number.isFinite(+d.state)?' '+esc(d.unit):'');
  const facts=(d.facts||[]).filter(f=>f.value!=null).map(f=>'<div class="fact"><small>'+esc(f.name)+'</small><b>'+esc(f.value)+' '+esc(f.unit)+'</b></div>').join('');
  return '<section class="atlas showcase '+k+'"><div class="mesh"></div><small>'+kindName(k)+'</small><h2>'+esc(d.name)+'</h2><button class="object" data-a="detail" data-device="'+esc(d.id)+'"><img alt="'+esc(d.name)+'" src="'+art(imageFor(k))+'"></button><strong>'+current+'</strong><button class="inspect" data-a="detail" data-device="'+esc(d.id)+'">'+t('Преглед на устройството','View device')+icon('right')+'</button></section>'+
  '<section class="bank"><h2>'+t('Оборудване','Equipment')+'</h2>'+list.map(n=>'<button class="channel '+(n.id===d.id?'sel':'')+'" data-a="focus" data-key="'+esc(n.id)+'"><img src="'+art(imageFor(appliance(n)))+'" alt=""><span><b>'+esc(n.name)+'</b><small>'+esc(n.room)+'</small></span><strong>'+(n.current!=null?esc(n.current)+'°':esc(state(n))+(n.unit&&Number.isFinite(+n.state)?' '+esc(n.unit):''))+'</strong>'+icon('right')+'</button>').join('')+
   (facts?'<div class="facts">'+facts+'</div>':'')+linkedRowButton(d)+
   (systemPage==='heating'&&data.links?.includes('climate')?'<button class="all" data-a="jump" data-key="climate">'+icon('climate')+t('Климатичен център','Climate centre')+icon('right')+'</button>':'')+'</section>';
 }
 function linkedRowButton(d){
   if(!controls(d).length&&!data.more&&!d.sampleAction)return '';
   const target=controls(d).find(c=>c.key==='temperature')?.value;
   return '<button class="operate" data-a="detail" data-device="'+esc(d.id)+'">'+icon('more')+(target!=null?t('Зададена температура · ','Target temperature · ')+esc(target)+'°':t('Функции на устройството','Device functions'))+icon('right')+'</button>';
 }
 function systemContent(){
   return '<div class="systemhead">'+button('leaveSystem','left',t('Назад','Back'))+'<h1>'+sectionName(systemPage)+'</h1></div><div class="systemview">'+(systemPage==='electricity'?flow():equipment())+'</div>';
 }
 function arrange(){
  const diagram=main.querySelector('.diagram');if(!diagram)return;
  const pts={1:[[50,17]],2:[[20,18],[80,82]],3:[[20,17],[80,17],[50,83]],4:[[19,18],[81,18],[19,82],[81,82]],5:[[16,16],[50,16],[84,16],[22,83],[78,83]]};
  const cells=diagram.querySelectorAll('.cell:not(.home)');
  cells.forEach((v,i)=>{const [x,y]=pts[cells.length][i];v.style.left=x+'%';v.style.top=y+'%'});
 }
 const controls=d=>data.online&&available(d)?(d.controls||[]).filter(c=>c.min==null||(Number.isFinite(c.min)&&Number.isFinite(c.max)&&c.max>c.min&&Number.isFinite(c.step)&&c.step>0&&(c.value==null||Number.isFinite(c.value)))):[];
 const label=k=>({operation_mode:t('Режим на БГВ','Water heater mode'),preset_mode:t('Профил','Preset'),swing_mode:t('Посока на въздуха','Air swing'),source:t('Източник','Source'),effect:t('Ефект','Effect'),tilt_position:t('Наклон','Tilt'),brightness_pct:t('Яркост','Brightness'),color_temp_kelvin:t('Топлина на светлината','Light temperature'),temperature:t('Зададена температура','Target temperature'),volume_level:t('Сила на звука','Volume'),position:t('Позиция','Position'),percentage:t('Скорост','Speed'),hvac_mode:t('Режим','Mode'),fan_mode:t('Вентилатор','Fan'),color:t('Цвят','Colour')})[k]||k;
 const state=d=>!available(d)?t('Недостъпно','Unavailable'):({on:t('Включено','On'),off:t('Изключено','Off'),heat:t('Отопление','Heating'),cool:t('Охлаждане','Cooling'),idle:t('В покой','Idle'),eco:t('Еко','Eco'),auto:t('Авто','Auto'),locked:t('Заключено','Locked'),playing:t('Възпроизвежда','Playing'),docked:t('На станция','Docked'),open:t('Отворено','Open'),closed:t('Затворено','Closed'),dry:t('Изсушаване','Dry'),fan_only:t('Вентилатор','Fan')})[d.state]||d.state;
 const hasPower=d=>controls(d).some(c=>c.key==='power');
 const power=d=>hasPower(d)?button('power','power',(active(d)?t('Изключи ','Turn off '):t('Включи ','Turn on '))+d.name,(active(d)?'lit ':'')+(pending===d.id?'waiting':'')):'';
 function tile(d){
  const k=model(d),c=controls(d).find(c=>c.min!=null&&c.value!=null);
  const reading=active(d)&&c?value(c.value,c.key):state(d)+(d.unit&&Number.isFinite(Number(d.state))?' '+d.unit:'');
  const percent=c?Math.min(100,Math.max(0,100*(c.value-c.min)/(c.max-c.min))):0;
  const level=active(d)&&c?'<svg class="level" viewBox="0 0 72 8" aria-hidden="true"><path d="M3 4H69"/><path d="M3 4H69" pathLength="100" stroke-dasharray="'+percent+' 100"/></svg>':'';

  return '<article class="tile '+(active(d)?'on ':'')+(available(d)?'':'unavailable ')+k+'" data-device="'+esc(d.id)+'"><button class="open" data-a="detail"><img alt="" src="'+art(k)+'"><span class="sub">'+esc(d.room)+'</span><b>'+esc(d.name)+'</b><span class="read"><i></i>'+esc(reading)+level+'</span></button>'+power(d)+'</article>';
 }
 function rooms(large){
  return '<div class="'+(large?'gallery':'strip')+'">'+data.rooms.map(r=>{
   const n=data.devices.filter(d=>d.roomId===r.id&&active(d)).length;
   const total=data.devices.filter(d=>d.roomId===r.id).length;
   return '<button data-a="room"  data-room="'+esc(r.id)+'" class="room '+(room===r.id?'sel':'')+'"><img alt="" src="'+art(scene(r.name))+'"><span><b>'+esc(r.name)+'</b><small>'+n+t(' активни',' active')+(large?' · '+total+t(' общо',' total'):'')+'</small></span>'+icon('right')+'</button>';
  }).join('')+'</div>';
 }
 function hero(r,items){
  const k=scene(r.name), frame=art(k+(angle||''));
  // The anchors use the same world coordinates and orthographic camera as the Blender scenes.
  const anchor={
   living:{light:[2.36,-1.36,1.98],tv:[-.79,1.26,1.78],climate:[1.91,1.76,2.16]},
   bed:{light:[1.47,1.49,1.98]},kitchen:{light:[-.2,-.48,2.13]},
   office:{light:[2.18,.55,1.98],tv:[-.96,1.12,1.78]},
   dining:{light:[-.22,-.13,2.41]},hall:{light:[2.34,-1.37,1.98],lock:[.09,1.8,1.1]},
   bath:{light:[-.57,2.07,1.9]},other:{light:[2.31,1.24,1.98]}
  };
  const spots=Object.entries(anchor[k]).map(([kind,point])=>{
   const d=items.find(v=>kind==='light'?v.type==='light':model(v)===kind);
   return d?'<button data-a="detail" data-point="'+point.join(',')+'" data-device="'+esc(d.id)+'" class="pin p'+kind+' '+(active(d)?'lit':'')+'" aria-label="'+esc(d.name)+'" title="'+esc(d.name)+'">'+icon(kind)+'</button>':'';
  }).join('');
  const report=items.find(e=>e.current!=null&&available(e));
  const comfort=report?'<span class="comfort">'+icon('climate')+esc(report.current)+'°</span>':'';
  return '<section class="scene '+k+(items.some(d=>d.type==='light')&&!items.some(d=>d.type==='light'&&active(d))?' dark':'')+'"><div class="mesh"></div><header><div><small>'+t('ПРОСТРАНСТВО','SPACE')+' &nbsp; / &nbsp; '+String(data.rooms.indexOf(r)+1).padStart(2,'0')+'</small><h1>'+esc(r.name)+comfort+'</h1></div><div class="arrows">'+(data.rooms.length>1?button('prev','left',t('Предишна стая','Previous room'))+button('next','right',t('Следваща стая','Next room')):'')+'</div></header><div class="world"><div class="plane"><img draggable="false" alt="'+esc(r.name)+'" src="'+frame+'"><div class="pins">'+spots+'</div></div></div><div class="rotate">'+button('ccw','left',t('Завърти наляво','Rotate left'))+'<button data-a="reset" aria-label="'+t('Центрирай','Centre')+'">'+icon('turn')+' <span>'+t('Центрирай','Centre')+'</span></button>'+button('cw','right',t('Завърти надясно','Rotate right'))+'</div></section>';
 }
 function detail(d){
  const list=controls(d).filter(c=>c.key!=='power'),numeric=list.filter(c=>c.min!=null&&c.max>c.min);
  const mainControl=numeric.find(c=>c.key===mode)||numeric[0];
  const k=model(d), val=mainControl?.value;
  mode=mainControl?.key||'';
  const pct=mainControl&&val!=null?Math.max(0,Math.min(100,(val-mainControl.min)*100/(mainControl.max-mainControl.min))):0;
  let fields=list.map(c=>{
   const title=esc(label(c.key)),key=esc(c.key);
   if(c.options?.length)return '<div class="field"><b>'+title+'</b><div class="options">'+c.options.map(opt=>'<button class="'+(opt===c.value?'sel':'')+'" data-key="'+key+'" data-v="'+esc(opt)+'" data-a="option">'+esc(state({state:opt}))+'</button>').join('')+'</div></div>';
   if(c.key==='color')return '<div class="field"><b>'+title+'</b><div class="swatches">'+['ffaf55','fff0b7','74fadc','66b7ff','aa87ff','ff78ba'].map((v,i)=>'<button data-key="color" data-a="option" data-v="'+v+'" class="s'+i+(c.value===v?' chosen':'')+'" aria-label="#'+v+'"></button>').join('')+'</div></div>';
   if(!numeric.includes(c))return '';
   const v=c.value==null?'—':value(c.value,c.key);
   return '<div class="field" data-control="'+key+'"><div class="row"><b>'+title+'</b><output>'+v+'</output></div><div class="adjust">'+button('minus','minus',title+' −')+(c.incremental?'<strong>'+v+'</strong>':'<input aria-label="'+title+'" type="range" min="'+c.min+'" max="'+c.max+'" step="'+c.step+'" value="'+(c.value??c.min)+'">')+button('plus','plus',title+' +')+'</div></div>';
  }).join('');
  if(d.facts?.length)fields+='<div class="facts">'+d.facts.filter(f=>f.value!=null).map(f=>'<div class="fact"><small>'+esc(f.name)+'</small><b>'+esc(f.value)+' '+esc(f.unit)+'</b></div>').join('')+'</div>';
  if(data.demo&&d.sampleAction)fields+='<button class="operate" data-a="sampleAction">'+esc(d.sampleAction)+'</button>';
  return '<section class="detail '+(active(d)?'on':'idle')+'" data-device="'+esc(d.id)+'"><header>'+button('back','left',t('Назад','Back'))+'<div><small>'+esc(d.room)+'</small><h1>'+esc(d.name)+'</h1></div>'+power(d)+'</header><div class="console"><div class="instrument '+k+'"><div class="orb '+(mainControl&&!mainControl.incremental?'turnable':'')+'"><svg class="meter" viewBox="0 0 320 320"><circle cx="160" cy="160" r="141" pathLength="100" stroke-dasharray="75 100"/><circle class="progress" cx="160" cy="160" r="141" pathLength="100" stroke-dasharray="'+pct*.75+' 100"/><circle class="touchring" cx="160" cy="160" r="141" pathLength="100" stroke-dasharray="75 100"/></svg><img src="'+art(k)+'" alt=""><strong>'+(val!=null?value(val,mainControl.key):esc(state(d))+(d.unit&&Number.isFinite(+d.state)?' '+esc(d.unit):''))+'</strong><span>'+esc(mainControl?.key==='temperature'?t('Цел','Target'):mainControl?label(mainControl.key):d.room)+'</span></div></div><div class="fields"><div class="statusline"><i></i>'+esc(state(d))+(d.current!=null?' · '+(k==='dhw'?t('В резервоара ','Tank '):k==='pump'?t('Измерена ','Measured '):t('В стаята ','Room '))+esc(d.current)+'°':'')+'</div>'+fields+(data.more&&d.more!==false?'<button class="all" data-a="more">'+icon('more')+t('Всички настройки и функции','All settings and functions')+icon('right')+'</button>':'')+'</div></div></section>';
 }
 function hub(){
  const links={energy:t('Енергийна история','Energy history'),assistant:t('Асистент','Assistant'),settings:t('Настройки','Settings'),
   system:t('Система','System'),account:t('Профил','Account'),climate:t('Климат','Climate'),
   scenes:t('Сцени','Scenes'),automations:t('Автоматизации','Automations'),collection:t('Общ преглед','Overview')};
  const destinations=Object.keys(systems).map(k=>'<button class="jump" data-a="systemPage" data-key="'+k+'">'+icon(k==='electricity'?'bolt':k==='pets'?'paw':'climate')+sectionName(k)+icon('right')+'</button>').join('')+(data.links||[]).filter(k=>Object.hasOwn(links,k)).map(k=>
   '<button class="jump" data-a="jump" data-key="'+k+'">'+icon(k)+esc(links[k])+icon('right')+'</button>').join('');
  const status=data.devices.filter(available).length;
  const stats=[['rooms',data.rooms.length,names().rooms],['devices',data.devices.length,names().devices],['active',data.devices.filter(active).length,names().active]];
  return '<div class="control"><section class="beacon"><div class="mesh"></div><small>STEVORA</small><h1>'+t('Контролен център','Control centre')+'</h1><div class="node"><img alt="" src="'+art('hub')+'"></div><span class="statusline"><i></i>'+status+t(' от ',' of ')+data.devices.length+t(' достъпни устройства',' devices available')+'</span></section>'+
    '<section class="actions"><div class="stats">'+stats.map(([a,n,l])=>'<button data-a="'+a+'">'+icon(a)+'<strong>'+n+'</strong>'+l+'</button>').join('')+'</div><div class="destinations">'+destinations+'</div>'+
    '<h2>'+t('Изглед','Display')+'</h2><button class="jump" data-a="motion" aria-pressed="'+motion+'">'+icon('ambient')+t('Анимации','Motion')+'<span class="toggle"></span></button>'+
    '<div class="themes">'+['#81f5e0','#8fc6ff','#d1b3ff','#ffc182'].map((c,i)=>'<button data-a="tone" data-v="'+i+'" aria-pressed="'+(host.dataset.tone===String(i))+'" aria-label="'+c+'"></button>').join('')+'</div></section></div>';
 }
 function filters(){
  const cats=[['all',t('Всички','All')],['light',t('Осветление','Lighting')],['climate',t('Климат','Climate')],['media_player',t('Медия','Media')],['cover',t('Щори','Shades')],['switch',t('Ключове','Switches')],['sensor',t('Сензори','Sensors')],['fan',t('Вентилация','Fans')]];
  const rows=cats.filter(([key])=>key==='all'||data.devices.some(d=>d.type===key&&(tab!=='active'||active(d))));
  if(!rows.some(([key])=>key===filter))filter='all';
  return rows.length<2?'':'<div class="filters">'+rows.map(([key,l])=>'<button data-a="filter" data-key="'+key+'" aria-pressed="'+(filter===key)+'" class="'+(filter===key?'sel':'')+'">'+l+'</button>').join('')+'</div>';
 }
 function cards(){
  let list=data.devices.filter(d=>tab!=='active'||active(d));
  if(filter!=='all')list=list.filter(d=>d.type===filter);
  if(query)list=list.filter(d=>(d.name+' '+d.room).toLowerCase().includes(query.toLowerCase()));
  return list.map(tile).join('')||'<p>'+t('Няма съвпадения','No matches')+'</p>';
 }
 function render(){
  const focused=root.activeElement, focusKey=focused?.getAttribute('data-a'), dev=focused?.closest('[data-device]')?.dataset.device;
  const r=data.rooms.find(x=>x.id===room)||data.rooms[0];room=r?.id||'';
  const d=find(id), items=data.devices.filter(x=>x.roomId===room);
  const count=data.devices.filter(active).length;
  const tabs=Object.entries(names()).map(([a,n])=>'<button data-a="'+a+'" '+(a===tab?'aria-current="page"':'')+' class="'+(a===tab?'sel':'')+'">'+icon(a)+'<span>'+n+'</span></button>').join('');
  const title='<div class="heading"><h2>'+esc(names()[tab])+'</h2>'+(tab!=='rooms'?'<label>'+icon('search')+'<input type="search" placeholder="'+t('Търсене','Search')+'" value="'+esc(query)+'"></label>':'')+'</div>';
  const content=d?detail(d):systemPage?systemContent():tab==='hub'?hub():tab==='rooms'?title+rooms(true):tab==='home'&&r?'<div class="dashboard"><div class="left">'+hero(r,items)+(data.rooms.length>1?rooms(false):'')+'</div><section class="right"><div class="heading"><h2>'+t('Устройства','Devices')+' <em>'+items.length+'</em></h2><button data-a="devices">'+t('Всички','All')+icon('right')+'</button></div><div class="grid">'+items.map(tile).join('')+'</div></section></div>':title+filters()+'<div class="grid catalog">'+cards()+'</div>';
  const bank=main.querySelector('.bank')?.scrollTop||0;
  const scroll=main.querySelector('.content')?.scrollTop||0, inner=main.querySelector('.right')?.scrollTop||0;
  main.innerHTML='<div class="bar"><div class="brand"><div class="mark"><img alt="" src="'+brand+'"></div>STEVORA</div>'+shortcuts()+'<div class="live '+(data.demo?'demo':data.online?'':'offline')+'"><i></i>'+ (data.demo?t('Демо','Demo'):data.online?t('Свързан','Connected'):t('Офлайн','Offline'))+'</div><button class="total" data-a="active">'+icon('bolt')+count+' '+t('активни','active')+'</button>'+(data.demo?button('language','language',t('English','Български')):button('exit','collection',t('Общ преглед','Overview')))+'</div><div class="body"><nav>'+tabs+'</nav><div class="content">'+content+'</div></div>';
  main.querySelector('.content').scrollTop=scroll;
  if(main.querySelector('.right'))main.querySelector('.right').scrollTop=inner;
  const strip=main.querySelector('.strip'),selected=strip?.querySelector('.sel');
  if(selected)strip.scrollLeft=selected.offsetLeft-strip.offsetLeft-(strip.clientWidth-selected.offsetWidth)/2;
  if(main.querySelector('.bank'))main.querySelector('.bank').scrollTop=bank;
  arrange();projectPins();
  if(d&&d.type==='light'){
    const c=controls(d).find(v=>v.key==='color');
    if(c&&/^[a-f0-9]{6}$/i.test(c.value))main.querySelector('.instrument').style.setProperty('--glow','#'+c.value);
  }
  const filterRow=main.querySelector('.filters');
  const chosen=filterRow?.querySelector('.sel');
  if(chosen)filterRow.scrollLeft=chosen.offsetLeft-filterRow.offsetLeft-(filterRow.clientWidth-chosen.offsetWidth)/2;
  if(systemPage&&d==null)main.querySelector('nav .sel')?.classList.remove('sel');
  if(focusKey)[...main.querySelectorAll('[data-a]')].find(x=>x.dataset.a===focusKey&&x.closest('[data-device]')?.dataset.device===dev&&
    x.dataset.key===focused.dataset.key&&x.dataset.room===focused.dataset.room&&x.dataset.v===focused.dataset.v)?.focus({preventScroll:true});
 }
 function projectPins(){
  const theta=Math.atan2(7,9.6)+angle*.115;
  const elevation=Math.atan2(6.62,Math.hypot(7,9.6));
  for (const pin of main.querySelectorAll('.pin')){
    const [x,y,z]=pin.dataset.point.split(',').map(Number);
    const u=x*Math.cos(theta)+y*Math.sin(theta);
    const v=(z-1.08)*Math.cos(elevation)+(y*Math.cos(theta)-x*Math.sin(theta))*Math.sin(elevation);
    pin.style.left=(50+100*u/9.6)+'%';
    pin.style.top=(50-130*v/9.6)+'%';
  }
  for(const [a,limit] of [['ccw',-4],['cw',4]]){
    const button=main.querySelector('[data-a='+a+']');
    if(button)button.disabled=angle===limit;
  }
 }
 function change(a){
  angle=Math.max(-4,Math.min(4,a));
  const img=main.querySelector('.plane img');if(!img)return;
  const url=art(scene(data.rooms.find(r=>r.id===room)?.name)+(angle||''));
  if(img.src!==url)img.src=url;
  projectPins();
 }
 function command(key,v){
  const d=find(id||target), c=d&&controls(d).find(x=>x.key===key);
  if(!c||pending===d.id&&key==='power')return;
  if(c.min!=null){if(!Number.isFinite(v))return;v=Math.max(c.min,Math.min(c.max,Number(v.toFixed(4))));mode=key}
  pending=key==='power'?d.id:'';
  clearTimeout(timer);
  timer=setTimeout(()=>{pending='';if(host.isConnected&&!held&&key==='power')render()},850);
  send({id:d.id,key,value:v});
 }
 let target='';
 root.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const a=b.dataset.a;target=b.closest('[data-device]')?.dataset.device||'';
  if(a==='systemPage'||a==='leaveSystem'){systemPage=a==='systemPage'?b.dataset.key:'';selection='';id='';render();main.querySelector('.content').scrollTop=0;return}
  if(a==='focus'){selection=b.dataset.key;render();if(systemPage!=='electricity')main.querySelector('.content').scrollTop=0;return}
  if(a==='sampleAction'&&data.demo)return send({key:'sample',id});
  if(a==='scenario'&&data.demo){selection='';return send({key:'scenario',value:b.dataset.key})}
  if(a==='motion'){motion=!motion;host.toggleAttribute('data-static',!motion);b.setAttribute('aria-pressed',String(motion));return}
  if(a==='tone'){host.dataset.tone=b.dataset.v;for(const opt of b.parentNode.children)opt.setAttribute('aria-pressed',String(opt===b));return}
  if(a==='jump')return send({key:'jump',value:b.dataset.key});
  if(a==='language')return send({key:'language'});
  if(a==='filter'){filter=b.dataset.key;render();return}
  if(a==='exit')return send({key:'exit'});
  if(a==='more')return send({key:'more',id});
  if(a==='power')return command(a,null);
  if(a==='option')return command(b.dataset.key,b.dataset.v);
  if(a==='minus'||a==='plus'){
   const key=b.closest('[data-control]').dataset.control,c=controls(find(id)).find(x=>x.key===key);
   return command(key,(c.value??c.min)+(a==='plus'?1:-1)*c.step);
  }
  if(['cw','ccw','reset'].includes(a))return change(a==='reset'?0:angle+(a==='cw'?1:-1));
  if(a==='detail'){previousScroll=main.querySelector('.content').scrollTop;id=target;mode=''}
  else if(a==='back')id='';
  else if(a==='prev'||a==='next'||a==='room'){
   const rs=data.rooms;
   room=b.dataset.room||rs[(rs.findIndex(x=>x.id===room)+(a==='next'?1:-1)+rs.length)%rs.length].id;
   angle=0;tab='home';id='';
  }else if(a in names()){systemPage='';selection='';tab=a;query='';filter='all';id=''}else return;
  render();main.querySelector('.content').scrollTop=a==='back'?previousScroll:0;
  if(main.querySelector('.right'))main.querySelector('.right').scrollTop=0;
 });
 root.addEventListener('input',e=>{
  const el=e.target;
  if(el.type==='search'){query=el.value;main.querySelector('.catalog').innerHTML=cards();return}
  if(el.type!=='range')return;
  const field=el.closest('.field'),key=field.dataset.control,v=+el.value;
  field.querySelector('output').textContent=value(v,key);
  const orb=main.querySelector('.orb');
  orb.querySelector('strong').textContent=value(v,key);orb.querySelector('span').textContent=key==='temperature'?t('Цел','Target'):label(key);mode=key;
  orb.querySelector('.progress').setAttribute('stroke-dasharray',75*(v-el.min)/(el.max-el.min)+' 100');
 });
 root.addEventListener('change',e=>{if(e.target.type==='range')command(e.target.closest('.field').dataset.control,+e.target.value)});
 function sweep(e){
  const box=dial.orb.getBoundingClientRect();
  const deg=(Math.atan2(e.clientY-box.top-box.height/2,e.clientX-box.left-box.width/2)*180/Math.PI+225)%360;
  if(deg>270)return;
  dial.input.value=+dial.input.min+deg/270*(dial.input.max-dial.input.min);
  dial.input.dispatchEvent(new Event('input',{bubbles:true}));
 }
 root.addEventListener('pointerdown',e=>{
  if(!e.isPrimary)return;
  held=!!e.target.closest('button,.plane,.turnable,input');
  const plane=e.target.closest('.plane');
  if(plane&&!e.target.closest('button')){drag={x:e.clientX,a:angle};plane.setPointerCapture(e.pointerId)}
  const orb=e.target.closest('.turnable');
  if(orb&&e.target.classList.contains('touchring')){
    const input=main.querySelector('[data-control="'+mode+'"] input');
    if(input){dial={input,orb};orb.setPointerCapture(e.pointerId);sweep(e)}
  }
 });
 root.addEventListener('pointermove',e=>{
  if(!e.isPrimary)return;
  if(drag)change(drag.a+Math.round((e.clientX-drag.x)/24));
  if(dial)sweep(e);
 });
 function release(e){
  if(e.isPrimary===false)return;
  held=false;drag=null;
  const final=dial;dial=null;
  if(final&&e.type==='pointerup')command(mode,+final.input.value);
  if(final&&e.type==='pointercancel')render();
  if(queued){const update=queued;queued=null;setTimeout(()=>{if(host.isConnected&&update.n===refresh)apply(update.snapshot)},0)}
 }
 root.addEventListener('pointerleave',e=>{
  if(held&&!drag&&!dial)release(e);
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(type,release);
 root.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();if(id){id='';render()}else if(systemPage){systemPage='';render()}else send({key:'exit'})}});
 function apply(snapshot){
  refresh++;
  if(held){queued={n:refresh,snapshot};return}
  const next=JSON.stringify(snapshot);if(next===last)return;
  if(root.activeElement?.type==='search'&&snapshot.online){
    data=snapshot;last=next;classify();
    main.querySelector('.catalog').innerHTML=cards();
    const total=main.querySelector('.total');
    total.lastChild.textContent=data.devices.filter(active).length+' '+t('активни','active');
    return;
  }
  if(!data){
    if(snapshot.start==='rooms'&&snapshot.rooms.length)tab='rooms';
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)motion=false;
    host.dataset.tone='0';
    host.toggleAttribute('data-static',!motion);
  }
  last=next;data=snapshot;classify();main.lang=data.lang==='bg'?'bg':'en';if(id&&!find(id))id='';if(!room&&!data.rooms.length)tab='devices';
  render();
 }
 return apply;
}
window.StevoraSpace={mount,appliance};
})();
