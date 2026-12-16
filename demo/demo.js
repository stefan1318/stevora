const rooms=['Дневна','Спалня','Кухня','Кабинет'].map((name,i)=>({id:String(i+1),name}));
const devices=[];
function add(n,name,type,state,options=[]){
 const controls=options.map(([key,value,min,max,step,choices])=>({key,value,min,max,step,options:choices}));
 if(['light','fan','media_player','switch','climate'].includes(type)) controls.unshift({key:'power'});
 devices.push({roomId:String(n),room:rooms[n-1].name,id:'unit'+devices.length,name,type,state,controls,current:type==='climate'?21.5:null});
}
const light=[['brightness_pct',74,1,100,1],['color_temp_kelvin',3200,2200,6500,100],['color']];
const air=[['temperature',23,16,30,.5],['hvac_mode','heat',null,null,null,['heat','cool','auto','dry']],['fan_mode','auto',null,null,null,['auto','1','2','3']]];
add(1,'Лампион','light','on',light);add(1,'Климатик','climate','heat',air);add(1,'Аудио система','media_player','playing',[['volume_level',.36,0,1,.01]]);add(1,'Телевизор','media_player','off',[['volume_level',.14,0,1,.01]]);add(1,'Щори','cover','open',[['position',70,0,100,1]]);add(1,'Вентилатор','fan','off',[['percentage',50,0,100,5]]);
add(2,'Нощна лампа','light','on',light);add(2,'Щори','cover','closed',[['position',0,0,100,1]]);add(2,'Климатик','climate','cool',air);
add(3,'Осветление','light','on',light);add(3,'Кафе машина','switch','off');add(3,'Вентилатор','fan','on',[['percentage',35,0,100,5]]);
add(4,'Монитор','switch','on');add(4,'Настолна лампа','light','off',light);add(4,'Колона','media_player','on',[['volume_level',.23,0,1,.01]]);
rooms.push({id:'5',name:'Трапезария'},{id:'6',name:'Антре'},{id:'7',name:'Баня'},{id:'8',name:'Студио'});
add(5,'Пендел','light','on',light);add(5,'Щори','cover','open',[['position',41,0,100,1]]);
add(6,'Лампион','light','off',light);add(6,'Входна врата','lock','locked');add(6,'Камера','camera','idle');
add(7,'Осветление','light','off',light);add(7,'Вентилатор','fan','on',[['percentage',45,0,100,5]]);
add(8,'Лампион','light','on',light);add(8,'Прахосмукачка','vacuum','docked');add(8,'Температура','sensor','22.8');devices.at(-1).unit='°C';
const demo={rooms,devices,online:true,demo:true,lang:new URLSearchParams(location.search).get('lang')==='en'?'en':'bg'};
rooms.push({id:'9',name:'Техническо помещение'},{id:'10',name:'Любимци'});
add(9,'Термопомпа','climate','heat',[['temperature',35,25,48,.5],['hvac_mode','heat',null,null,null,['heat','auto','off']]]);
Object.assign(devices.at(-1),{current:33.5,facts:[{name:'Подаваща вода',value:33.5,unit:'°C'},{name:'Връщаща вода',value:29,unit:'°C'},{name:'Мощност',value:1.26,unit:'kW'},{name:'COP',value:3.7}]});
add(9,'БГВ · бойлер','water_heater','eco',[['temperature',52,40,60,1],['operation_mode','eco',null,null,null,['eco','auto','off']]]);
Object.assign(devices.at(-1),{current:48,facts:[{name:'В резервоара',value:48,unit:'°C'},{name:'Режим',value:'Еко'}]});
add(1,'Подово · дневна','climate','heat',[['temperature',23,16,28,.5],['hvac_mode','heat',null,null,null,['heat','off']]]);
Object.assign(devices.at(-1),{current:21.5,facts:[{name:'Температура на пода',value:26.3,unit:'°C'},{name:'Влажност',value:48,unit:'%'}]});
add(2,'Подово · спалня','climate','heat',[['temperature',20,16,28,.5]]);
devices.at(-1).current=19.5;
add(10,'Смарт хранилка','sensor','64');Object.assign(devices.at(-1),{sampleAction:'Демо · Дай порция',unit:'%',facts:[{name:'Оставаща храна',value:64,unit:'%'},{name:'Порция',value:30,unit:'g'}]});
add(10,'Поилка','switch','on'); devices.at(-1).facts=[{name:'Ниво на водата',value:82,unit:'%'},{name:'Филтър',value:18,unit:'дни'}];
add(10,'Котешка тоалетна','sensor','idle'); devices.at(-1).sampleAction='Демо · Цикъл на почистване'; devices.at(-1).facts=[{name:'Контейнер',value:35,unit:'%'},{name:'Последен цикъл',value:'09:45'}];
const equipment=devices.slice();
function setScenario(mode){
 demo.scenario=mode;
 const day=mode==='day', grid=mode==='grid';
 const specs=grid?[['grid','Електромер',1860]]:[
  ['solar','Фотоволтаици',day?6400:0],['grid','Електромер',day?-860:410],
  ['battery','Акумулатор',day?-1850:980],['load','Термопомпа',day?1260:740],
  ['load','Осветление',day?160:230],['load','Кухня',day?1350:170]];
 if(mode==='wind')specs.splice(0,1,['wind','Вятърна турбина',2710]);
 demo.electric={sources:[],readings:[]};
 for(const [type,name,state] of specs){
   const id='sensor.'+demo.electric.sources.length;
   demo.electric.sources.push({type,rate:id,soc:type==='battery'?'sensor.soc':null,name});
   demo.electric.readings.push({id,name,state,unit:'W'});
 }
 if(!grid)demo.electric.readings.push({id:'sensor.soc',name:'Батерия',state:day?78:39,unit:'%'});
 demo.devices=grid?equipment:[...equipment,{name:'Хибриден инвертор',room:'Техническо помещение',roomId:'9',id:'inverter',type:'sensor',state:day?'6.4':'0.98',unit:'kW',facts:[{name:'AC',value:231,unit:'V'},{name:'Честота',value:50,unit:'Hz'},{name:'Температура',value:38,unit:'°C'}],controls:[]}];
}
setScenario('day');

