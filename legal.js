// Правните документи се показват в сайта. Източникът е оригиналът в хранилището (window.SITE.legalSource):
// при всяко отваряне се чете наново, затова всяка промяна там се вижда веднага. legal/ е резервно копие при липса на връзка.
(function(){
var FILES={privacy:"PRIVACY.md",terms:"TERMS.md",license:"LICENSE",notices:"THIRD_PARTY_NOTICES.md"};
var TITLES={privacy:["Политика за поверителност","Privacy policy"],terms:["Условия за ползване","Terms of use"],license:["Лиценз на STEVORA","STEVORA licence"],notices:["Лицензи на външни компоненти","Third-party licences"]};
var dlg=document.getElementById("legal-dialog");if(!dlg||!dlg.showModal)return;
function esc(s){return s.replace(/[&<>]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;"}[c]})}
function inline(s){return esc(s).replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>").replace(/`([^`]+)`/g,"<code>$1</code>")}
function render(md){var out=[],list=false;md.split("\n").forEach(function(l){
 var m;if(/^\s*[-*] /.test(l)){if(!list){out.push("<ul>");list=true}out.push("<li>"+inline(l.replace(/^\s*[-*] /,""))+"</li>");return}
 if(list){out.push("</ul>");list=false}
 if((m=l.match(/^(#{1,3}) (.*)/))){out.push("<h"+(m[1].length+2)+">"+inline(m[2])+"</h"+(m[1].length+2)+">")}
 else if(l.trim()){out.push("<p>"+inline(l)+"</p>")}});
 if(list)out.push("</ul>");return out.join("")}
function pick(key,text){var en=document.documentElement.lang==="en";
 if(key==="privacy"){var p=text.split("\n---\n");return p.length>1?(en?p[1]:p[0]):text}
 if(key==="terms"){var b=text.split(/\n(?=# )/).filter(function(x){return x.trim()});if(b.length===2){var bgFirst=!/short terms/.test(b[0].split("\n")[0]);return en?(bgFirst?b[1]:b[0]):(bgFirst?b[0]:b[1])}}
 return text}
function get(url){return fetch(url,{cache:"no-cache"}).then(function(r){if(!r.ok)throw 0;return r.text()})}
function open(key){var f=FILES[key],en=document.documentElement.lang==="en",S=window.SITE||{};
 var src=(S.legalSource||"")+f;
 document.getElementById("legal-title").textContent=TITLES[key][en?1:0];
 var link=document.getElementById("legal-src-link");link.href=S[key]||src;link.textContent=en?"Source document":"Оригинален документ";
 var body=document.getElementById("legal-body");body.textContent=en?"Loading…":"Зарежда се…";
 if(!dlg.open)dlg.showModal();
 (S.legalSource?get(src):Promise.reject()).catch(function(){return get("legal/"+f)}).then(function(text){
  var t=pick(key,text);body.innerHTML=(key==="license"||key==="notices")&&key==="license"?"<pre>"+esc(t)+"</pre>":render(t)})
 .catch(function(){body.innerHTML="<p>"+(en?"The document could not be loaded. Open the source document below.":"Документът не можа да се зареди. Отворете оригинала по-долу.")+"</p>"})}
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("[data-site-href]");if(!a)return;var k=a.dataset.siteHref;if(!FILES[k])return;e.preventDefault();open(k)});
document.getElementById("legal-close").addEventListener("click",function(){dlg.close()});
dlg.addEventListener("click",function(e){if(e.target===dlg)dlg.close()});
})();
