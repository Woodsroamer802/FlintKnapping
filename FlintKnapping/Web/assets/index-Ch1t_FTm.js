(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var e=null,t=null,n=null,r=`flintknapping-volume`,i=`flintknapping-muted`,a=function(){try{let e=localStorage.getItem(r),t=e===null?1:Number(e);return Number.isFinite(t)?Math.max(0,Math.min(1,t)):1}catch{return 1}}(),o=function(){try{return localStorage.getItem(i)===`1`}catch{return!1}}();function s(){return o?0:a}function c(){return o}function l(e){o=e;try{localStorage.setItem(i,o?`1`:`0`)}catch{}}var u={},d={},f={hammerstone:[`sounds/hammer-1.wav`,`sounds/hammer-2.wav`,`sounds/hammer-3.wav`],billet:[`sounds/billet-1.wav`,`sounds/billet-2.wav`,`sounds/billet-3.wav`],bopper:[`sounds/bopper-1.wav`,`sounds/bopper-2.wav`,`sounds/bopper-3.wav`],flaker:[`sounds/flaker-1.wav`,`sounds/flaker-2.wav`,`sounds/flaker-3.wav`],notcher:[]};function p(e){return new URL(e,document.baseURI).href}function m(){let e=navigator.audioSession;e&&(e.type=`playback`)}function h(){return typeof AudioContext>`u`?null:(m(),(e||=new AudioContext).state===`suspended`&&e.resume(),e)}function g(){if(m(),n){n.paused&&n.play().catch(()=>{});return}let e=new Audio(p(`sounds/silence.wav`));e.loop=!0,e.volume=.01,n=e,e.play().catch(()=>{})}async function _(e,t){try{let n=await(await fetch(p(t))).arrayBuffer();return n.byteLength===0?null:await e.decodeAudioData(n.slice(0))}catch{return null}}async function v(){let e=h();if(!e)return;let n=[];for(let[t,r]of Object.entries(f))n.push(Promise.all(r.map(t=>_(e,t))).then(e=>{let n=e.filter(e=>e!==null);u[t]=n,d[t]=r.map(p)}));n.push(_(e,`sounds/shatter.wav`).then(e=>{u.shatter=e?[e]:[],d.shatter=[p(`sounds/shatter.wav`)]})),await Promise.all(n),Object.values(u).some(e=>e.length>0)||(t=null)}function y(){g();for(let[e,t]of Object.entries(f))d[e]=t.map(p);d.shatter=[p(`sounds/shatter.wav`)],h()&&!t&&(t=v())}function b(e,t,n,r){let i=h();if(!i||s()<=0)return;let a=i.createOscillator(),o=i.createGain();a.type=n,a.frequency.value=e,o.gain.value=r*s(),o.gain.exponentialRampToValueAtTime(1e-4,i.currentTime+t),a.connect(o),o.connect(i.destination),a.start(),a.stop(i.currentTime+t)}function x(e,t,n){let r=h();if(!r||s()<=0)return;let i=Math.floor(r.sampleRate*e),a=r.createBuffer(1,i,r.sampleRate),o=a.getChannelData(0);for(let e=0;e<i;e+=1)o[e]=Math.random()*2-1;let c=r.createBufferSource();c.buffer=a;let l=r.createBiquadFilter();l.type=`highpass`,l.frequency.value=n;let u=r.createGain();u.gain.value=t*s(),u.gain.exponentialRampToValueAtTime(1e-4,r.currentTime+e),c.connect(l),l.connect(u),u.connect(r.destination),c.start()}function ee(e,t){if(s()<=0)return!0;let n=h(),r=u[e];if(n&&r&&r.length>0&&n.state===`running`){let e=n.createBufferSource();e.buffer=r[Math.floor(Math.random()*r.length)],e.playbackRate.value=.96+Math.random()*.08;let i=n.createGain();return i.gain.value=t*s(),e.connect(i),i.connect(n.destination),e.start(),!0}let i=d[e];return i&&i.length>0&&s()>0?(function(e,t){let n=new Audio(e);n.volume=Math.max(0,Math.min(1,t*s())),n.play().catch(()=>{})}(i[Math.floor(Math.random()*i.length)],t),!0):!1}function te(e,t){y(),ee(e,t?1:.7)||(e===`flaker`?(x(.05,t?.08:.05,1400),b(640,.05,`triangle`,.05)):e===`notcher`?(x(.04,t?.07:.045,1800),b(880,.04,`triangle`,.045)):e===`billet`||e===`bopper`?(x(t?.1:.07,t?.1:.06,280),b(e===`billet`?110:140,.12,`sine`,.08)):(x(t?.12:.08,t?.12:.08,900),b(t?180:120,.1,`sine`,.06)))}var ne=[{id:`obsidian`,name:`Obsidian`,origin:`Volcanic glass`,blurb:`Flakes cleanly and takes a razor edge. A heavy blow can split the whole piece.`,toughness:.28,brittleness:.92,flakeEase:.95,body:`#2a2c31`,bodyDark:`#121316`,cortex:`#3d3a36`,scar:`#4a4e58`,sheen:`rgba(210, 220, 235, 0.28)`},{id:`flint`,name:`Flint`,origin:`Chalk country nodule`,blurb:`The classic knapping stone. Predictable, with a thin chalky rind still on the back.`,toughness:.62,brittleness:.42,flakeEase:.7,body:`#7d838c`,bodyDark:`#4c525c`,cortex:`#d8c8aa`,scar:`#949aa4`,sheen:`rgba(230, 226, 214, 0.08)`,finish:`chalk`,flakeReach:1},{id:`ridge`,name:`Flint Ridge chert`,origin:`Ohio Flint Ridge`,blurb:`Gray-blue flint from the ridge. Heat brings out a pink face and a brighter edge.`,toughness:.58,brittleness:.5,flakeEase:.74,body:`#7d8794`,bodyDark:`#454e5a`,cortex:`#d5c4a4`,scar:`#9aa3ae`,sheen:`rgba(226, 232, 238, 0.16)`,finish:`matte`,flakeReach:1},{id:`chert`,name:`Edwards chert`,origin:`River cobble`,blurb:`Tough and a little stubborn. It wants a firmer strike before a flake lets go.`,toughness:.7,brittleness:.4,flakeEase:.62,body:`#c2b194`,bodyDark:`#8a7658`,cortex:`#e4d3b0`,scar:`#d7c7a8`,sheen:`rgba(255, 248, 230, 0.08)`,finish:`matte`,flakeReach:.92},{id:`jasper`,name:`Jasper`,origin:`Iron-rich seam`,blurb:`Dense brown stone. It holds an edge, but a glancing blow leaves a stubborn hinge.`,toughness:.68,brittleness:.46,flakeEase:.58,body:`#8a5a34`,bodyDark:`#54341c`,cortex:`#b88958`,scar:`#a87448`,sheen:`rgba(255, 220, 180, 0.08)`,finish:`matte`,flakeReach:.9,hingeProne:.55},{id:`quartzite`,name:`Quartzite`,origin:`Grainy river stone`,blurb:`Hard and granular. Flakes tear rather than run, so the timing has to be honest.`,toughness:.86,brittleness:.34,flakeEase:.45,body:`#b7a48c`,bodyDark:`#7d6c58`,cortex:`#d9cbb6`,scar:`#cbbba6`,sheen:`rgba(255, 255, 255, 0.1)`,finish:`grain`,flakeReach:.82}],re=[{id:`hammerstone`,name:`Hammerstone`,kind:`Hard hammer`,blurb:`A dense cobble for opening the stone and driving off thick flakes.`,minBite:.09,maxBite:.3,scarWidth:.5,thinning:.12,windowScale:1.05},{id:`billet`,name:`Antler bopper`,kind:`Soft hammer`,blurb:`A cut moose-antler bopper. It spreads the blow and pulls long thinning flakes across the face.`,minBite:.05,maxBite:.18,scarWidth:.58,thinning:.16,windowScale:1},{id:`bopper`,name:`Copper bopper`,kind:`Middle hammer`,blurb:`A copper billet for shaping. Controlled, with less shock than stone on stone.`,minBite:.032,maxBite:.12,scarWidth:.4,thinning:.1,windowScale:.92},{id:`flaker`,name:`Antler tine`,kind:`Pressure flaker`,blurb:`Pressed, not struck. A worn antler tine takes small flakes from the edge, the tip, and the last corrections.`,minBite:.014,maxBite:.06,scarWidth:.0325,thinning:.05,windowScale:.84},{id:`notcher`,name:`Notching tool`,kind:`Pressure notcher`,blurb:`A wooden dowel with a small horseshoe nail in the end. Pressed like the antler tine, it cuts a notch as wide as a pressure flake.`,minBite:.014,maxBite:.06,scarWidth:.0325,thinning:.02,windowScale:.84}];function ie(e){let t=ne.find(t=>t.id===e);if(!t)throw Error(`Unknown stone ${e}`);return t}function ae(e){let t=re.find(t=>t.id===e);if(!t)throw Error(`Unknown tool ${e}`);return t}var oe=`flintknapping-shells`,S={quartzite:{stone:0,heat:16,spall:20},flint:{stone:10,heat:16,spall:24},ridge:{stone:16,heat:18,spall:26},chert:{stone:24,heat:20,spall:30},jasper:{stone:40,heat:24,spall:36},obsidian:{stone:70,heat:null,spall:50}},se={freestyle:10,mousterian:15,levallois:19,stillbay:26,aterian:31,clovis:36,dalton:43,folsom:49,fishtail:58,cahokia:64,solutrean:72},ce={quartzite:1,flint:1.1,ridge:1.2,chert:1.35,jasper:1.55,obsidian:1.8},le=se.solutrean*2;function ue(){try{let e=localStorage.getItem(oe),t=e===null?0:Number(e);return Number.isFinite(t)?Math.max(0,Math.floor(t)):0}catch{return 0}}function de(e){try{localStorage.setItem(oe,String(Math.max(0,Math.floor(e))))}catch{}}function et(){return`<svg class="clamshell" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 21C5.4 21 2.2 15.6 2.8 9.8 3.4 5.2 7.4 2.2 12 1.8c4.6.4 8.6 3.4 9.2 8 .6 5.8-2.6 11.2-9.2 11.2Z" fill="#f6ead6" stroke="#b08958" stroke-width="1.3"/>
    <path d="M12 19.4V4.6M12 19.4 5.6 7.2M12 19.4l6.4-12.2M12 19.4 3.6 12.4M12 19.4l8.4-7" fill="none" stroke="#d2b48a" stroke-width="0.9"/>
    <circle cx="12" cy="16.4" r="2.05" fill="#2c1c12"/>
    <circle cx="12" cy="16.4" r="0.7" fill="#f8f1e4"/>
  </svg>`}function tt(e){return e===0?`Free`:`<span class="price"><span>${e}</span>${et()}</span>`}function nt(e,t,n=`easy`,r=`quartzite`,i){let a=e===`freestyle`?Math.max(1,i??se.freestyle):se[e],o=n===`expert`?.2:n===`moderate`?.1:.07,s=a*(1+Math.max(-1,Math.min(1,(t-90)/10))*o);return e===`freestyle`&&(s=Math.min(s,le)),s*=ce[r],Math.max(1,Math.round(s))}var rt={flint:{body:`#4a5162`,bodyDark:`#262c3a`,scar:`#6d6780`,cortex:`#c4b49a`,toughness:.4,brittleness:.8,flakeEase:.9,flakeReach:1.38,finish:`waxy`,sheen:`rgba(236, 232, 255, 0.42)`},ridge:{body:`#c46a72`,bodyDark:`#7a343c`,scar:`#d4898c`,cortex:`#e0b8a4`,toughness:.42,brittleness:.72,flakeEase:.88,flakeReach:1.2,finish:`waxy`,sheen:`rgba(255, 236, 236, 0.46)`},chert:{body:`#9a5878`,bodyDark:`#5a304c`,scar:`#c4849a`,cortex:`#e0b4c4`,toughness:.46,brittleness:.62,flakeEase:.9,flakeReach:1.16,finish:`glass`,sheen:`rgba(255, 244, 252, 0.58)`},jasper:{body:`#9a2430`,bodyDark:`#4e1018`,scar:`#c44852`,cortex:`#c46a58`,toughness:.44,brittleness:.58,flakeEase:.9,flakeReach:1.18,hingeProne:0,finish:`porcelain`,sheen:`rgba(255, 236, 232, 0.55)`},quartzite:{body:`#c48478`,bodyDark:`#7e4a44`,scar:`#d4a098`,cortex:`#e0b8ae`,toughness:.52,brittleness:.5,flakeEase:.82,flakeReach:1.12,finish:`smooth`,sheen:`rgba(255, 240, 236, 0.4)`}};function it(e){if(e.id===`obsidian`)return e;let t=rt[e.id];return t?{...e,...t,gloss:!0}:e}var C=[{id:`stillbay`,name:`Stillbay Point`,place:`Southern Africa`,blurb:`A leaf-shaped biface with a rounded base and a careful, even edge.`,outline:[[0,-1],[.16,-.74],[.3,-.34],[.34,.08],[.26,.4],[.12,.56],[0,.62],[-.12,.56],[-.26,.4],[-.34,.08],[-.3,-.34],[-.16,-.74]]},{id:`aterian`,name:`Aterian Tanged Point`,place:`North Africa`,blurb:`A leaf blade that narrows into a stem, made to be hafted.`,outline:[[0,-1],[.2,-.7],[.34,-.28],[.32,.12],[.16,.32],[.1,.4],[.1,.62],[.06,.7],[-.06,.7],[-.1,.62],[-.1,.4],[-.16,.32],[-.32,.12],[-.34,-.28],[-.2,-.7]]},{id:`levallois`,name:`Levallois Point`,place:`Prepared core`,blurb:`A triangular point with straight sides and a broad, level base.`,outline:[[0,-.98],[.16,-.62],[.32,-.12],[.44,.42],[.4,.56],[0,.58],[-.4,.56],[-.44,.42],[-.32,-.12],[-.16,-.62]]},{id:`mousterian`,name:`Mousterian Point`,place:`Middle Paleolithic`,blurb:`A broader triangular point, thick through the middle, with a sturdy base.`,outline:[[0,-.86],[.2,-.52],[.38,-.08],[.48,.34],[.4,.56],[.16,.64],[0,.66],[-.16,.64],[-.4,.56],[-.48,.34],[-.38,-.08],[-.2,-.52]]},{id:`solutrean`,name:`Solutrean Laurel-Leaf Point`,place:`Ice Age Europe`,blurb:`A long, thin laurel leaf, widest through the middle and pointed at both ends.`,outline:[[0,-1.04],[.14,-.62],[.24,-.16],[.26,.16],[.16,.58],[0,.96],[-.16,.58],[-.26,.16],[-.24,-.16],[-.14,-.62]]},{id:`clovis`,name:`Clovis Point`,place:`North America`,blurb:`A lance-shaped point, widest near the base, with a concave hafting end.`,outline:[[0,-1.02],[.18,-.66],[.32,-.18],[.4,.28],[.36,.54],[.2,.46],[0,.36],[-.2,.46],[-.36,.54],[-.4,.28],[-.32,-.18],[-.18,-.66]]},{id:`folsom`,name:`Folsom Point`,place:`North America`,blurb:`A smaller lance point with a deep concave base and a slight waist.`,outline:[[0,-.92],[.14,-.58],[.24,-.12],[.26,.22],[.22,.4],[.28,.54],[.16,.46],[0,.34],[-.16,.46],[-.28,.54],[-.22,.4],[-.26,.22],[-.24,-.12],[-.14,-.58]]},{id:`dalton`,name:`Dalton Point`,place:`North America`,blurb:`A lance point with a concave base, a lightly flared haft, and a serrated edge.`,serrated:!0,outline:[[0,-.98],[.16,-.62],[.28,-.16],[.32,.22],[.28,.42],[.34,.56],[.18,.48],[0,.4],[-.18,.48],[-.34,.56],[-.28,.42],[-.32,.22],[-.28,-.16],[-.16,-.62]]},{id:`cahokia`,name:`Cahokia Tri-Notched Arrowhead`,place:`Mississippi valley`,blurb:`A triangular arrowhead with a notch on each side and one in the base.`,outline:[[0,-.94],[.22,-.5],[.4,.02],[.46,.34],[.34,.3],[.4,.5],[.36,.64],[.18,.52],[0,.42],[-.18,.52],[-.36,.64],[-.4,.5],[-.34,.3],[-.46,.34],[-.4,.02],[-.22,-.5]]},{id:`fishtail`,name:`Fishtail Point (Fell's Cave)`,place:`South America`,blurb:`A pointed blade on a narrow stem that flares into a fishtail base.`,outline:[[0,-1],[.18,-.64],[.32,-.18],[.3,.16],[.14,.32],[.12,.48],[.28,.6],[.22,.72],[0,.64],[-.22,.72],[-.28,.6],[-.12,.48],[-.14,.32],[-.3,.16],[-.32,-.18],[-.18,-.64]]}],at=new Map;function ot(e){let t=C.find(t=>t.id===e);if(!t)throw Error(`Unknown point ${e}`);return t}function st(e,t,n){let r=at.get(e);if(r&&r.length===t)return r;let i=ot(e),a=[];for(let e=0;e<t;e+=1){let t=n(e),r=lt(i.outline,Math.cos(t),Math.sin(t));if(i.serrated){let n=Math.abs(Math.atan2(Math.sin(t+Math.PI/2),Math.cos(t+Math.PI/2)));n>.4&&n<2.35&&(r+=Math.sin(e*1.85)*.012)}a.push(r)}return at.set(e,a),a}function ct(e){return ot(e).outline.map(([e,t],n)=>`${n===0?`M`:`L`} ${(e*42).toFixed(1)} ${(t*42).toFixed(1)}`).join(` `)+` Z`}function lt(e,t,n){let r=1/0;for(let i=0;i<e.length;i+=1){let[a,o]=e[i],[s,c]=e[(i+1)%e.length],l=ut(t,n,a,o,s,c);l!==null&&l<r&&(r=l)}return Number.isFinite(r)?r:.4}function ut(e,t,n,r,i,a){let o=i-n,s=a-r,c=e*s-t*o;if(Math.abs(c)<1e-8)return null;let l=(n*s-r*o)/c,u=(n*t-r*e)/c;return l>.001&&u>=0&&u<=1?l:null}var dt=[{id:`teardrop`,name:`teardrop`,symmetric:!0,pay:40,bonus:8},{id:`leaf`,name:`leaf`,symmetric:!0,pay:52,bonus:8},{id:`crescent`,name:`crescent`,symmetric:!0,pay:68,bonus:12},{id:`fish`,name:`fish`,symmetric:!1,pay:88,bonus:15},{id:`bird`,name:`bird`,symmetric:!1,pay:100,bonus:15},{id:`turtle`,name:`turtle`,symmetric:!1,pay:116,bonus:18},{id:`bear`,name:`bear`,symmetric:!1,pay:132,bonus:18}],w=128,en=.1;function tn(e){return e/w*Math.PI*2-Math.PI}function T(e){let t=[];for(let n=0;n<w;n+=1)t.push(Math.max(.18,e(tn(n))));return t}var nn={teardrop:T(function(e){let t=(Math.sin(e)+1)/2,n=Math.max(0,-Math.sin(e));return .34+t*.34-n*.04}),leaf:T(function(e){let t=Math.abs(Math.sin(e)),n=Math.abs(Math.cos(e));return .28+t*.46+n*.04}),crescent:T(function(e){let t=Math.max(0,Math.cos(e)),n=Math.abs(Math.sin(e)),r=Math.max(0,-Math.cos(e));return .3+t*.34+n*.16-r*.08}),fish:T(function(e){let t=Math.cos(e),n=Math.sin(e),r=.34+Math.max(0,t)*.1;return t<-.15&&(r=.3+Math.abs(n)*.28),t<-.55&&(r=.22+Math.abs(n)*.42),t>.55&&(r=.4-Math.abs(n)*.08),r+=Math.max(0,n)*.04}),bird:T(function(e){let t=Math.cos(e),n=Math.sin(e),r=.4;return t<-.25&&n>-.05&&(r=.58),t<-.62&&(r=.7),t>.35&&(r=.52+Math.max(0,-n)*.08),n>.45&&(r=.5),n<-.35&&t>-.1&&(r=.46),r}),turtle:T(function(e){let t=Math.cos(e),n=Math.sin(e),r=.4+Math.abs(t)*.06;t>.48&&Math.abs(n)<.34&&(r=.68);for(let t of[.85,2.25,-.85,-2.25]){let n=Math.abs(Math.atan2(Math.sin(e-t),Math.cos(e-t)));n<.32&&(r+=(1-n/.32)*.18)}return n>.15&&(r+=.02),r}),bear:T(function(e){let t=Math.cos(e),n=Math.sin(e),r=.44;return n>.25&&(r=.5),t<-.15&&n>-.05&&n<.42&&(r=.58),t<-.45&&n>-.02&&n<.28&&(r=.74),t<-.2&&n>.38&&(r=.6),n<-.28&&t>-.35&&t<.05&&(r=.66),n<-.28&&t>.18&&t<.55&&(r=.64),n<-.05&&t>-.12&&t<.16&&(r=.4),t>.48&&(r=.5),r})};function rn(e){let t=e.reduce((e,t)=>e+t,0)/Math.max(e.length,1),n=Math.max(t,.001);return e.map(e=>e/n)}function an(e,t,n){let r=[];for(let i=0;i<w;i+=1){let a=n?(t-i+256)%w:(i+t)%w;r.push(e[a]??0)}return r}function on(e,t){let n=1/0;for(let r of[!1,!0])for(let i=0;i<w;i+=2){let a=an(t,i,r),o=0;for(let t=0;t<w;t+=1)o+=Math.abs((e[t]??0)-(a[t]??0));n=Math.min(n,o/w)}return n}function sn(e){let t=rn(e),n=t.reduce((e,t)=>e+Math.abs(t-1),0)/Math.max(t.length,1),r=1/0,i=null;for(let e of dt){let n=on(t,rn(nn[e.id]));n<r&&(r=n,i=e)}let a=r<=en&&r+.025<n&&r<n*.82,o=a?Math.max(0,Math.min(1,1-r/en)):0;return{style:a?i:null,match:o,error:r}}var cn=`clovis`,E=!1,D=.24;function ln(e){cn=e,E=!1}function un(e){E=e}function dn(){return E}function O(e){return e/128*Math.PI*2-Math.PI}function er(e){let t=(tr(e)+Math.PI)/(Math.PI*2);return Math.round(t*128)%128}function tr(e){let t=e;for(;t<=-Math.PI;)t+=Math.PI*2;for(;t>Math.PI;)t-=Math.PI*2;return t}function k(e,t){return Math.abs(tr(e-t))}function A(e){let t=st(cn,128,O),n=(tr(e)+Math.PI)/(Math.PI*2)*128,r=Math.floor(n)%128,i=(r+1)%128,a=n-Math.floor(n);return t[r]*(1-a)+t[i]*a}function nr(e){let t=[],n=[];for(let r=0;r<128;r+=1){let i=O(r),a=1.2+(.035*Math.sin(i*3+e)+.022*Math.sin(i*5-e*1.7)+.012*Math.cos(i*8+e*.4));t.push(a),n.push(a)}return ar(t,n,1)}function rr(e){let t=Math.abs(Math.floor(e))%5,n=[],r=[];for(let i=0;i<128;i+=1){let a=O(i),o=Math.max(.08,A(a)),s=N(o*ir(t,a,e),o+.035,o*1.5);n.push(s),r.push(s)}return ar(n,r,.72)}function ir(e,t,n){let r=.04*Math.sin(t*5+n)+.025*Math.cos(t*3-n*.4);if(e===0){let e=Math.cos(t-.35)>.55?-.16:.08;return 1.28+.16*Math.cos(t*2+.4)+e+r}return e===1?1.16+.3*Math.abs(Math.cos(t))-.04*Math.abs(Math.sin(t))+r:e===2?1.26+Math.cos(t*3-.5)*.18+Math.max(0,Math.sin(t))*.08+r:e===3?1.28+.2*Math.sin(t-.8)+.08*Math.cos(t*2)+r:1.26+.18*Math.sin(t*2+.6)+.1*Math.cos(t*3.2)+r}function ar(e,t,n){return{radii:e,original:t,thickness:n,scars:[],flaws:[],strikes:0,cleanFlakes:0,broken:!1,breakAngle:0,toolsUsed:[],notches:Array.from({length:128},()=>!1)}}function or(e){let t=0;for(let n=0;n<128;n+=1){let r=E?D:A(O(n));t+=Math.max(0,e.radii[n]-r)}return t}function sr(e){if(E)return 0;let t=0;for(let n=0;n<128;n+=1)e.notches?.[n]||(t+=Math.max(0,A(O(n))-e.radii[n]));return t}function cr(e,t){let n=0,r=0;for(let i=-4;i<=4;i+=1){let a=(t+i+128)%128,o=1-Math.abs(i)/5,s=E?D:A(O(a));n+=Math.max(0,e.radii[a]-s)*o,r+=o}return n/r}function lr(e,t){return e.flaws.some(e=>e.kind===`step`&&k(e.angle,t)<.38)}function ur(e,t){e.flaws=e.flaws.filter(e=>!(e.kind===`step`&&k(e.angle,t)<.38))}function dr(e,t){return .95**function(e,t){return e.flaws.filter(e=>e.kind===`zone`&&k(e.angle,t)<.38).length}(e,t)}function ei(e,t=`easy`,n=1){let r=e?.15:.25,i=.1;t===`easy`&&(r*=.8,i*=2),t===`moderate`&&(r*=.595,i*=2),r*=n;let a=Math.max(0,1-r-i),o=(r+a)/2,s=.5;return{green0:s-r/2,green1:s+r/2,yellow0:s-o,yellow1:s+o}}function ti(e,t,n=`easy`,r=1){let i=ei(t,n,r);return e>=i.green0&&e<=i.green1?`green`:e>=i.yellow0&&e<=i.yellow1?`yellow`:`red`}function j(e,t){return e.minBite+t*(e.maxBite-e.minBite)}function ni(e,t,n,r,i,a,o,s,c=`easy`,l=0){e.strikes+=1,e.toolsUsed||=[],e.toolsUsed.includes(n.id)||e.toolsUsed.push(n.id);let u=cr(e,r.index),d=(n.id===`flaker`||n.id===`notcher`)&&s!==void 0,f=d?N(s??.5,0,1):void 0,p=d?.42+f*.7:1,m=lr(e,r.angle),h=dr(e,r.angle);if(c===`expert`)return ii(e,t,n,r,i,a,o,f,p,u,l,h);let g=ti(a,m,c,h),_=d?ti(f,m,c,h):`green`;if(i<.28)return ea(e,r,.012),e.flaws.push({angle:r.angle,kind:`nick`}),{kind:`glance`,title:`Glancing blow`,detail:`The strike landed off the platform. Only a chip came away.`,quality:i};if(g===`red`||_===`red`){let s=N(.32+t.brittleness*.4+(1-e.thickness)*.2,.28,.82);if(Math.random()<s)return e.broken=!0,e.breakAngle=r.angle,{kind:`shatter`,title:`The stone broke`,detail:`The blow landed in the red and the point split.`,quality:0};let c=M(e,r,n,j(n,a)*(.7+t.flakeEase*.2)*p,i*.55,!0,o,f,t.flakeReach);return e.flaws.push({angle:r.angle,kind:`hinge`}),c&&ta(e)?(e.broken=!0,e.breakAngle=r.angle,{kind:`shatter`,title:`The edge gave way`,detail:`The flake drove past the line and the point snapped.`,quality:0}):{kind:`overshot`,title:`Heavy blow`,detail:`The strike landed in the red. The flake ran hard, and the point held.`,quality:i*.45}}if(g===`yellow`||_===`yellow`)return M(e,r,n,j(n,a)*.34*i*p*(.82+t.flakeEase*.18),i*.45,!1,o,f,t.flakeReach),(t.hingeProne??0)>0&&Math.random()<(t.hingeProne??0)?(e.flaws.push({angle:r.angle,kind:`hinge`}),{kind:`hinge`,title:`Hinge fracture`,detail:`The stone hinged and left a blunt step in the face.`,quality:i*.35}):(lr(e,r.angle)||e.flaws.push({angle:r.angle,kind:`step`}),{kind:`short`,title:`Step fracture`,detail:`The blow landed in the yellow and left a step. The green band stays narrow here until that step is struck off.`,quality:i*.4});let v=N(i*.62+.3,0,1),y=Math.min(u*(.55+v*.4),j(n,a));return M(e,r,n,Math.max(.008,y*(.75+t.flakeEase*.25)*p),v,!1,o,f,t.flakeReach),e.thickness=N(e.thickness-n.thinning*(.35+v*.65)*.28,.18,1),v>.72&&(e.cleanFlakes+=1),ur(e,r.angle),ta(e)?(e.broken=!0,e.breakAngle=r.angle,{kind:`shatter`,title:`The point snapped`,detail:`Too much stone came off a narrow section.`,quality:0}):{kind:`clean`,title:n.id===`notcher`?`Clean notch`:v>.86?`Clean flake`:`Flake ran`,detail:n.id===`notcher`?`The nail pressed a clean notch into the edge.`:v>.86?`The flake followed the face and left a smooth scar.`:`Stone came away, with a slightly uneven scar.`,quality:v}}function ri(e,t,n){let r=ei(t,`easy`,n);if(e>=r.green0&&e<=r.green1)return 0;let i=e<r.green0?r.green0:r.green1;return N(Math.abs(e-i)/.5,0,1)}function ii(e,t,n,r,i,a,o,s,c,l,u,d){let f=lr(e,r.angle),p=N(1-i,0,1),m=ri(a,f,d),h=s===void 0?0:ri(s,f,d),g=Math.max(p,m,h),_=s!==void 0;if(g>.35&&u>=.85)return e.broken=!0,e.breakAngle=r.angle,{kind:`shatter`,title:`The stone broke`,detail:`The strike missed by more than a third, and the nearly finished point split.`,quality:0};if(g>=.2)return M(e,r,n,j(n,a)*.4*Math.max(.25,i)*c,i*.4,m>=p&&a>.5,o,s,t.flakeReach),_&&h>=m&&h>=p?(e.flaws.push({angle:r.angle,kind:`hinge`}),{kind:`short`,title:n.id===`notcher`?`Bad notch`:`Bad flake length`,detail:n.id===`notcher`?`The notch was pressed the wrong amount and left a flawed cut.`:`The pressure flake ran the wrong length and left a flawed scar.`,quality:i*.35}):a>.5&&m>=p?(e.flaws.push({angle:r.angle,kind:`hinge`}),{kind:`overshot`,title:`Overshot`,detail:`The blow was too strong. The flake ran past the place it should have stopped.`,quality:i*.35}):(e.flaws.push({angle:r.angle,kind:`hinge`}),{kind:`hinge`,title:`Hinge fracture`,detail:`The flake hinged and left a blunt step in the face.`,quality:i*.35});if(g>=.08)return M(e,r,n,Math.max(.008,Math.min(l*.35,j(n,a)*.7)*c),i*.5,!1,o,s,t.flakeReach),e.flaws.push({angle:r.angle,kind:`zone`}),{kind:`hinge`,title:`Major flaw`,detail:`The strike was off. That section of the point now has a smaller hit zone.`,quality:i*.45};let v=N(i*.62+.3,0,1),y=Math.min(l*(.55+v*.4),j(n,a));return M(e,r,n,Math.max(.008,y*(.75+t.flakeEase*.25)*c),v,!1,o,s,t.flakeReach),e.thickness=N(e.thickness-n.thinning*(.35+v*.65)*.28,.18,1),v>.72&&(e.cleanFlakes+=1),ur(e,r.angle),ta(e)?(e.broken=!0,e.breakAngle=r.angle,{kind:`shatter`,title:`The point snapped`,detail:`Too much stone came off a narrow section.`,quality:0}):{kind:`clean`,title:n.id===`notcher`?`Clean notch`:`Clean flake`,detail:n.id===`notcher`?`The nail pressed a clean notch into the edge.`:`The flake followed the face and left a smooth scar.`,quality:v}}function ai(e,t,n=`easy`,r=!0){let i=n===`expert`?.75:n===`moderate`?.88:1,a=or(e)/Math.max(t,.001)*i,o=sr(e)*i,s=li(e)*i,c=e.flaws.length*5.2*i,l=Math.max(0,e.thickness-.24)*46*i,u=si(e,r);if(E){let t=sn(e.radii),n=N(1-a,0,1),i=!t.style||t.style.symmetric,o=100-(1-n)*48-l-(i?s*52:0)-c;t.style&&(o+=t.style.bonus*(.55+t.match*.45)),u>0&&(o=Math.min(o,96-u));let d=Math.round(N(o,0,100)),f=t.style?Math.round(t.style.pay*(.78+t.match*.22)):Math.max(1,Math.round(d/100*18)),p=t.style?.name??null;return{score:d,title:p?d>=70?`A freestyle ${p}`:`A rough freestyle ${p}`:d>=80?`A freestyle piece`:d>=60?`A freestyle biface`:`A freestyle blank`,detail:ci(u,r,p?`The outline reads as a ${p}. The grade follows that shape, the thickness, and how clean the scars ran.`:`No set outline matched. The grade follows the thickness, the balance of the edge, and how clean the scars ran.`),payBase:f,styleName:p}}let d=100-a*118-o*64-s*46-c-l;u>0&&(d=Math.min(d,96-u));let f=Math.round(N(d,0,100));return f>=88?{score:f,title:`A finished point`,detail:ci(u,r,`The edges meet, the faces are thin, and the scars run clean.`),payBase:0,styleName:null}:f>=74?{score:f,title:`A serviceable point`,detail:`It would hunt. A few scars still stand proud of the face.`,payBase:0,styleName:null}:f>=56?{score:f,title:`A rough biface`,detail:`The shape is there. The edges and the thickness still need work.`,payBase:0,styleName:null}:{score:f,title:`A worked blank`,detail:`Stone came off, but the piece never settled into a point.`,payBase:0,styleName:null}}function oi(e){let t=new Set(e.toolsUsed??[]);for(let n of e.scars)t.add(n.tool);return t}function si(e,t){let n=oi(e),r=0;return t&&!n.has(`hammerstone`)&&(r+=1),!n.has(`billet`)&&!n.has(`bopper`)&&(r+=1),n.has(`flaker`)||(r+=1),r}function ci(e,t,n){return e<=0?n:t?`${n} A perfect score needs the hammerstone, one bopper, and the antler tine.`:`${n} A perfect score needs one bopper and the antler tine.`}function li(e){let t=0;for(let n=0;n<128;n+=1){let r=O(n),i=er(Math.PI-r);t+=Math.abs(e.radii[n]-e.radii[i])}return t/128}function M(e,t,n,r,i,a,o,s,c=1){return n.id===`notcher`&&s!==void 0?(ui(e,t,n,s,i,o),!1):di(e,t,n,r,i,a,o,s,c)}function ui(e,t,n,r,i,a){let o=n.scarWidth,s=function(e,t){return e.scarWidth*3*N(t,0,1)}(n,r);e.notches&&e.notches.length===128||(e.notches=Array.from({length:128},()=>!1));for(let n=0;n<128;n+=1){let r=k(O(n),t.angle);if(r>o)continue;let i=Math.cos(r/o*(Math.PI/2))**2,a=E?D:A(O(n)),c=E?D:Math.max(.2,a*.62),l=e.radii[n]-s*i;e.radii[n]=Math.max(c,l),!E&&e.radii[n]<a-.004&&(e.notches[n]=!0),E&&(e.notches[n]=!0)}e.scars.push({angle:t.angle,travel:a,depth:s,width:o,quality:i,tool:n.id,length:Math.max(.04,s),reachScale:1}),e.scars.length>48&&e.scars.shift()}function di(e,t,n,r,i,a,o,s,c=1){let l=n.scarWidth*(.75+i*.35)*Math.max(.75,c),u=!1;for(let n=0;n<128;n+=1){let i=k(O(n),t.angle);if(i>l)continue;let o=Math.cos(i/l*(Math.PI/2))**2,s=E?D:A(O(n)),c=E?D:a?s*.62:Math.min(e.radii[n],s+.012),d=e.radii[n]-r*o;!E&&d<s-.01&&(u=!0),e.radii[n]=Math.max(c,d)}return e.scars.push({angle:t.angle,travel:o,depth:r,width:l,quality:i,tool:n.id,length:s===void 0?void 0:function(e){return .06+N(e,0,1)*.34}(s)*c,reachScale:c}),e.scars.length>48&&e.scars.shift(),u}function ea(e,t,n){for(let r=0;r<128;r+=1){let i=k(O(r),t.angle);if(i>.12)continue;let a=1-i/.12;e.radii[r]=Math.max(.2,e.radii[r]-n*a)}}function ta(e){for(let t=0;t<128;t+=1){let n=E?D:A(O(t));if(e.radii[t]<(E?.2:n*.58))return!0}return e.thickness<.16}function N(e,t,n){return Math.min(n,Math.max(t,e))}var na=`flintknapping-tutorial-seen`,ra=`flintknapping-progress`,ia=`flintknapping-play-ms`,aa=`flintknapping-ad-due`,oa=document.querySelector(`#app`);if(!oa)throw Error(`Missing #app`);var P=oa,F=128,I={screen:`stone`,stoneId:null,pointId:null,blank:`cobble`,heated:!1,difficulty:`easy`,difficultyPicked:!1,toolId:null,shells:ue(),sold:!1,paid:0,piece:null,startMass:1,seed:1,phase:`place`,spot:null,accuracy:0,power:0,length:.5,travel:0,result:null,grade:null,lockUntil:0,tutorial:!1,resumePlay:!1,settingsOpen:!1,breakSaved:!1,ad:null,adNote:``,saveWarn:!1,pointInfo:!1,stoneInfo:!1,toolInfo:!1,blankPicked:!1,heatPicked:!1},L={arrow:0,arrowDir:1,ball:0,ballDir:1,slider:0,sliderDir:1,circleR:64,aimR:64,targetR:7,dotR:8},R=ua(ia,0),sa=ua(aa,0)||eo(),ca=0,z=null,B=null,V=[],H=0,la=0,U={cx:0,cy:0,scale:1,width:0,height:0};function W(){if(!I.stoneId)throw Error(`No stone selected`);let e=ie(I.stoneId);return I.heated?it(e):e}function G(){return`<div class="top-end"><p class="purse" aria-label="${I.shells} shells"><span>${I.shells}</span>${et()}</p></div>`}function ua(e,t){try{let n=localStorage.getItem(e),r=n===null?t:Number(n);return Number.isFinite(r)?r:t}catch{return t}}function da(e,t){try{localStorage.setItem(e,String(Math.max(0,Math.round(t))))}catch{}}function eo(){return 18e4+Math.floor(Math.random()*12e4)}function K(){ca&&(R+=Math.max(0,Date.now()-ca)),ca=I.screen===`play`&&document.visibilityState===`visible`?Date.now():0,da(ia,R),da(aa,sa)}function to(){K(),R>=sa&&(I.ad=`interstitial`)}function no(){if(!I.pointId||!I.grade)return 0;let e=nt(I.pointId,I.grade.score,I.difficulty,I.stoneId??`quartzite`,I.grade.payBase);return I.breakSaved&&I.difficulty===`expert`?Math.max(1,Math.round(e*.75)):e}var ro=!1;function io(){return window.webkit?.messageHandlers?.flintAds??null}function ao(){let e=io();e&&(document.body.classList.add(`native-ads`),e.postMessage({banner:I.screen!==`play`}),I.ad&&!I.saveWarn&&!ro&&(ro=!0,e.postMessage({show:I.ad})))}function oo(){R=0,sa=eo(),da(ia,R),da(aa,sa)}function so(){let e=I.screen===`play`||io()?``:`<aside class="ad-banner" aria-label="Test ad"><span>Test ad</span></aside>`,t=I.settingsOpen?`<div class="settings-panel" role="dialog" aria-label="Settings">
        <p class="settings-title">Noise</p>
        <label class="settings-volume">Volume
          <input id="noise-volume" type="range" min="0" max="100" value="${Math.round(a*100)}" />
        </label>
        <button class="secondary bark" data-action="toggle-noise" type="button">${c()?`Turn noise on`:`Turn noise off`}</button>
        <button class="primary bark" data-action="close-settings" type="button">Close</button>
      </div>`:``,n=I.saveWarn?`<div class="ad-overlay" role="dialog" aria-label="Expert save warning">
        <div class="test-ad">
          <p class="ad-kicker">Expert penalty</p>
          <p>Saving this broken point on Expert cuts its sale price by 25%.</p>
          <div class="tutorial-actions">
            <button class="secondary bark" data-action="cancel-save" type="button">Cancel</button>
            <button class="primary bark" data-action="confirm-save" type="button">Watch test ad</button>
          </div>
        </div>
      </div>`:``,r=I.adNote?`<p class="ad-note">${I.adNote}</p>`:``;return`${e}${t}${n}${I.ad&&!io()?`<div class="ad-overlay" role="dialog" aria-label="Test ad">
        <div class="test-ad">
          <p class="ad-kicker">Test ad</p>
          <p>${I.ad===`interstitial`?`A full-screen ad will play here after the game is finished.`:I.ad===`double`?`Finish this test ad to sell the point for double shells.`:`Finish this test ad to save the broken point.`}</p>
          <div class="tutorial-actions">
            ${I.ad===`interstitial`?`<button class="primary bark" data-action="close-ad" type="button">Close</button>`:`<button class="secondary bark" data-action="cancel-ad" type="button">Cancel</button>
                   <button class="primary bark" data-action="finish-ad" type="button">Finish test ad</button>`}
          </div>
        </div>
      </div>`:``}${r}`}function co(){if(!I.stoneId)return 0;let e=S[I.stoneId],t=e.stone;return I.blank===`spall`&&(t+=e.spall),I.heated&&e.heat!==null&&(t+=e.heat),t}function lo(){if(!I.toolId)throw Error(`No tool selected`);return ae(I.toolId)}function q(){if(!I.piece)throw Error(`No piece`);return I.piece}function J(){return I.piece?function(e,t){let n=1-or(e)/Math.max(t,.001),r=1-e.thickness;return N(n*.78+r*.22,0,1)}(I.piece,I.startMass):0}function Y(){return I.difficulty===`moderate`?1.15:1}function uo(){return J()>=(I.pointId===`freestyle`?.4:.62)}function es(){return!I.spot||!I.piece?L.targetR:L.targetR*dr(I.piece,I.spot.angle)}function ts(){return I.toolId===`flaker`||I.toolId===`notcher`}function X(){K(),sl(),B=z=null,P.innerHTML=I.screen===`stone`?function(){let e=ne.map(e=>`
      <button class="stone-example ${I.stoneId===e.id?`selected`:``}" data-stone="${e.id}" type="button" aria-label="${e.name}">
        ${is(e.id)}
      </button>
    `).join(``);return`
    <main class="shell quarry-shell">
      ${rs()}
      <header class="topbar">
        <span></span>
        <button class="settings-btn" data-action="open-settings" type="button" aria-label="Settings">Settings</button>
        ${G()}
      </header>
      <div class="hide">
        
    <svg class="hide-shape" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M7 8 C16 2 28 6 40 3 C54 0 66 5 78 3 C90 1 97 8 98 18 C100 34 96 50 99 66 C101 80 94 94 80 97 C64 100 46 96 30 99 C14 101 4 92 3 78 C1 60 4 44 2 28 C1 16 3 12 7 8 Z" fill="#c4a078"/>
      <path d="M9 10 C18 5 30 8 42 5 C55 2 67 7 79 5 C89 3 95 10 96 19 C98 34 94 50 97 65 C98 78 92 91 79 94 C64 97 46 93 31 96 C16 98 7 89 6 76 C4 59 7 44 5 29 C4 18 6 14 9 10 Z" fill="#8a5534"/>
      <path d="M18 16 C32 12 48 18 64 14 C78 11 88 18 90 28 C86 24 74 22 62 26 C46 30 32 24 20 28 Z" fill="#a56a42" opacity="0.45"/>
      <path d="M50 8 C49 30 52 52 48 74 C46 86 50 94 49 96" fill="none" stroke="#5c3422" stroke-width="1.4" opacity="0.35"/>
      <path d="M14 22 C22 40 16 62 22 82 M86 20 C78 42 84 64 78 84" fill="none" stroke="#6a3e28" stroke-width="0.8" opacity="0.28"/>
    </svg>
  
        <div class="stone-grid">${e}</div>
      </div>
      ${os()}
    </main>
  `}():I.screen===`point`?function(){let e=[ls(`freestyle`,`Freestyle`),...C.map(e=>ls(e.id,e.name))].join(``);return`
    <main class="shell point-shell">
      <header class="topbar">
        <button class="arrow-btn" data-action="blank" type="button" aria-label="Back">${Q()}</button>
        ${G()}
      </header>
      <div class="sheep">
        
    <svg class="sheep-shape" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M8 10 C16 3 28 7 40 4 C54 1 66 6 78 4 C90 2 97 9 98 20 C100 36 96 52 99 68 C100 82 93 95 79 97 C63 100 46 96 30 98 C14 100 4 91 3 76 C1 58 5 42 3 26 C2 16 4 13 8 10 Z" fill="#f7f1e6"/>
      <path d="M11 13 C20 7 32 10 44 7 C57 4 68 9 80 7 C90 5 95 12 96 22 C97 37 94 52 96 66 C97 79 91 91 78 94 C63 96 47 93 32 95 C17 97 8 88 7 75 C5 58 8 43 6 28 C5 18 7 16 11 13 Z" fill="#efe4d2"/>
      <path d="M14 18 C28 10 46 20 64 14 C78 10 90 18 94 28" fill="none" stroke="#d9c7ad" stroke-width="1.6"/>
      <path d="M12 34 C28 26 48 36 66 30 C80 26 92 34 96 44" fill="none" stroke="#e0d0b8" stroke-width="1.5"/>
      <path d="M10 52 C28 44 50 54 70 48 C84 44 94 52 96 62" fill="none" stroke="#d9c7ad" stroke-width="1.6"/>
      <path d="M12 70 C30 64 52 74 72 68 C86 64 94 72 96 80" fill="none" stroke="#e0d0b8" stroke-width="1.5"/>
      <path d="M16 86 C34 80 54 88 74 82 C86 78 92 84 94 90" fill="none" stroke="#d9c7ad" stroke-width="1.4"/>
    </svg>
  
        <div class="point-grid">${e}</div>
      </div>
      ${us()}
    </main>
  `}():I.screen===`blank`?tc():I.screen===`tool`?function(){let e=re.map(e=>`
      <button class="tool-example ${I.toolId===e.id?`selected`:``}" data-tool="${e.id}" type="button" aria-label="${e.name}">
        ${as(e.id)}
      </button>
    `).join(``);return`
    <main class="shell pouch-shell">
      <div class="pouch">
      <div class="pouch-mouth" aria-hidden="true">
        <svg viewBox="0 0 400 54" preserveAspectRatio="none">
          <path d="M18 28 C70 8 140 40 200 22 C260 6 330 36 382 20" fill="none" stroke="#d7b48a" stroke-width="4"/>
          <path d="M18 28 C70 8 140 40 200 22 C260 6 330 36 382 20" fill="none" stroke="#6a4228" stroke-width="1.5"/>
          <circle cx="48" cy="24" r="3.2" fill="#2a160e"/>
          <circle cx="96" cy="30" r="3.2" fill="#2a160e"/>
          <circle cx="148" cy="26" r="3.2" fill="#2a160e"/>
          <circle cx="200" cy="22" r="3.2" fill="#2a160e"/>
          <circle cx="252" cy="24" r="3.2" fill="#2a160e"/>
          <circle cx="304" cy="30" r="3.2" fill="#2a160e"/>
          <circle cx="352" cy="24" r="3.2" fill="#2a160e"/>
          <path d="M196 24 C190 40 176 50 168 52" fill="none" stroke="#c4a070" stroke-width="3"/>
          <path d="M206 24 C214 40 232 50 242 52" fill="none" stroke="#c4a070" stroke-width="3"/>
        </svg>
      </div>
      <header class="topbar">
        <button class="arrow-btn" data-action="${I.resumePlay?`resume`:`point`}" type="button" aria-label="Back">${Q()}</button>
        ${G()}
      </header>
      <div class="tool-grid">${e}</div>
      </div>
      ${nc()}
    </main>
  `}():I.screen===`diff`?`
    <main class="shell diff-shell">
      <header class="topbar">
        <button class="arrow-btn" data-action="tool-back" type="button" aria-label="Back">${Q()}</button>
        ${G()}
      </header>
      <div class="diff-hide">
        
    <svg class="deer-hide" viewBox="0 0 200 300" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <path d="M100 12 C110 12 114 22 112 32 C128 36 150 28 170 22 C184 18 194 28 186 40 C176 50 164 50 154 58 C168 74 176 100 178 128 C182 156 188 174 196 190 C200 200 192 210 182 204 C170 196 164 184 160 174 C160 200 166 226 172 248 C176 262 168 274 156 268 C146 264 142 248 140 232 C128 248 114 258 100 262 C86 258 72 248 60 232 C58 248 54 264 44 268 C32 274 24 262 28 248 C34 226 40 200 40 174 C36 184 30 196 18 204 C8 210 0 200 4 190 C12 174 18 156 22 128 C24 100 32 74 46 58 C36 50 24 50 14 40 C6 28 16 18 30 22 C50 28 72 36 88 32 C86 22 90 12 100 12 Z" fill="#d8b48a"/>
      <path d="M100 20 C107 20 110 28 108 36 C122 40 142 34 160 28 C170 26 178 34 172 42 C164 50 154 50 146 58 C158 72 164 96 166 122 C170 148 174 164 180 178 C176 186 168 180 162 172 C160 196 164 220 168 240 C170 250 164 258 156 254 C148 250 146 236 144 222 C132 236 116 246 100 248 C84 246 68 236 56 222 C54 236 52 250 44 254 C36 258 30 250 32 240 C36 220 40 196 38 172 C32 180 24 186 20 178 C26 164 30 148 34 122 C36 96 42 72 54 58 C46 50 36 50 28 42 C22 34 30 26 40 28 C58 34 78 40 92 36 C90 28 93 20 100 20 Z" fill="#b78450"/>
      <path d="M70 78 C88 68 114 68 132 80 C120 86 104 82 90 88 C78 92 70 86 70 78 Z" fill="#c99662" opacity="0.5"/>
      <path d="M100 34 C98 90 104 150 98 206 C96 228 102 246 100 254" fill="none" stroke="#7a4a2c" stroke-width="1.8" opacity="0.4"/>
      <path d="M68 96 C62 140 66 184 60 222 M132 96 C140 140 134 186 140 224" fill="none" stroke="#8d5834" stroke-width="1.1" opacity="0.28"/>
      <path d="M96 16 C100 14 104 14 108 18" fill="none" stroke="#f0e0c4" stroke-width="1.6" opacity="0.55"/>
      <path d="M100 262 C98 272 102 280 100 286" fill="none" stroke="#8a5534" stroke-width="3" stroke-linecap="round"/>
    </svg>
  
        <div class="choice-grid diff-grid">
          ${[[`easy`,`Easy`,`Smaller green, slower ball`],[`moderate`,`Moderate`,`Faster, tighter green`],[`expert`,`Expert`,`No marked aim`]].map(([e,t,n],r)=>`
            <button class="choice diff-choice" data-diff="${e}" type="button">
              ${rc(r)}
              <span class="choice-copy">
                <strong>${t}</strong>
                <span>${n}</span>
              </span>
            </button>`).join(``)}
        </div>
      </div>
    </main>
  `:I.screen===`result`?ac():ic(),P.insertAdjacentHTML(`beforeend`,so()),oc(),document.body.dataset.screen=I.screen,document.body.dataset.ad=I.screen===`play`?`off`:`banner`,ao(),(I.screen===`play`||I.screen===`result`)&&(z=document.querySelector(`#bench`))&&(B=z.getContext(`2d`),dc(),z.addEventListener(`pointerdown`,tl,{passive:!1}),ol(),sd()),window.scrollTo(0,0),Z()}function ns(){try{localStorage.removeItem(ra)}catch{}}function Z(){if(I.screen===`stone`||!I.piece&&I.screen!==`point`&&I.screen!==`blank`&&I.screen!==`tool`&&I.screen!==`diff`){I.screen===`stone`&&ns();return}let e=I.screen===`play`&&I.phase!==`place`?`place`:I.phase;try{localStorage.setItem(ra,JSON.stringify({screen:I.piece?.broken?`result`:I.screen,stoneId:I.stoneId,pointId:I.pointId,blank:I.blank,heated:I.heated,difficulty:I.difficulty,difficultyPicked:I.difficultyPicked,toolId:I.toolId,shells:I.shells,sold:I.sold,breakSaved:I.breakSaved,paid:I.paid,piece:I.piece,startMass:I.startMass,seed:I.seed,phase:e,grade:I.grade,tutorial:I.tutorial,resumePlay:I.resumePlay,pointInfo:I.pointInfo,toolInfo:I.toolInfo,blankPicked:I.blankPicked,heatPicked:I.heatPicked}))}catch{}}function rs(){return`
    <div class="quarry-ground" aria-hidden="true">
      <div class="q-beach">${[[3,8,42,26,`#8d8478`],[12,22,28,18,`#6f675e`],[22,6,36,22,`#a3988a`],[34,18,48,28,`#7c7368`],[48,4,30,18,`#b0a496`],[58,20,40,24,`#746b62`],[70,10,34,20,`#958b7e`],[82,24,46,26,`#857c70`],[92,8,32,20,`#6a6259`],[6,40,38,22,`#918678`],[18,52,52,30,`#6f675e`],[32,38,26,16,`#b5aa9c`],[44,54,42,24,`#80766c`],[56,42,34,20,`#6a625a`],[68,56,50,28,`#9c9184`],[80,40,30,18,`#aea394`],[90,54,40,24,`#655e56`],[4,68,44,24,`#7e756b`],[16,76,32,18,`#a3988a`],[28,70,48,26,`#6d655c`],[42,78,36,20,`#958b7e`],[54,68,54,28,`#81786e`],[68,76,30,18,`#6a6259`],[80,70,42,22,`#8e8478`],[91,78,34,18,`#746b62`],[10,88,28,16,`#cfc3b2`],[38,90,36,18,`#d5cabb`],[62,88,32,16,`#c8bbaa`],[86,90,30,16,`#d2c6b4`],[1,14,58,34,`#7a7168`],[15,30,46,28,`#9a9082`],[27,2,40,24,`#6a6259`],[40,28,56,32,`#8b8174`],[52,12,38,22,`#b3a898`],[64,32,50,28,`#756c62`],[76,2,44,26,`#a3988a`],[88,36,54,30,`#6f675e`],[9,60,48,28,`#857c70`],[24,46,36,22,`#c0b4a4`],[36,64,52,30,`#6d655c`],[49,48,42,24,`#948a7c`],[61,62,46,26,`#7e756a`],[73,46,40,22,`#aea394`],[85,64,50,28,`#655e56`],[2,82,42,24,`#8a8074`],[20,84,38,20,`#b7ab9a`],[33,92,46,24,`#746b62`],[47,82,40,22,`#9c9184`],[58,94,48,22,`#6a6259`],[71,84,36,20,`#a89d90`],[83,94,44,22,`#7c7368`],[94,84,32,18,`#958b7e`]].map(([e,t,n,r,i])=>`<i class="q-pebble" style="left:${e}%;top:${t}%;width:${n}px;height:${r}px;background:${i}"></i>`).join(``)}</div>
      <div class="q-sea"></div>
    </div>
    <div class="quarry-cliff" aria-hidden="true">
      <div class="q-sky"></div>
      <div class="q-cliff">
        <div class="q-grass"></div>
        <i class="q-flint" style="left:22%;top:36%"></i>
        <i class="q-flint" style="left:58%;top:48%"></i>
        <i class="q-flint" style="left:78%;top:34%"></i>
        <div class="q-talus"></div>
      </div>
    </div>
  `}function is(e){return e===`obsidian`?`<svg class="rock-art" viewBox="0 0 120 120" aria-hidden="true">
      <path d="M24 82 L14 50 L36 18 L74 10 L108 34 L112 72 L88 108 L42 110 Z" fill="#0e1014"/>
      <path d="M36 18 L74 10 L66 46 L30 50 Z" fill="#4a5160"/>
      <path d="M66 46 L108 34 L100 74 L62 70 Z" fill="#242830"/>
      <path d="M30 50 L66 46 L62 70 L28 84 Z" fill="#1a1d24"/>
      <path d="M62 70 L100 74 L88 108 L54 100 Z" fill="#15181e"/>
      <path d="M44 28 L60 22" stroke="#d5dee8" stroke-width="2.4" opacity="0.7"/>
      <path d="M78 40 L94 36" stroke="#9aa6b4" stroke-width="1.6" opacity="0.45"/>
    </svg>`:e===`flint`?`<svg class="rock-art" viewBox="0 0 120 120" aria-hidden="true">
      <path d="M16 70 L22 38 L40 18 L68 12 L98 22 L112 46 L108 78 L90 104 L54 110 L26 94 Z" fill="#3e4652"/>
      <path d="M40 18 L68 12 L78 40 L48 48 L28 36 Z" fill="#5c6572"/>
      <path d="M16 70 L22 38 L40 18 L48 34 L36 58 L34 86 L26 94 Z" fill="#ead8b4"/>
      <path d="M28 42 L40 28" stroke="#fff6e4" stroke-width="3" opacity="0.75"/>
      <path d="M70 78 L96 70 L90 96" fill="none" stroke="#2a3038" stroke-width="3" opacity="0.4"/>
    </svg>`:e===`ridge`?`<svg class="rock-art" viewBox="0 0 120 120" aria-hidden="true">
      <path d="M18 72 L16 40 L34 16 L66 10 L98 18 L114 44 L108 76 L86 104 L48 110 L24 92 Z" fill="#4d5662"/>
      <path d="M34 16 L66 10 L98 18 L88 44 L52 48 L24 34 Z" fill="#8d97a4"/>
      <path d="M24 34 L52 48 L46 78 L20 68 Z" fill="#6d7886"/>
      <path d="M52 48 L88 44 L94 74 L56 84 Z" fill="#5c6774"/>
      <path d="M18 72 L16 40 L34 16 L40 36 L30 62 L28 88 L24 92 Z" fill="#e4d3b4"/>
      <path d="M46 26 L72 20" stroke="#e7eef4" stroke-width="2.6" opacity="0.7"/>
    </svg>`:e===`chert`?`<svg class="rock-art" viewBox="0 0 120 120" aria-hidden="true">
      <path d="M14 68 L20 36 L38 16 L66 12 L96 20 L112 42 L110 74 L92 102 L58 112 L28 98 Z" fill="#8a7456"/>
      <path d="M38 16 L66 12 L96 20 L88 46 L54 50 L26 38 Z" fill="#d2bc94"/>
      <path d="M26 38 L54 50 L48 78 L22 70 Z" fill="#c4ae86"/>
      <path d="M54 50 L88 46 L92 76 L58 86 Z" fill="#b79c74"/>
      <path d="M44 28 L70 22" stroke="#f3e6c8" stroke-width="3" opacity="0.7"/>
    </svg>`:e===`jasper`?`<svg class="rock-art" viewBox="0 0 120 120" aria-hidden="true">
      <path d="M18 74 L16 42 L34 18 L64 10 L96 16 L114 40 L110 74 L88 104 L50 110 L26 94 Z" fill="#5a381c"/>
      <path d="M34 18 L64 10 L96 16 L86 44 L52 48 L24 36 Z" fill="#b88958"/>
      <path d="M24 36 L52 48 L46 78 L20 68 Z" fill="#8a5a34"/>
      <path d="M52 48 L86 44 L92 74 L56 84 Z" fill="#7a4c2a"/>
      <path d="M48 24 L72 18" stroke="#f0d2b4" stroke-width="2.4" opacity="0.45"/>
    </svg>`:`<svg class="rock-art" viewBox="0 0 120 120" aria-hidden="true">
    <path d="M12 66 L18 34 L36 14 L68 10 L100 18 L114 42 L110 76 L90 104 L52 112 L24 96 Z" fill="#8f877a"/>
    <path d="M36 14 L68 10 L100 18 L90 44 L54 48 L24 36 Z" fill="#e4dccb"/>
    <path d="M24 36 L54 48 L48 78 L20 68 Z" fill="#cfc6b6"/>
    <path d="M54 48 L90 44 L94 74 L58 84 Z" fill="#bfb6a6"/>
    <circle cx="44" cy="62" r="2" fill="#6f675c"/>
    <circle cx="62" cy="72" r="1.6" fill="#655e54"/>
    <circle cx="76" cy="58" r="1.8" fill="#7a7266"/>
    <circle cx="70" cy="86" r="1.4" fill="#6a6258"/>
    <circle cx="52" cy="84" r="1.3" fill="#746c60"/>
  </svg>`}function as(e){return e===`hammerstone`?`<svg class="tool-picture" viewBox="0 0 140 140" aria-hidden="true">
      <ellipse cx="72" cy="118" rx="46" ry="8" fill="rgba(20,12,8,0.3)"/>
      <path d="M16 84 L14 50 L32 24 L62 12 L98 14 L124 34 L130 66 L118 98 L86 118 L46 116 L22 100 Z" fill="#5c564e"/>
      <path d="M32 24 L62 12 L98 14 L90 42 L56 48 L28 36 Z" fill="#9a9186"/>
      <path d="M28 36 L56 48 L50 78 L22 68 Z" fill="#7d756c"/>
      <path d="M56 48 L90 42 L98 72 L60 82 Z" fill="#6e675f"/>
      <path d="M112 62 L128 58 L124 84 L108 88 Z" fill="#3f3b36"/>
      <circle cx="58" cy="62" r="3.4" fill="#4a453f"/>
      <circle cx="76" cy="74" r="2.6" fill="#454039"/>
      <circle cx="64" cy="88" r="3" fill="#4e4943"/>
      <path d="M40 100 C62 116 96 110 114 86" fill="none" stroke="#2e2b27" stroke-width="4" opacity="0.35"/>
    </svg>`:e===`billet`?`<svg class="tool-picture" viewBox="0 0 140 140" aria-hidden="true">
      <ellipse cx="70" cy="108" rx="54" ry="6" fill="rgba(20,12,8,0.26)"/>
      <path d="M12 78 C14 62 32 52 56 50 C82 48 102 54 114 62 L126 54 C136 50 142 62 134 70 L116 78 C98 88 72 94 46 92 C26 90 12 86 12 78 Z" fill="#a67d4e"/>
      <path d="M26 68 C46 60 74 58 102 64" fill="none" stroke="#d7b57a" stroke-width="4"/>
      <path d="M28 82 C52 90 82 86 106 76" fill="none" stroke="#7d5a34" stroke-width="1.8"/>
      <path d="M40 64 C44 74 42 84 36 88 M58 60 C62 72 60 84 54 90 M78 60 C82 72 80 84 74 90 M96 62 C100 74 98 84 92 88" fill="none" stroke="#8a643c" stroke-width="1.2"/>
      <ellipse cx="18" cy="76" rx="8" ry="14" fill="#efe0c4" transform="rotate(-10 18 76)"/>
      <circle cx="15" cy="72" r="1.3" fill="#c4a06a"/>
      <circle cx="20" cy="78" r="1.2" fill="#b08958"/>
      <circle cx="16" cy="82" r="1.1" fill="#c4a06a"/>
      <path d="M116 56 C128 46 138 54 134 64 C126 60 120 62 116 68 Z" fill="#c4a06a"/>
      <ellipse cx="128" cy="62" rx="5.5" ry="7" fill="#8a6840"/>
    </svg>`:e===`bopper`?`<svg class="tool-picture" viewBox="0 0 140 140" aria-hidden="true">
      <ellipse cx="74" cy="120" rx="52" ry="7" fill="rgba(20,12,8,0.3)"/>
      <path d="M10 80 C8 64 18 54 34 54 L78 48 C90 46 96 56 92 68 L86 86 C82 98 70 102 58 98 L28 96 C14 96 10 90 10 80 Z" fill="#7a4e2c"/>
      <path d="M22 66 C38 60 60 60 80 62" fill="none" stroke="#c49262" stroke-width="4"/>
      <path d="M78 52 L90 44 L106 48 L110 68 L102 84 L86 80 Z" fill="#5c3a22"/>
      <path d="M96 44 L118 38 C130 36 136 48 134 60 L130 78 C126 90 114 96 102 90 L90 82 C84 68 86 52 96 44 Z" fill="#c46230"/>
      <path d="M106 48 L124 44 C130 48 132 58 130 66" fill="none" stroke="#f2b684" stroke-width="4"/>
      <ellipse cx="130" cy="66" rx="7" ry="14" fill="#e89258"/>
      <path d="M102 80 C112 88 124 86 130 74" fill="none" stroke="#8a3e20" stroke-width="3"/>
      <path d="M88 56 L100 52 M88 76 L100 80" stroke="#e0c09a" stroke-width="2.5"/>
    </svg>`:e===`notcher`?`<svg class="tool-picture" viewBox="0 0 140 140" aria-hidden="true">
      <ellipse cx="70" cy="122" rx="48" ry="6" fill="rgba(20,12,8,0.28)"/>
      <path d="M28 108 C34 78 48 52 72 34 C90 20 108 16 122 24 L112 36 C100 30 88 36 76 48 C58 66 46 88 40 114 C34 120 24 116 28 108 Z" fill="#8a5a32"/>
      <path d="M40 100 C48 76 60 56 80 40 C94 30 106 28 116 32" fill="none" stroke="#d7b48a" stroke-width="3"/>
      <path d="M108 28 L124 18 L132 28 L118 40 Z" fill="#6d6258"/>
      <path d="M118 22 L128 16" stroke="#c8c2b8" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M124 14 C128 10 134 12 134 18 C134 24 128 26 124 22 Z" fill="#9aa0a6"/>
      <path d="M126 15 C129 13 132 15 131 18" fill="none" stroke="#e6eaee" stroke-width="1.2"/>
      <circle cx="112" cy="34" r="2.2" fill="#3a3028"/>
    </svg>`:`<svg class="tool-picture" viewBox="0 0 140 140" aria-hidden="true">
    <ellipse cx="68" cy="122" rx="42" ry="6" fill="rgba(20,12,8,0.28)"/>
    <path d="M22 112 C32 84 46 60 68 36 C86 18 110 8 128 16 C116 26 104 38 92 56 C74 82 58 104 42 120 C32 126 20 122 22 112 Z" fill="#cbb48c"/>
    <path d="M36 100 C48 76 64 54 84 34 C98 22 114 16 124 20 C112 30 100 42 90 58 C74 80 60 100 46 114 Z" fill="#ead7b4"/>
    <path d="M92 36 C108 20 122 16 128 20" fill="none" stroke="#fff6e4" stroke-width="3.5"/>
    <path d="M48 96 C62 78 76 60 94 42" fill="none" stroke="#a88860" stroke-width="2.4"/>
    <path d="M24 104 C38 96 50 100 56 112 C42 118 28 118 24 104 Z" fill="#f4e8d0"/>
    <path d="M28 106 H54 M30 111 H52" stroke="#8a6844" stroke-width="1.8"/>
    <ellipse cx="122" cy="22" rx="6" ry="4.5" fill="#fffaf0"/>
  </svg>`}function os(){if(!I.stoneInfo||!I.stoneId)return``;let e=ie(I.stoneId),t=S[e.id],n=I.shells>=t.stone;return`
    <div class="point-pop stone-pop" role="dialog" aria-modal="true" aria-labelledby="stone-pop-title">
      ${is(e.id)}
      <p class="choice-kicker">${e.origin} · ${tt(t.stone)}</p>
      <h2 id="stone-pop-title">${e.name}</h2>
      <p>${e.blurb}</p>
      <div class="point-pop-actions">
        <button class="arrow-btn" data-action="close-stone" type="button" aria-label="Close">${Q()}</button>
        <button class="arrow-btn" data-action="use-stone" type="button" aria-label="Use ${e.name}" ${n?``:`disabled`}>${cs()}</button>
      </div>
    </div>
  `}function ss(e){return`<svg class="arrowhead stone-arrow" viewBox="0 0 48 32" aria-hidden="true">
    <g transform="${e===`left`?`translate(48 0) scale(-1 1)`:``}">
      <path d="M46 16 C36 13.5 30 7.5 23 4.5 C20.5 8.5 17 10 13 8.5 L4 5.5 L8.5 16 L4 26.5 L13 23.5 C17 22 20.5 23.5 23 27.5 C30 24.5 36 18.5 46 16 Z" fill="#cbb48d" stroke="#5c4630" stroke-width="1.15" stroke-linejoin="round"/>
      <path d="M42 16 C34 13.5 29 9.5 24 7.2 L22 16 L24 24.8 C29 22.5 34 18.5 42 16 Z" fill="#e7d3b0"/>
      <path d="M22 16 L40 16" stroke="#8d7354" stroke-width="1"/>
      <path d="M24 8.5 L20 16 L24 23.5" fill="none" stroke="#9a7d5c" stroke-width="0.9"/>
      <path d="M13 10.5 L18 16 L13 21.5" fill="none" stroke="#7a6248" stroke-width="0.8"/>
    </g>
  </svg>`}function Q(){return ss(`left`)}function cs(){return ss(`right`)}function ls(e,t){let n=e===`freestyle`?`M0 -40 C18 -28 28 -8 26 14 C24 34 12 46 0 48 C-14 46 -28 30 -26 8 C-24 -16 -14 -32 0 -40 Z`:ct(e);return`
    <button class="point-example ${I.pointId===e?`selected`:``}" data-point="${e}" type="button" aria-label="${t}">
      <svg viewBox="-48 -52 96 104" aria-hidden="true"><path d="${n}"></path></svg>
    </button>
  `}function us(){if(!I.pointInfo||!I.pointId)return``;let e=I.pointId===`freestyle`?null:C.find(e=>e.id===I.pointId),t=e?.name??`Freestyle`,n=e?.place??`No set outline`,r=e?.blurb??`Shape the stone however you want. A finished outline can be read as a teardrop, leaf, crescent, fish, bird, turtle, or bear.`;return`
    <div class="point-pop" role="dialog" aria-modal="true" aria-labelledby="point-pop-title">
      <svg class="point-pop-art" viewBox="-48 -52 96 104" aria-hidden="true"><path d="${I.pointId===`freestyle`?`M0 -40 C18 -28 28 -8 26 14 C24 34 12 46 0 48 C-14 46 -28 30 -26 8 C-24 -16 -14 -32 0 -40 Z`:ct(I.pointId)}"></path></svg>
      <p class="choice-kicker">${n}</p>
      <h2 id="point-pop-title">${t}</h2>
      <p>${r}</p>
      <div class="point-pop-actions">
        <button class="arrow-btn" data-action="close-point" type="button" aria-label="Close">${Q()}</button>
        <button class="arrow-btn" data-action="use-point" type="button" aria-label="Use ${t}">${cs()}</button>
      </div>
    </div>
  `}function ds(){return I.stoneId?W():null}function ec(e){return e?e.finish===`grain`?`<g opacity="0.55">${Array.from({length:18},(t,n)=>`<circle cx="${48+n*17%48}" cy="${46+n*13%46}" r="${1.1+n%3*.4}" fill="${n%2?`#fff8ec`:e.bodyDark}"/>`).join(``)}</g>`:e.finish===`chalk`?`<g opacity="0.45">${Array.from({length:12},(e,t)=>`<ellipse cx="${50+t*19%46}" cy="${48+t*11%44}" rx="2.4" ry="1.4" fill="#f3ecdc"/>`).join(``)}</g>`:e.gloss?`<ellipse cx="60" cy="56" rx="14" ry="8" fill="#fff" opacity="${e.finish===`glass`||e.finish===`porcelain`?.55:.34}"/>`:``:``}function tc(){let e=I.stoneId?S[I.stoneId]:null,t=e?.spall??0,n=e?.stone??0,r=e?.heat??0,i=I.heated&&e?.heat?e.heat:0,a=I.shells>=n+i,o=I.shells>=n+t+i,s=n+(I.blank===`spall`?t:0),c=e?.heat!==null&&(I.heated||I.shells>=s+r);return`
    <main class="shell prep-shell">
      
    <div class="woodland" aria-hidden="true">
      <div class="wood-sky"></div>
      <div class="wood-ridge"></div>
      <svg class="wood-grove wood-grove-left" viewBox="0 0 220 420">
        <ellipse cx="48" cy="150" rx="62" ry="92" fill="#2c4a2a"/>
        <ellipse cx="118" cy="118" rx="70" ry="108" fill="#345832"/>
        <ellipse cx="168" cy="168" rx="52" ry="78" fill="#2a4628"/>
        <ellipse cx="108" cy="96" rx="40" ry="62" fill="#3f6a3c"/>
        <rect x="40" y="220" width="18" height="170" rx="6" fill="#5a3b24"/>
        <rect x="112" y="210" width="20" height="186" rx="6" fill="#4e3320"/>
        <rect x="164" y="230" width="14" height="150" rx="5" fill="#5c3d26"/>
      </svg>
      <svg class="wood-grove wood-grove-right" viewBox="0 0 220 420">
        <ellipse cx="168" cy="146" rx="64" ry="96" fill="#2c4a2a"/>
        <ellipse cx="96" cy="112" rx="72" ry="112" fill="#345832"/>
        <ellipse cx="42" cy="170" rx="50" ry="74" fill="#2a4628"/>
        <ellipse cx="108" cy="90" rx="42" ry="64" fill="#3f6a3c"/>
        <rect x="158" y="220" width="18" height="172" rx="6" fill="#5a3b24"/>
        <rect x="88" y="206" width="20" height="190" rx="6" fill="#4e3320"/>
        <rect x="36" y="232" width="14" height="148" rx="5" fill="#5c3d26"/>
      </svg>
      <div class="wood-floor"></div>
      <div class="wood-clearing"></div>
    </div>
  
      <header class="topbar">
        <button class="arrow-btn" data-action="stone" type="button" aria-label="Back">${Q()}</button>
        ${G()}
      </header>
      <div class="prep-stage">
        <button class="prep-pick ${I.blankPicked&&I.blank===`cobble`?`selected`:``}" data-blank="cobble" type="button" aria-label="Cobble" ${a?``:`disabled`}>
          ${function(){let e=ds(),t=e?.body??`#8a8074`,n=e?.bodyDark??`#4e4840`,r=e?.cortex??`#cbb892`;return`<svg class="prep-stone" viewBox="0 0 140 140" aria-hidden="true">
    <ellipse cx="72" cy="116" rx="40" ry="8" fill="rgba(20,16,10,0.32)"/>
    <circle cx="72" cy="72" r="46" fill="${n}"/>
    <circle cx="72" cy="70" r="38" fill="${t}"/>
    <path d="M42 52 C52 34 78 28 96 40 C82 34 62 38 52 52 Z" fill="${r}"/>
    ${ec(e)}
    <path d="M48 78 C60 68 82 70 94 82" fill="none" stroke="${n}" stroke-width="2.2" opacity="0.4"/>
    <path d="M58 58 C66 52 78 54 84 62" fill="none" stroke="${r}" stroke-width="3" opacity="0.7"/>
  </svg>`}()}
        </button>
        <button class="prep-pick fire-pick ${I.heated?`selected`:``}" data-heat="toggle" type="button" aria-label="Heat treat" ${c?``:`disabled`}>
          ${function(){let e=I.heated;return`<svg class="campfire ${e?`lit`:``}" viewBox="0 0 160 180" aria-hidden="true">
    <ellipse cx="80" cy="158" rx="58" ry="12" fill="rgba(20,12,8,0.28)"/>
    <ellipse cx="80" cy="136" rx="54" ry="18" fill="none" stroke="#8d8478" stroke-width="8"/>
    <circle cx="34" cy="136" r="9" fill="#9a9186"/>
    <circle cx="54" cy="148" r="8" fill="#7d756c"/>
    <circle cx="80" cy="152" r="9" fill="#b0a496"/>
    <circle cx="108" cy="148" r="8" fill="#857c70"/>
    <circle cx="126" cy="134" r="9" fill="#948a7c"/>
    <path d="M40 132 L88 110 L102 134 Z" fill="#6a4328"/>
    <path d="M58 138 L124 108 L132 134 Z" fill="#8a5a34"/>
    <path d="M46 142 L116 132" stroke="#4a2c18" stroke-width="6" stroke-linecap="round"/>
    ${e?`<path d="M80 108 C58 78 66 52 80 22 C96 52 112 72 100 104 C116 86 128 98 114 122 C98 140 60 138 50 118 C42 100 60 92 80 108 Z" fill="#ef8a2c"/>
       <path d="M80 104 C68 82 74 60 80 38 C88 60 100 76 92 100 C102 86 110 94 102 110 C92 122 68 120 66 106 Z" fill="#ffd56a"/>
       <path d="M80 96 C74 82 76 68 80 54 C86 68 92 80 88 94 C94 86 96 92 92 100 C86 106 74 104 72 96 Z" fill="#fff4c8"/>`:`<ellipse cx="80" cy="124" rx="16" ry="6" fill="#3a2a1c" opacity="0.7"/>`}
  </svg>`}()}
        </button>
        <button class="prep-pick ${I.blankPicked&&I.blank===`spall`?`selected`:``}" data-blank="spall" type="button" aria-label="Spall" ${o?``:`disabled`}>
          ${function(){let e=ds(),t=e?.body??`#8a8074`,n=e?.bodyDark??`#4e4840`;return`<svg class="prep-stone spall-stone" viewBox="0 0 140 140" aria-hidden="true">
    <ellipse cx="72" cy="108" rx="50" ry="7" fill="rgba(20,16,10,0.28)"/>
    <path d="M16 86 L28 58 L52 40 L86 34 L112 46 L124 68 L108 92 L72 104 L34 98 Z" fill="${n}"/>
    <path d="M30 82 L40 60 L60 46 L88 42 L108 52 L114 68 L100 86 L70 94 L40 90 Z" fill="${t}"/>
    <path d="M58 44 L92 40 L104 50 L70 54 Z" fill="${e?.cortex??`#cbb892`}"/>
    ${ec(e)}
    <path d="M46 70 C62 60 86 62 102 74" fill="none" stroke="${n}" stroke-width="1.8" opacity="0.45"/>
    <path d="M36 78 L52 88" stroke="#efe4cc" stroke-width="1.4" opacity="0.55"/>
  </svg>`}()}
        </button>
      </div>
    </main>
  `}function nc(){if(!I.toolInfo||!I.toolId)return``;let e=ae(I.toolId);return`
    <div class="point-pop" role="dialog" aria-modal="true" aria-labelledby="tool-pop-title">
      ${as(e.id)}
      <p class="choice-kicker">${e.kind}</p>
      <h2 id="tool-pop-title">${e.name}</h2>
      <p>${e.blurb}</p>
      <div class="point-pop-actions">
        <button class="arrow-btn" data-action="close-tool" type="button" aria-label="Close">${Q()}</button>
        <button class="arrow-btn" data-action="use-tool" type="button" aria-label="Use ${e.name}">${cs()}</button>
      </div>
    </div>
  `}function rc(e){return`
    <svg class="rabbit-hide" viewBox="0 0 180 112" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <g transform="rotate(${e===1?-3:e===2?2.5:-1} 90 56)">
        <path d="M78 14 C84 6 98 6 104 14 L112 24 L138 16 L154 26 L140 36 L150 50 L158 66 L150 74 L134 66 L132 82 L140 98 L128 104 L118 88 L90 96 L62 88 L52 104 L40 98 L48 82 L46 66 L30 74 L22 66 L30 50 L40 36 L26 26 L42 16 L68 24 Z" fill="#fffdf8" stroke="#fffdf8" stroke-width="5" stroke-linejoin="round"/>
        <path d="M80 20 C85 14 96 14 100 20 L108 28 L132 22 L144 30 L134 38 L142 50 L148 64 L142 70 L130 64 L128 78 L134 92 L126 96 L118 84 L90 90 L62 84 L54 96 L46 92 L52 78 L50 64 L38 70 L32 64 L38 50 L46 38 L36 30 L48 22 L72 28 Z" fill="#f8f3eb"/>
        ${Array.from({length:34},(t,n)=>`<path d="M${46+(n*9+e*4)%88} ${34+(n*6+e*5)%36} q${n%2?3.5:-3.5} 1.2 ${n%2?1.4:-1.4} 4.2" fill="none" stroke="#f1e9dd" stroke-width="1" stroke-linecap="round"/>`).join(``)}
        <path d="M78 14 C84 6 98 6 104 14 L112 24 L138 16 L154 26 L140 36 L150 50 L158 66 L150 74 L134 66 L132 82 L140 98 L128 104 L118 88 L90 96 L62 88 L52 104 L40 98 L48 82 L46 66 L30 74 L22 66 L30 50 L40 36 L26 26 L42 16 L68 24 Z" fill="none" stroke="#f4eee4" stroke-width="1.4" stroke-dasharray="1.2 2.4" stroke-linecap="round"/>
        <path d="M90 22 C88 44 92 66 89 86" fill="none" stroke="#ebe3d6" stroke-width="1.2" opacity="0.8"/>
        <path d="M58 40 C74 34 108 34 124 42" fill="none" stroke="#f3ece2" stroke-width="1.4"/>
        <path d="M54 58 C76 52 110 52 128 60" fill="none" stroke="#f3ece2" stroke-width="1.3"/>
      </g>
    </svg>
  `}function ic(){return`
    <main class="play-shell">
      <canvas id="bench" aria-label="Knapping bench"></canvas>
      <section class="power-panel ${I.phase===`power`||I.phase===`length`?`live`:``}" id="power-panel">
        <div class="power-bar" id="power-bar">
          <i class="power-zone ${I.phase===`length`?`length-zone`:``}" id="power-zone"></i>
          <b class="power-slider" id="power-slider"></b>
        </div>
      </section>
      <div class="play-icons">
        <button class="icon-btn" data-action="leave" type="button" aria-label="Leave">${Q()}</button>
        <button class="icon-btn pouch-btn" data-action="change-tool" type="button" aria-label="Change tool">
          <svg viewBox="0 0 64 64" aria-hidden="true">
            <path d="M18 22 C16 14 24 8 32 8 C40 8 48 14 46 22 L52 50 C53 56 46 60 32 60 C18 60 11 56 12 50 Z" fill="#8a5534" stroke="#3a2216" stroke-width="2"/>
            <path d="M20 24 C28 20 36 20 44 24" fill="none" stroke="#d7b48a" stroke-width="2.4"/>
            <path d="M24 18 C28 12 36 12 40 18" fill="none" stroke="#c4a070" stroke-width="2"/>
            <circle cx="26" cy="23" r="1.3" fill="#2a160e"/>
            <circle cx="32" cy="22" r="1.3" fill="#2a160e"/>
            <circle cx="38" cy="23" r="1.3" fill="#2a160e"/>
          </svg>
        </button>
        <button class="icon-btn" data-action="finish" type="button" aria-label="Set the point down" ${uo()?``:`disabled`}>
          <svg viewBox="0 0 32 32" aria-hidden="true">
            <path d="M6 17 L13 25" stroke="#c4a070" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M13 25 L27 8" stroke="#a67c4e" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M8 16 L14 23" stroke="#efe0c4" stroke-width="1" stroke-linecap="round"/>
          </svg>
        </button>
      </div>
      ${I.tutorial?`
    <div class="coach tutorial">
      <p>${I.difficulty===`expert`?`Tap the edge to set the circle. The arrow sets the flake direction. Tap again to start. The center mark is gone, so judge when the ball is in the middle. The bar is tapered, weak on the left and strong on the right, with no marked place to aim.`:`Tap the edge to set the circle. The arrow swings in from outside the stone and sets the flake direction. Tap the circle again to start. Tap when the ball covers the center. Then tap the bar: green is clean, yellow leaves a step, and red can break the point. The antler tine adds a second bar for flake length. The notching tool uses that same second bar for how much the nail cuts out.`}</p>
      <div class="tutorial-actions">
        <button class="secondary" data-action="dismiss-coach" type="button">Skip</button>
        <button class="primary" data-action="dismiss-coach" type="button">Start</button>
      </div>
    </div>
  `:``}
    </main>
  `}function ac(){let e=q().broken,t=I.grade,n=no(),r=!e&&!!t&&!I.sold&&!I.breakSaved;return`
    <main class="shell result-shell">
      <p class="eyebrow">${W().name}</p>
      <h1>${e?`Broken on the bench`:t?.title??`Set down`}</h1>
      <p class="lede">${e?`The piece split. Watch a test ad to save it, or start a new stone.`:t?.detail??``}</p>
      ${e?``:`<p class="score">${t?.score??0}<span> / 100</span></p>`}
      ${!e&&I.breakSaved&&I.difficulty===`expert`?`<p class="hint">This point was saved on Expert, so it sells for 25% less.</p>`:``}
      <div class="stage-wrap result-stage">
        <canvas id="bench" aria-label="Finished stone"></canvas>
      </div>
      <p class="hint">${q().strikes} strikes · ${q().cleanFlakes} clean flakes · ${q().flaws.length} ${q().flaws.length===1?`flaw`:`flaws`}</p>
      ${G()}
      <div class="footer-actions">
        ${e?`<button class="primary bark" data-action="offer-save" type="button">Watch test ad to save the point</button>`:t?I.sold?`<button class="secondary bark" type="button" disabled>Sold</button>`:`<button class="primary point-btn" data-action="sell" type="button">Sell for ${tt(n)}</button>
                   ${r?`<button class="secondary bark" data-action="offer-double" type="button">Watch test ad to sell for ${tt(n*2)}</button>`:``}`:``}
        <button class="${!e&&(I.sold||!t)?`primary`:`secondary`} bark" data-action="stone" type="button">Back to the quarry</button>
      </div>
    </main>
  `}function oc(){P.querySelectorAll(`[data-action]`).forEach(e=>{e.addEventListener(`click`,()=>sc(e.dataset.action??``))}),P.querySelector(`#noise-volume`)?.addEventListener(`input`,e=>{let t=e.currentTarget;if(t instanceof HTMLInputElement&&(function(e){a=Math.max(0,Math.min(1,e));try{localStorage.setItem(r,String(a))}catch{}}(Number(t.value)/100),c()&&Number(t.value)>0)){l(!1);let e=P.querySelector(`[data-action="toggle-noise"]`);e&&(e.textContent=`Turn noise off`)}}),P.querySelectorAll(`[data-stone]`).forEach(e=>{e.addEventListener(`click`,()=>{I.stoneId=e.dataset.stone,I.stoneInfo=!0,X()})}),P.querySelectorAll(`[data-blank]`).forEach(e=>{e.addEventListener(`click`,()=>{I.blank=e.dataset.blank,I.blankPicked=!0,!I.stoneId||!I.blankPicked||(S[I.stoneId].heat===null&&(I.heated=!1),I.heatPicked=!0,I.screen=`point`),X()})}),P.querySelectorAll(`[data-heat]`).forEach(e=>{e.addEventListener(`click`,()=>{I.stoneId&&S[I.stoneId].heat!==null&&(I.heated=!I.heated,I.heatPicked=!0,X())})}),P.querySelectorAll(`[data-point]`).forEach(e=>{e.addEventListener(`click`,()=>{I.pointId=e.dataset.point,I.pointInfo=!0,X()})}),P.querySelectorAll(`[data-diff]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.diff;(t===`easy`||t===`moderate`||t===`expert`)&&(I.difficulty=t,I.difficultyPicked=!0,cc())})}),P.querySelectorAll(`[data-tool]`).forEach(e=>{e.addEventListener(`click`,()=>{I.toolId=e.dataset.tool,I.toolInfo=!0,X()})})}function sc(e){if(y(),e===`start`||e===`stone`)ns(),I.resumePlay=!1,I.difficultyPicked=!1,I.screen=`stone`,I.piece=null,I.pointId=null,I.toolId=null,I.stoneInfo=!1,X();else if(e===`close-stone`)I.stoneInfo=!1,X();else if(e===`use-stone`&&I.stoneId&&I.shells>=S[I.stoneId].stone)I.stoneInfo=!1,I.blank=`cobble`,I.heated=!1,I.pointId=null,I.toolId=null,I.pointInfo=!1,I.blankPicked=!1,I.heatPicked=!1,I.toolInfo=!1,I.screen=`blank`,X();else if(e===`point`&&I.stoneId)I.pointInfo=!1,I.screen=`point`,X();else if(e===`close-point`)I.pointInfo=!1,X();else if(e===`use-point`&&I.pointId)I.pointInfo=!1,I.pointId===`freestyle`&&(I.blank=`cobble`),I.toolInfo=!1,I.screen=`tool`,X();else if(e===`blank`&&I.stoneId)I.pointInfo=!1,I.screen=`blank`,X();else if(e===`tool-back`)I.screen=`tool`,X();else if(e===`close-tool`)I.toolInfo=!1,X();else if(e===`use-tool`&&I.toolId){if(I.toolInfo=!1,I.resumePlay&&I.piece){I.screen=`play`,I.phase=`place`,I.spot=null,I.resumePlay=!1,X();return}I.difficultyPicked=!1,I.screen=`diff`,X()}else if(e===`resume`&&I.piece)I.screen=`play`,I.phase=`place`,I.resumePlay=!1,X();else if(e===`sell`&&I.piece&&I.grade&&!I.piece.broken&&!I.sold&&I.pointId)I.shells+=no(),I.sold=!0,de(I.shells),X();else if(e===`open-settings`)I.settingsOpen=!0,X();else if(e===`close-settings`)I.settingsOpen=!1,X();else if(e===`toggle-noise`)l(!c()),X();else if(e===`offer-double`&&I.piece&&I.grade&&!I.piece.broken&&!I.sold&&!I.breakSaved)I.ad=`double`,I.adNote=``,X();else if(e===`offer-save`&&I.piece?.broken){if(I.difficulty===`expert`){I.saveWarn=!0,X();return}I.ad=`save`,I.adNote=``,X()}else e===`confirm-save`&&I.piece?.broken?(I.saveWarn=!1,I.ad=`save`,I.adNote=``,X()):e===`cancel-save`?(I.saveWarn=!1,X()):e===`cancel-ad`?(I.ad=null,X()):e===`close-ad`&&I.ad===`interstitial`?(I.ad=null,oo(),X()):e===`finish-ad`&&I.ad===`double`&&I.piece&&I.grade&&!I.sold&&!I.breakSaved&&I.pointId?(I.shells+=no()*2,I.sold=!0,I.ad=null,de(I.shells),X()):e===`finish-ad`&&I.ad===`save`&&I.piece?.broken?(I.piece.broken=!1,I.breakSaved=!0,I.ad=null,I.screen=`play`,I.phase=`place`,I.spot=null,X()):e===`dismiss-coach`?(I.tutorial=!1,function(){try{localStorage.setItem(na,`1`)}catch{}}(),X()):e===`change-tool`?(I.resumePlay=!0,I.screen=`tool`,X()):e===`finish`?uc():e===`leave`&&(ns(),I.screen=`stone`,I.piece=null,I.pointId=null,I.toolId=null,I.resumePlay=!1,I.difficultyPicked=!1,X())}function cc(){if(!I.pointId)return;if(!I.difficultyPicked){I.screen=`diff`,X();return}I.pointId===`freestyle`?un(!0):ln(I.pointId);let e=co();I.shells<e||(I.shells-=e,I.paid=e,I.sold=!1,I.breakSaved=!1,de(I.shells),I.seed=Math.floor(Math.random()*1e3)+1,I.piece=I.blank===`spall`&&I.pointId!==`freestyle`?rr(I.seed):nr(I.seed),I.startMass=or(I.piece),I.screen=`play`,I.phase=`place`,I.spot=null,I.result=null,I.grade=null,I.tutorial=!function(){try{return localStorage.getItem(na)===`1`}catch{return!1}}(),I.resumePlay=!1,V=[],X())}function lc(){return I.blank!==`spall`||I.pointId===`freestyle`}function uc(){I.piece&&uo()&&(I.grade=ai(I.piece,I.startMass,I.difficulty,lc()),I.screen=`result`,to(),X())}function dc(){if(!z)return;let e=z.getBoundingClientRect(),t=Math.min(window.devicePixelRatio||1,2);z.width=Math.max(1,Math.floor(e.width*t)),z.height=Math.max(1,Math.floor(e.height*t)),U.width=e.width,U.height=e.height,U.cx=e.width/2,U.cy=e.height*.46;let n=Math.min(e.width,e.height);L.circleR=N(n*.1,36,64);let r=L.circleR+10,i=Math.min((e.width/2-r)/1.32,(e.height/2-r)/1.32),a=n/2-8,o=Math.min(i*1.25,a/1.3),s=Math.min((e.width/2-10)/1.58,e.height*.4/1.32);U.scale=Math.max(36,Math.min(o*1.25*1.3,s)),L.aimR=L.circleR,B&&B.setTransform(t,0,0,t,0,0)}function el(){if(!I.spot||!I.piece){L.aimR=L.circleR;return}let e=I.piece.radii[I.spot.index]??1,t=U.cx+Math.cos(I.spot.angle)*e*U.scale,n=U.cy+Math.sin(I.spot.angle)*e*U.scale,r=Math.min(t,n,U.width-t,U.height-n)-4;L.aimR=Math.max(18,Math.min(L.circleR,r))}function tl(e){if(!z||I.screen!==`play`||(e.preventDefault(),y(),I.phase!==`place`||I.tutorial)||performance.now()<I.lockUntil)return;let t=z.getBoundingClientRect();if(I.spot){let n=q().radii[I.spot.index]??1,r=t.left+U.cx+Math.cos(I.spot.angle)*n*U.scale,i=t.top+U.cy+Math.sin(I.spot.angle)*n*U.scale;if(Math.hypot(e.clientX-r,e.clientY-i)<=L.aimR+8){nl();return}}let n=(e.clientX-t.left-U.cx)/U.scale,r=(e.clientY-t.top-U.cy)/U.scale,i=function(e,t,n){let r=Math.hypot(t,n),i=er(Math.atan2(n,t));return{index:i,distance:Math.abs(r-e.radii[i]),radius:r}}(q(),n,r);i.distance>.28&&i.radius>q().radii[i.index]+.05||i.radius<q().radii[i.index]*.42||(I.spot={index:i.index,angle:O(i.index)},I.travel=I.spot.angle+Math.PI,L.arrow=I.spot.angle,L.arrowDir=1,el(),b(420,.06,`triangle`,.03),$())}function nl(){I.phase===`place`&&I.spot&&!I.tutorial&&(I.phase=`accuracy`,I.lockUntil=performance.now()+280,I.travel=L.arrow+Math.PI,el(),L.ball=-(L.aimR+10),L.ballDir=1,$())}function rl(){if(!(performance.now()<I.lockUntil)){if(I.phase===`accuracy`){let e=Math.abs(L.ball),t=L.dotR+es()+4,n=N(1-Math.max(0,e-t)/(L.aimR*.92),0,1);I.accuracy=n,n<.28&&b(140,.09,`square`,.04),I.phase=`power`,I.lockUntil=performance.now()+260,L.slider=Math.random()<.5?0:1,L.sliderDir=L.slider===0?1:-1,$()}else if(I.phase===`power`){if(I.power=L.slider,ts()){I.phase=`length`,I.lockUntil=performance.now()+260,L.slider=Math.random()<.5?0:1,L.sliderDir=L.slider===0?1:-1,$();return}il()}else I.phase===`length`&&(I.length=L.slider,il())}}function il(){if(!I.spot)return;let e=ni(q(),W(),lo(),I.spot,I.accuracy,I.power,I.travel,ts()?I.length:void 0,I.difficulty,J());I.result=e,I.phase=`resolve`,I.lockUntil=performance.now()+700,al(e),e.kind===`shatter`?(y(),ee(`shatter`,1)||(x(.28,.16,200),b(90,.22,`sawtooth`,.05))):te(lo().id,e.kind===`clean`),$(),Z(),window.setTimeout(()=>{I.piece&&I.screen===`play`&&(q().broken?(I.screen=`result`,to(),X()):J()>=.97&&or(q())<I.startMass*.06?uc():(I.phase=`place`,I.spot=null,$(),Z()))},900)}function al(e){if(!I.spot||!I.piece)return;let t=q().radii[I.spot.index]??1,n=U.cx+Math.cos(I.spot.angle)*t*U.scale,r=U.cy+Math.sin(I.spot.angle)*t*U.scale,i=e.kind===`clean`?16:8;for(let t=0;t<i;t+=1){let t=I.spot.angle+(Math.random()-.5)*.9,i=40+Math.random()*120;V.push({x:n,y:r,vx:Math.cos(t)*i,vy:Math.sin(t)*i-20,life:.45+Math.random()*.35,size:2+Math.random()*3.5,color:e.kind===`shatter`?`#d7c2a4`:W().scar})}}function ol(){sl(),la=performance.now();let e=t=>{let n=Math.min(.033,(t-la)/1e3);la=t,cl(n),ll(),H=requestAnimationFrame(e)};H=requestAnimationFrame(e)}function sl(){H&&cancelAnimationFrame(H),H=0}function cl(e){if(I.screen===`play`&&I.phase===`place`&&I.spot){let t=1.05;if(L.arrow+=L.arrowDir*function(){let e=(1.15+J()*1.7)*.8*Y();return ts()?e*.7:e}()*e,k(L.arrow,I.spot.angle)>t){let e=Math.sign(Math.sin(L.arrow-I.spot.angle))||1;L.arrow=I.spot.angle+e*t,L.arrowDir*=-1}}if(I.screen===`play`&&I.phase===`accuracy`){let t=L.aimR+16;L.ball+=L.ballDir*function(){let e=(150+J()*340)*.8*(I.difficulty===`expert`?Y():Y()*.75);return ts()?e*.7:e}()*e,L.ball>=t?(L.ball=t,L.ballDir=-1):L.ball<=-t&&(L.ball=-t,L.ballDir=1)}I.screen===`play`&&(I.phase===`power`||I.phase===`length`)&&(L.slider+=L.sliderDir*(I.phase===`length`?.58:.72)*(I.difficulty===`expert`?Y():Y()*1.15)*e,L.slider>=1?(L.slider=1,L.sliderDir=-1):L.slider<=0&&(L.slider=0,L.sliderDir=1),sd()),V=V.filter(t=>(t.life-=e,t.x+=t.vx*e,t.y+=t.vy*e,t.vy+=180*e,t.life>0))}function ll(){if(!B||!z||!I.piece)return;let e=U.width,t=U.height;B.clearRect(0,0,e,t),ul(B,e,t),iu(B,I.piece,W(),I.screen===`result`),I.screen===`play`&&I.pointId!==`freestyle`&&ru(B),I.screen===`play`&&I.spot&&I.phase!==`resolve`&&id(B),I.screen===`play`&&I.phase===`resolve`&&I.spot&&ad(B),od(B)}function ul(e,t,n){let r=e.createLinearGradient(0,0,0,n);r.addColorStop(0,`#070b14`),r.addColorStop(.38,`#152033`),r.addColorStop(.62,`#3a281c`),r.addColorStop(1,`#1a100c`),e.fillStyle=r,e.fillRect(0,0,t,n),e.fillStyle=`rgba(255, 236, 210, 0.7)`;for(let r of[[.12,.08],[.28,.14],[.46,.06],[.63,.12],[.81,.07],[.9,.16],[.2,.2]])e.beginPath(),e.arc(t*r[0],n*r[1],1.2,0,Math.PI*2),e.fill();let i=e.createRadialGradient(t*.16,n*.34,8,t*.16,n*.4,t*.42);i.addColorStop(0,`rgba(255, 168, 64, 0.55)`),i.addColorStop(.45,`rgba(196, 78, 28, 0.18)`),i.addColorStop(1,`rgba(0, 0, 0, 0)`),e.fillStyle=i,e.fillRect(0,0,t,n);let a=n>t*1.15;dl(e,t*(a?.2:.14),n*(a?.16:.34),Math.min(t,n)*(a?.13:.16)),tu(e,t,n),eu(e,t*(a?.62:.8),n*(a?.8:.7),Math.min(t,n)*(a?.22:.2)),nu(e)}function dl(e,t,n,r){let i=.86+Math.sin(performance.now()/90)*.08;e.fillStyle=`#3a342c`;for(let i of[[-.7,.35],[-.25,.48],[.28,.46],[.68,.32],[.05,.55]])e.beginPath(),e.ellipse(t+i[0]*r,n+i[1]*r,r*.16,r*.1,.2,0,Math.PI*2),e.fill();e.strokeStyle=`#5a3a22`,e.lineWidth=r*.12,e.lineCap=`round`,e.beginPath(),e.moveTo(t-r*.55,n+r*.28),e.lineTo(t+r*.5,n+r*.08),e.moveTo(t-r*.42,n+r*.05),e.lineTo(t+r*.48,n+r*.32),e.stroke();let a=(i,a,o)=>{e.fillStyle=o,e.beginPath(),e.moveTo(t+i-r*.16,n+r*.12),e.quadraticCurveTo(t+i-r*.2,n-a*.35,t+i,n-a),e.quadraticCurveTo(t+i+r*.2,n-a*.3,t+i+r*.16,n+r*.12),e.closePath(),e.fill()};a(-r*.12,r*.72*i,`#d4531d`),a(r*.1,r*.9*i,`#f08a2a`),a(0,r*.55*i,`#ffd27a`)}function eu(e,t,n,r){e.save(),e.translate(t,n),e.rotate(-.55),e.globalAlpha=.92,e.fillStyle=`#5a3826`,e.beginPath(),e.moveTo(-r*.08,-r*.62),e.lineTo(r*.16,-r*.58),e.quadraticCurveTo(r*.22,-r*.18,r*.18,r*.02),e.quadraticCurveTo(r*.62,r*.02,r*.78,r*.22),e.quadraticCurveTo(r*.7,r*.46,r*.28,r*.42),e.quadraticCurveTo(-r*.16,r*.4,-r*.28,r*.12),e.quadraticCurveTo(-r*.34,-r*.22,-r*.08,-r*.62),e.closePath(),e.fill(),e.fillStyle=`#8a5636`,e.beginPath(),e.moveTo(-r*.02,-r*.5),e.lineTo(r*.1,-r*.48),e.quadraticCurveTo(r*.12,-r*.08,r*.08,r*.08),e.quadraticCurveTo(r*.42,r*.1,r*.58,r*.22),e.quadraticCurveTo(r*.4,r*.32,r*.12,r*.28),e.quadraticCurveTo(-r*.12,r*.24,-r*.16,r*.02),e.closePath(),e.fill(),e.strokeStyle=`rgba(36, 20, 12, 0.8)`,e.lineWidth=1.6,e.beginPath(),e.moveTo(r*.08,r*.02),e.quadraticCurveTo(r*.28,r*.16,r*.5,r*.18),e.stroke(),e.beginPath(),e.moveTo(-r*.12,-r*.28),e.lineTo(r*.12,-r*.24),e.stroke(),e.globalAlpha=1,e.restore()}function tu(e,t,n){e.save(),e.fillStyle=`#7a4c34`,e.beginPath(),e.moveTo(-t*.05,n*.62),e.quadraticCurveTo(t*.28,n*.5,t*.7,n*.58),e.quadraticCurveTo(t*1.08,n*.66,t*1.05,n*.92),e.quadraticCurveTo(t*.7,n*1.08,t*.2,n*1.02),e.quadraticCurveTo(-t*.08,n*.92,-t*.05,n*.62),e.closePath(),e.fill(),e.fillStyle=`#9a6244`,e.beginPath(),e.ellipse(t*.42,n*.7,t*.38,n*.12,-.08,0,Math.PI*2),e.fill(),e.fillStyle=`rgba(255, 176, 96, 0.14)`,e.beginPath(),e.ellipse(t*.34,n*.64,t*.22,n*.06,-.12,0,Math.PI*2),e.fill(),e.restore()}function nu(e){e.save(),e.translate(U.cx,U.cy+U.scale*.08),e.rotate(-.04),e.fillStyle=`#c4a06a`,e.beginPath(),e.ellipse(0,0,U.scale*1.55,U.scale*1.28,0,0,Math.PI*2),e.fill(),e.fillStyle=`#b08a56`,e.beginPath(),e.ellipse(0,U.scale*.04,U.scale*1.38,U.scale*1.12,0,0,Math.PI*2),e.fill(),e.strokeStyle=`rgba(74, 46, 24, 0.45)`,e.lineWidth=1.5,e.setLineDash([4,5]),e.beginPath(),e.ellipse(0,0,U.scale*1.46,U.scale*1.2,0,0,Math.PI*2),e.stroke(),e.setLineDash([]),e.restore()}function ru(e){e.save(),e.translate(U.cx,U.cy),e.scale(U.scale,U.scale),e.beginPath();for(let t=0;t<=F;t+=1){let n=O(t%F),r=A(n),i=Math.cos(n)*r,a=Math.sin(n)*r;t===0?e.moveTo(i,a):e.lineTo(i,a)}e.closePath(),e.setLineDash([.04,.028]),e.strokeStyle=`rgba(255, 236, 204, 0.88)`,e.lineWidth=.018,e.stroke(),e.restore()}function iu(e,t,n,r){e.save(),e.translate(U.cx,U.cy),e.scale(U.scale,U.scale),e.beginPath(),au(e,t),e.closePath();let i=e.createRadialGradient(-.15,-.2,.1,0,0,1.3);if(i.addColorStop(0,n.body),i.addColorStop(1,n.bodyDark),e.fillStyle=i,e.fill(),e.save(),e.clip(),ou(e,t,n),cu(e,t,n),ed(e,n),n.finish===`grain`&&nd(e),n.finish===`chalk`&&td(e),e.restore(),e.lineWidth=.018,e.strokeStyle=`rgba(20, 14, 10, 0.55)`,e.stroke(),t.broken&&(e.strokeStyle=`#f0d7b0`,e.lineWidth=.02,e.beginPath(),e.moveTo(Math.cos(t.breakAngle)*.1,Math.sin(t.breakAngle)*.1),e.lineTo(Math.cos(t.breakAngle)*1.3,Math.sin(t.breakAngle)*1.3),e.stroke()),!r)for(let n of t.flaws.slice(-8)){let r=rd(t,n.angle);e.fillStyle=n.kind===`nick`?`rgba(40, 24, 16, 0.55)`:`rgba(90, 40, 24, 0.45)`,e.beginPath(),e.arc(Math.cos(n.angle)*r*.92,Math.sin(n.angle)*r*.92,.035,0,Math.PI*2),e.fill()}e.restore()}function au(e,t){for(let n=0;n<F;n+=1){let r=O(n),i=t.radii[n],a=Math.cos(r)*i,o=Math.sin(r)*i;n===0?e.moveTo(a,o):e.lineTo(a,o)}}function ou(e,t,n){e.beginPath(),au(e,t),e.closePath(),e.lineWidth=.08,e.strokeStyle=n.cortex;let r=0;for(let e=0;e<F;e+=1){let n=dn()?t.original[e]*.62:A(O(e));r+=Math.max(0,t.radii[e]-n)}e.globalAlpha=N(r/18,.08,.85),e.stroke(),e.globalAlpha=1}function su(e){let t=e.reachScale??1;return e.length===void 0?e.tool===`hammerstone`?Math.max(.14,e.depth*1.7+.1)*t:e.tool===`billet`?Math.max(.22,e.depth*3.5+.16)*t:e.tool===`bopper`?Math.max(.18,e.depth*2.7+.13)*t:Math.max(.16,e.depth*2.4+.12)*t:e.length}function cu(e,t,n){e.save(),e.beginPath(),au(e,t),e.closePath(),e.clip();for(let r of t.scars){let i=rd(t,r.angle),a=su(r),o=r.tool===`flaker`||r.tool===`notcher`||r.length!==void 0,s=r.tool===`hammerstone`?1.22:1.34,c=o?.42:s-.18,l=r.travel??r.angle+Math.PI,u=Math.cos(r.angle)*i+Math.cos(l)*a*c,d=Math.sin(r.angle)*i+Math.sin(l)*a*c;e.save(),e.translate(u,d),e.rotate(o?l-Math.PI:l),r.tool===`hammerstone`?uu(e,r,n,a):r.tool===`billet`||r.tool===`bopper`?du(e,r,n,a):lu(e,r,n,a),e.restore()}e.restore(),e.globalAlpha=1}function lu(e,t,n,r){let i=t.width*.72,a=r;e.fillStyle=n.scar,e.globalAlpha=.72+t.quality*.22,e.beginPath(),e.ellipse(0,0,a,i,0,0,Math.PI*2),e.fill(),e.strokeStyle=`rgba(255, 244, 220, 0.55)`,e.lineWidth=Math.min(.012,Math.max(.004,i*.45)),e.globalAlpha=.9,e.beginPath(),e.ellipse(0,0,a,i,0,0,Math.PI*2),e.stroke(),e.strokeStyle=`rgba(30, 20, 14, 0.45)`,e.lineWidth=.008;for(let t of[.38,.62,.84])e.beginPath(),e.ellipse(a*.08,0,a*t,i*t,0,Math.PI*.15,Math.PI*1.15),e.stroke()}function uu(e,t,n,r){let i=t.width*.95,a=r;e.fillStyle=n.scar,e.globalAlpha=.78+t.quality*.18,e.beginPath(),e.moveTo(-a*1.08,i*.78),e.bezierCurveTo(-a*.4,i*1.02,a*.22,i*.92,a*.52,i*.62),e.quadraticCurveTo(a*1.02,0,a*.52,-i*.62),e.bezierCurveTo(a*.22,-i*.92,-a*.4,-i*1.02,-a*1.08,-i*.78),e.quadraticCurveTo(-a*1.22,0,-a*1.08,i*.78),e.closePath(),e.fill(),e.strokeStyle=`rgba(255, 236, 210, 0.7)`,e.lineWidth=.012,e.globalAlpha=.95,e.stroke(),e.fillStyle=`rgba(20, 12, 8, 0.28)`,e.globalAlpha=.85,e.beginPath(),e.ellipse(-a*.42,0,a*.26,i*.4,0,0,Math.PI*2),e.fill(),e.strokeStyle=`rgba(40, 24, 16, 0.55)`,e.lineWidth=.01;for(let t of[.34,.58])e.beginPath(),e.ellipse(-a*.08,0,a*t,i*t*.78,0,Math.PI*.2,Math.PI*1.8),e.stroke()}function du(e,t,n,r){let i=t.tool===`bopper`,a=t.width*(i?.62:.78),o=r;e.fillStyle=n.scar,e.globalAlpha=.64+t.quality*.24,e.beginPath(),e.moveTo(-o*1.2,a*.68),e.bezierCurveTo(-o*.35,a*.98,o*.28,a*.82,o*.58,a*.52),e.quadraticCurveTo(o*1.05,0,o*.58,-a*.52),e.bezierCurveTo(o*.28,-a*.82,-o*.35,-a*.98,-o*1.2,-a*.68),e.quadraticCurveTo(-o*1.34,0,-o*1.2,a*.68),e.closePath(),e.fill(),e.strokeStyle=i?`rgba(255, 244, 220, 0.42)`:`rgba(255, 244, 220, 0.5)`,e.lineWidth=i?.007:.009,e.globalAlpha=.85,e.stroke(),e.strokeStyle=i?`rgba(30, 20, 14, 0.32)`:`rgba(30, 20, 14, 0.4)`,e.lineWidth=i?.005:.006;let s=i?[.22,.4,.58,.74]:[.18,.32,.46,.6,.74,.88];for(let t of s){let n=o*.62-o*1.45*t,r=a*(.42+Math.sin(t*Math.PI)*.42);e.beginPath(),e.moveTo(n,-r),e.quadraticCurveTo(n+o*.05,0,n,r),e.stroke()}}function ed(e,t){let n=e.createRadialGradient(-.28,-.34,.05,-.1,-.1,.9);if(n.addColorStop(0,t.sheen),n.addColorStop(1,`rgba(255,255,255,0)`),e.fillStyle=n,e.fillRect(-1.4,-1.4,2.8,2.8),!t.gloss)return;let r=t.finish===`glass`||t.finish===`porcelain`,i=e.createRadialGradient(-.34,-.4,.01,-.28,-.32,r?.34:.5);i.addColorStop(0,r?`rgba(255, 255, 255, 0.86)`:`rgba(255, 255, 255, 0.58)`),i.addColorStop(.45,`rgba(255, 248, 236, 0.22)`),i.addColorStop(1,`rgba(255,255,255,0)`),e.fillStyle=i,e.fillRect(-1.4,-1.4,2.8,2.8)}function td(e){e.fillStyle=`rgba(244, 238, 226, 0.28)`;for(let t=0;t<46;t+=1){let n=Math.sin(t*9.4)*.78,r=Math.cos(t*6.1)*.82;e.beginPath(),e.ellipse(n,r,.028+t%3*.008,.016,t,0,Math.PI*2),e.fill()}}function nd(e){for(let t=0;t<90;t+=1){let n=Math.sin(t*12.2)*.82,r=Math.cos(t*7.7)*.86;e.fillStyle=t%2?`rgba(255, 248, 236, 0.28)`:`rgba(90, 70, 52, 0.22)`,e.beginPath(),e.arc(n,r,.012+t%4*.005,0,Math.PI*2),e.fill()}}function rd(e,t){let n=(t+Math.PI)/(Math.PI*2)*F,r=Math.round(n)%F;return e.radii[(r+F)%F]}function id(e){if(!I.spot||!I.piece)return;let t=I.piece.radii[I.spot.index],n=U.cx+Math.cos(I.spot.angle)*t*U.scale,r=U.cy+Math.sin(I.spot.angle)*t*U.scale;e.save(),e.strokeStyle=`rgba(244, 232, 210, 0.9)`,e.lineWidth=2,e.beginPath(),e.arc(n,r,L.aimR,0,Math.PI*2),e.stroke(),I.difficulty!==`expert`&&(e.fillStyle=`#f4e8d2`,e.beginPath(),e.arc(n,r,es(),0,Math.PI*2),e.fill(),e.strokeStyle=`#2a2118`,e.lineWidth=1.5,e.stroke());let i=I.phase===`accuracy`?I.travel-Math.PI:L.arrow,a=n+Math.cos(i)*(L.aimR+18),o=r+Math.sin(i)*(L.aimR+18),s=n-Math.cos(i)*(L.aimR*.55),c=r-Math.sin(i)*(L.aimR*.55);e.strokeStyle=`rgba(92, 68, 44, 0.9)`,e.lineWidth=3,e.beginPath(),e.moveTo(a,o),e.lineTo(s,c),e.stroke();let l=Math.atan2(c-o,s-a);if(e.save(),e.translate(s,c),e.rotate(l),e.fillStyle=`#d8c4a4`,e.strokeStyle=`#5c4632`,e.lineWidth=1.4,e.beginPath(),e.moveTo(18,0),e.lineTo(6,-9),e.lineTo(3,-4),e.lineTo(-8,-7),e.lineTo(-4,0),e.lineTo(-8,7),e.lineTo(3,4),e.lineTo(6,9),e.closePath(),e.fill(),e.stroke(),e.beginPath(),e.moveTo(14,0),e.lineTo(-1,0),e.stroke(),e.restore(),I.phase===`accuracy`){let t=n+Math.cos(i)*L.ball,a=r+Math.sin(i)*L.ball;e.fillStyle=I.difficulty!==`expert`&&Math.abs(L.ball)<=L.dotR+es()?`#ffd0c8`:`#e23b32`,e.beginPath(),e.arc(t,a,L.dotR,0,Math.PI*2),e.fill()}e.restore()}function ad(e){if(!I.spot||!I.piece)return;let t=I.piece.radii[I.spot.index],n=U.cx+Math.cos(I.spot.angle)*t*U.scale,r=U.cy+Math.sin(I.spot.angle)*t*U.scale;e.strokeStyle=I.result?.kind===`clean`?`rgba(244, 228, 196, 0.9)`:`rgba(226, 59, 50, 0.8)`,e.lineWidth=2,e.beginPath(),e.arc(n,r,16,0,Math.PI*2),e.stroke()}function od(e){for(let t of V)e.globalAlpha=N(t.life*2,0,1),e.fillStyle=t.color,e.beginPath(),e.arc(t.x,t.y,t.size,0,Math.PI*2),e.fill();e.globalAlpha=1}function sd(){let e=document.querySelector(`#power-bar`),t=document.querySelector(`#power-zone`),n=document.querySelector(`#power-slider`);if(!e||!t||!n)return;let r=I.spot?lr(q(),I.spot.angle):!1,i=I.spot&&I.piece?dr(I.piece,I.spot.angle):1;if(e.classList.toggle(`tapered`,I.difficulty===`expert`),I.difficulty===`expert`){e.style.background=`linear-gradient(90deg, #8d7358, #d7c2a0)`,t.style.opacity=`0`,n.style.left=`${L.slider*100}%`;return}let a=ei(r,I.difficulty,i),o=e=>`${(e*100).toFixed(2)}%`;e.style.background=`linear-gradient(90deg,
    #c4332a 0%,
    #c4332a ${o(Math.max(0,a.yellow0-.04))},
    #e0b03a ${o(a.yellow0)},
    #e0b03a ${o(a.green0)},
    #3faf62 ${o(a.green0)},
    #3faf62 ${o(a.green1)},
    #e0b03a ${o(a.green1)},
    #e0b03a ${o(a.yellow1)},
    #c4332a ${o(Math.min(1,a.yellow1+.04))},
    #c4332a 100%)`,t.style.opacity=`0`,n.style.left=`${L.slider*100}%`}function $(){if(I.screen!==`play`)return;let e=document.querySelector(`#power-panel`),t=document.querySelector(`#power-zone`);e?.classList.toggle(`live`,I.phase===`power`||I.phase===`length`),t?.classList.toggle(`length-zone`,I.phase===`length`);let n=P.querySelector(`[data-action="finish"]`);n&&(n.disabled=!uo()),sd()}function cd(){let e=window.visualViewport?.height??window.innerHeight;document.documentElement.style.setProperty(`--app-height`,`${Math.round(e)}px`),z&&dc()}cd(),window.addEventListener(`resize`,cd),window.visualViewport?.addEventListener(`resize`,cd),window.visualViewport?.addEventListener(`scroll`,cd),window.addEventListener(`pointerdown`,()=>y(),{passive:!0}),document.addEventListener(`gesturestart`,e=>{e.preventDefault()}),window.addEventListener(`keydown`,e=>{(e.code===`Space`||e.code===`Enter`)&&I.screen===`play`&&(e.preventDefault(),I.phase===`place`&&I.spot&&!I.tutorial?nl():(I.phase===`accuracy`||I.phase===`power`||I.phase===`length`)&&rl())}),window.addEventListener(`pointerdown`,e=>{if(I.screen!==`play`||I.phase!==`accuracy`&&I.phase!==`power`&&I.phase!==`length`)return;let t=e.target;t instanceof Element&&t.closest(`button`)||(e.preventDefault(),y(),rl())},{passive:!1}),location.protocol.startsWith(`http`)&&`serviceWorker`in navigator&&window.addEventListener(`load`,()=>{navigator.serviceWorker.register(`./sw.js`)}),window.addEventListener(`pagehide`,()=>{K(),Z()}),document.addEventListener(`visibilitychange`,()=>{K(),document.visibilityState===`hidden`&&Z()}),window.flintBannerHeight=e=>{let t=Math.max(0,Math.round(e));document.documentElement.style.setProperty(`--ad-banner`,`${t}px`)},window.flintAdEvent=(e,t)=>{ro=!1,e===`earned`&&t===`double`&&I.piece&&I.grade&&!I.sold&&!I.breakSaved&&I.pointId?(I.shells+=no()*2,I.sold=!0,I.ad=null,I.adNote=``,de(I.shells),X()):e===`earned`&&t===`save`&&I.piece?.broken?(I.piece.broken=!1,I.breakSaved=!0,I.ad=null,I.adNote=``,I.screen=`play`,I.phase=`place`,I.spot=null,X()):(e===`closed`||e===`failed`)&&(I.ad===`interstitial`||t===`interstitial`?(I.ad=null,oo()):I.ad&&=null,I.adNote=e===`failed`?`The test ad could not load. You can try again.`:``,X())},function(){try{let e=localStorage.getItem(ra);if(!e)return;let t=JSON.parse(e),n=t.screen;if(n!==`point`&&n!==`blank`&&n!==`tool`&&n!==`diff`&&n!==`play`&&n!==`result`)return;let r=t.stoneId;if(r!==`obsidian`&&r!==`flint`&&r!==`ridge`&&r!==`chert`&&r!==`jasper`&&r!==`quartzite`)return;let i=t.pointId,a=i===`freestyle`||C.some(e=>e.id===i);if(n!==`point`&&n!==`blank`&&!a)return;let o=t.toolId,s=o===`hammerstone`||o===`billet`||o===`bopper`||o===`flaker`||o===`notcher`;if(n===`diff`&&!s)return;let c=t.piece;if((n===`play`||n===`result`)&&(!c||!s||c.radii?.length!==128))return;I.screen=n,I.stoneId=r,I.pointId=a?i:null,I.blank=t.blank===`spall`?`spall`:`cobble`,I.heated=t.heated===!0,I.difficulty=t.difficulty===`moderate`||t.difficulty===`expert`?t.difficulty:`easy`,I.difficultyPicked=n===`play`||n===`result`||t.difficultyPicked===!0,I.toolId=s?o:null,I.shells=typeof t.shells==`number`?Math.max(0,Math.floor(t.shells)):ue(),I.sold=t.sold===!0,I.breakSaved=t.breakSaved===!0,I.paid=typeof t.paid==`number`?t.paid:0,I.piece=c&&c.radii?.length===128?c:null,I.startMass=typeof t.startMass==`number`?t.startMass:1,I.seed=typeof t.seed==`number`?t.seed:1,I.phase=`place`,I.spot=null,I.grade=t.grade??null,I.tutorial=t.tutorial===!0&&n===`play`,I.resumePlay=t.resumePlay===!0&&n===`tool`,I.pointInfo=t.pointInfo===!0&&n===`point`&&a,I.toolInfo=t.toolInfo===!0&&n===`tool`&&s,I.blankPicked=t.blankPicked===!0||n!==`blank`,I.heatPicked=t.heatPicked===!0||n!==`blank`,I.pointId===`freestyle`?un(!0):I.pointId&&ln(I.pointId),I.piece?.broken&&(I.screen=`result`),I.screen===`result`&&I.piece&&!I.piece.broken&&I.pointId===`freestyle`&&I.grade&&!I.sold&&typeof I.grade.payBase!=`number`&&(I.grade=ai(I.piece,I.startMass,I.difficulty,lc()))}catch{ns()}}(),X(),window.setInterval(()=>{I.screen===`play`&&K()},1e3);