function simulate(msg){
 if(msg.key==='exit' && window.frameElement){
  window.frameElement.closest('dialog')?.close();
  return;
 }
 if(msg.key==='scenario'){setScenario(msg.value);update(demo);return}

 const d=devices.find(e=>e.id===msg.id);
 if(!d){
 if(msg.key==='language'){demo.lang=demo.lang==='bg'?'en':'bg';update(demo)}
 return
}
 if(msg.key==='sample'&&d.sampleAction){
  if(d.name.includes('хранилка')){d.state=String(Math.max(0,+d.state-1));d.facts[0].value=+d.state;d.sampleAction='Подадена е порция · Демо'}
  else{d.state='cleaning';d.sampleAction='Почистване · Демо'}
  update(demo);return
 }
 if(msg.key==='power')d.state=d.state==='off'?(d.type==='climate'?'heat':'on'):'off';
 else {d.controls.find(c=>c.key===msg.key).value=msg.value;
 if(msg.key==='hvac_mode')d.state=msg.value;
 if(d.type==='light')d.state='on'}
 update(demo);
}
function animateDemo(){
 const v=demo.electric.readings.find(d=>d.name==='Електромер');
 if(!v)return;
 const reference={day:-860,night:410,wind:410,grid:1860}[demo.scenario];
 v.state=reference+Math.round(75*Math.sin(Date.now()/4400));
 update(demo);
}
setInterval(()=>{if(document.querySelector('#demo')?.shadowRoot?.querySelector('.diagram'))animateDemo()},3500);
const render=StevoraSpace.mount(document.querySelector('#demo'),simulate);
update(demo);

const startRoom = new URLSearchParams(location.search).get('room');
if (rooms.some(r => r.id === startRoom)) {
 document.querySelector('#demo').shadowRoot.querySelector('[data-room="'+startRoom+'"]')?.click();
}

function demoRoute(){
 const key=location.hash.slice(1);
 if(['electricity','heating','pets','rooms','devices','home','hub'].includes(key)){
  const system=['electricity','heating','pets'].includes(key);
  const el=document.querySelector('#demo').shadowRoot.querySelector(system?'.shortcut.'+key:'nav [data-a="'+key+'"]');
  if(el&&!el.classList.contains('sel'))el.click();
 }
}
window.addEventListener('hashchange',demoRoute);demoRoute();

function update(state){
 document.documentElement.lang=state.lang;
 render(state.lang==='en'?english(state):state);
}
