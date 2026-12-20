(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var e=null,t=null,n=null,r={},i={},a={hammerstone:[`sounds/hammer-1.wav`,`sounds/hammer-2.wav`,`sounds/hammer-3.wav`],billet:[`sounds/billet-1.wav`,`sounds/billet-2.wav`,`sounds/billet-3.wav`],bopper:[`sounds/bopper-1.wav`,`sounds/bopper-2.wav`,`sounds/bopper-3.wav`],flaker:[`sounds/flaker-1.wav`,`sounds/flaker-2.wav`,`sounds/flaker-3.wav`]};function o(e){return new URL(e,document.baseURI).href}function s(){let e=navigator.audioSession;e&&(e.type=`playback`)}function c(){return typeof AudioContext>`u`?null:(s(),(e||=new AudioContext).state===`suspended`&&e.resume(),e)}function l(){if(s(),n){n.paused&&n.play().catch(()=>{});return}let e=new Audio(o(`sounds/silence.wav`));e.loop=!0,e.volume=.01,n=e,e.play().catch(()=>{})}async function u(e,t){try{let n=await(await fetch(o(t))).arrayBuffer();return n.byteLength===0?null:await e.decodeAudioData(n.slice(0))}catch{return null}}async function d(){let e=c();if(!e)return;let n=[];for(let[t,s]of Object.entries(a))n.push(Promise.all(s.map(t=>u(e,t))).then(e=>{let n=e.filter(e=>e!==null);r[t]=n,i[t]=s.map(o)}));n.push(u(e,`sounds/shatter.wav`).then(e=>{r.shatter=e?[e]:[],i.shatter=[o(`sounds/shatter.wav`)]})),await Promise.all(n),Object.values(r).some(e=>e.length>0)||(t=null)}function f(){l();for(let[e,t]of Object.entries(a))i[e]=t.map(o);i.shatter=[o(`sounds/shatter.wav`)],c()&&!t&&(t=d())}function p(e,t,n,r){let i=c();if(!i)return;let a=i.createOscillator(),o=i.createGain();a.type=n,a.frequency.value=e,o.gain.value=r,o.gain.exponentialRampToValueAtTime(1e-4,i.currentTime+t),a.connect(o),o.connect(i.destination),a.start(),a.stop(i.currentTime+t)}function m(e,t,n){let r=c();if(!r)return;let i=Math.floor(r.sampleRate*e),a=r.createBuffer(1,i,r.sampleRate),o=a.getChannelData(0);for(let e=0;e<i;e+=1)o[e]=Math.random()*2-1;let s=r.createBufferSource();s.buffer=a;let l=r.createBiquadFilter();l.type=`highpass`,l.frequency.value=n;let u=r.createGain();u.gain.value=t,u.gain.exponentialRampToValueAtTime(1e-4,r.currentTime+e),s.connect(l),l.connect(u),u.connect(r.destination),s.start()}function h(e,t){let n=c(),a=r[e];if(n&&a&&a.length>0&&n.state===`running`){let e=n.createBufferSource();e.buffer=a[Math.floor(Math.random()*a.length)],e.playbackRate.value=.96+Math.random()*.08;let r=n.createGain();return r.gain.value=t,e.connect(r),r.connect(n.destination),e.start(),!0}let o=i[e];return o&&o.length>0?(function(e,t){let n=new Audio(e);n.volume=Math.max(0,Math.min(1,t)),n.play().catch(()=>{})}(o[Math.floor(Math.random()*o.length)],t),!0):!1}function ee(e,t){f(),h(e,t?1:.7)||(e===`flaker`?(m(.05,t?.08:.05,1400),p(640,.05,`triangle`,.05)):e===`billet`||e===`bopper`?(m(t?.1:.07,t?.1:.06,280),p(e===`billet`?110:140,.12,`sine`,.08)):(m(t?.12:.08,t?.12:.08,900),p(t?180:120,.1,`sine`,.06)))}var te=[{id:`obsidian`,name:`Obsidian`,origin:`Volcanic glass`,blurb:`Flakes cleanly and takes a razor edge. A heavy blow can split the whole piece.`,toughness:.28,brittleness:.92,flakeEase:.95,body:`#2a2c31`,bodyDark:`#121316`,cortex:`#3d3a36`,scar:`#4a4e58`,sheen:`rgba(210, 220, 235, 0.28)`},{id:`flint`,name:`Flint`,origin:`Chalk country nodule`,blurb:`The classic knapping stone. Predictable, with a thin chalky rind still on the back.`,toughness:.52,brittleness:.55,flakeEase:.78,body:`#6d7380`,bodyDark:`#3c414c`,cortex:`#cbb892`,scar:`#8b919c`,sheen:`rgba(230, 226, 214, 0.18)`},{id:`chert`,name:`Edwards chert`,origin:`River cobble`,blurb:`Tough and a little stubborn. It wants a firmer strike before a flake lets go.`,toughness:.7,brittleness:.4,flakeEase:.62,body:`#c2b194`,bodyDark:`#8a7658`,cortex:`#e4d3b0`,scar:`#d7c7a8`,sheen:`rgba(255, 248, 230, 0.2)`},{id:`jasper`,name:`Jasper`,origin:`Iron-rich seam`,blurb:`Dense red stone. It holds an edge, but a glancing blow leaves a stubborn step.`,toughness:.64,brittleness:.48,flakeEase:.66,body:`#8d3d34`,bodyDark:`#5a241f`,cortex:`#b56a4a`,scar:`#a85a4c`,sheen:`rgba(255, 210, 180, 0.16)`},{id:`quartzite`,name:`Quartzite`,origin:`Grainy river stone`,blurb:`Hard and granular. Flakes tear rather than run, so the timing has to be honest.`,toughness:.86,brittleness:.34,flakeEase:.45,body:`#b7a48c`,bodyDark:`#7d6c58`,cortex:`#d9cbb6`,scar:`#cbbba6`,sheen:`rgba(255, 255, 255, 0.22)`}],ne=[{id:`hammerstone`,name:`Hammerstone`,kind:`Hard hammer`,blurb:`A dense cobble for opening the stone and driving off thick flakes.`,minBite:.09,maxBite:.3,scarWidth:.5,thinning:.12,windowScale:1.05},{id:`billet`,name:`Antler bopper`,kind:`Soft hammer`,blurb:`A cut moose-antler bopper. It spreads the blow and pulls long thinning flakes across the face.`,minBite:.05,maxBite:.18,scarWidth:.58,thinning:.16,windowScale:1},{id:`bopper`,name:`Copper bopper`,kind:`Middle hammer`,blurb:`A copper billet for shaping. Controlled, with less shock than stone on stone.`,minBite:.032,maxBite:.12,scarWidth:.4,thinning:.1,windowScale:.92},{id:`flaker`,name:`Antler tine`,kind:`Pressure flaker`,blurb:`Pressed, not struck. A worn antler tine takes small flakes from the edge, the tip, and the last corrections.`,minBite:.014,maxBite:.06,scarWidth:.0325,thinning:.05,windowScale:.84}];function re(e){let t=te.find(t=>t.id===e);if(!t)throw Error(`Unknown stone ${e}`);return t}function ie(e){let t=ne.find(t=>t.id===e);if(!t)throw Error(`Unknown tool ${e}`);return t}var ae=`flintknapping-shells`,g={quartzite:{stone:0,heat:8,spall:10},flint:{stone:5,heat:8,spall:12},chert:{stone:12,heat:10,spall:15},jasper:{stone:20,heat:12,spall:18},obsidian:{stone:35,heat:null,spall:25}},oe={freestyle:12,mousterian:18,levallois:22,stillbay:30,aterian:36,clovis:42,dalton:50,folsom:58,fishtail:68,cahokia:75,solutrean:85};function se(){try{let e=localStorage.getItem(ae),t=e===null?0:Number(e);return Number.isFinite(t)?Math.max(0,Math.floor(t)):0}catch{return 0}}function ce(e){try{localStorage.setItem(ae,String(Math.max(0,Math.floor(e))))}catch{}}function le(){return`<svg class="clamshell" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 21C5.4 21 2.2 15.6 2.8 9.8 3.4 5.2 7.4 2.2 12 1.8c4.6.4 8.6 3.4 9.2 8 .6 5.8-2.6 11.2-9.2 11.2Z" fill="#f6ead6" stroke="#b08958" stroke-width="1.3"/>
    <path d="M12 19.4V4.6M12 19.4 5.6 7.2M12 19.4l6.4-12.2M12 19.4 3.6 12.4M12 19.4l8.4-7" fill="none" stroke="#d2b48a" stroke-width="0.9"/>
    <circle cx="12" cy="16.4" r="2.05" fill="#2c1c12"/>
    <circle cx="12" cy="16.4" r="0.7" fill="#f8f1e4"/>
  </svg>`}function _(e){return e===0?`Free`:`<span class="price"><span>${e}</span>${le()}</span>`}function ue(e,t){let n=oe[e],r=Math.max(-1,Math.min(1,(t-90)/10))*.07;return Math.max(1,Math.round(n*(1+r)))}function de(e){let t=e.match(/rgba?\(([^)]+)\)/);if(!t)return`rgba(255, 255, 255, 0.55)`;let n=t[1].split(`,`).map(e=>e.trim()),r=Math.min(.72,(Number(n[3]??.2)||.2)+.34);return`rgba(${n[0]}, ${n[1]}, ${n[2]}, ${r})`}var v=[{id:`stillbay`,name:`Stillbay Point`,place:`Southern Africa`,blurb:`A leaf-shaped biface with a rounded base and a careful, even edge.`,outline:[[0,-1],[.16,-.74],[.3,-.34],[.34,.08],[.26,.4],[.12,.56],[0,.62],[-.12,.56],[-.26,.4],[-.34,.08],[-.3,-.34],[-.16,-.74]]},{id:`aterian`,name:`Aterian Tanged Point`,place:`North Africa`,blurb:`A leaf blade that narrows into a stem, made to be hafted.`,outline:[[0,-1],[.2,-.7],[.34,-.28],[.32,.12],[.16,.32],[.1,.4],[.1,.62],[.06,.7],[-.06,.7],[-.1,.62],[-.1,.4],[-.16,.32],[-.32,.12],[-.34,-.28],[-.2,-.7]]},{id:`levallois`,name:`Levallois Point`,place:`Prepared core`,blurb:`A triangular point with straight sides and a broad, level base.`,outline:[[0,-.98],[.16,-.62],[.32,-.12],[.44,.42],[.4,.56],[0,.58],[-.4,.56],[-.44,.42],[-.32,-.12],[-.16,-.62]]},{id:`mousterian`,name:`Mousterian Point`,place:`Middle Paleolithic`,blurb:`A broader triangular point, thick through the middle, with a sturdy base.`,outline:[[0,-.86],[.2,-.52],[.38,-.08],[.48,.34],[.4,.56],[.16,.64],[0,.66],[-.16,.64],[-.4,.56],[-.48,.34],[-.38,-.08],[-.2,-.52]]},{id:`solutrean`,name:`Solutrean Laurel-Leaf Point`,place:`Ice Age Europe`,blurb:`A long, thin laurel leaf, widest through the middle and pointed at both ends.`,outline:[[0,-1.04],[.14,-.62],[.24,-.16],[.26,.16],[.16,.58],[0,.96],[-.16,.58],[-.26,.16],[-.24,-.16],[-.14,-.62]]},{id:`clovis`,name:`Clovis Point`,place:`North America`,blurb:`A lance-shaped point, widest near the base, with a concave hafting end.`,outline:[[0,-1.02],[.18,-.66],[.32,-.18],[.4,.28],[.36,.54],[.2,.46],[0,.36],[-.2,.46],[-.36,.54],[-.4,.28],[-.32,-.18],[-.18,-.66]]},{id:`folsom`,name:`Folsom Point`,place:`North America`,blurb:`A smaller lance point with a deep concave base and a slight waist.`,outline:[[0,-.92],[.14,-.58],[.24,-.12],[.26,.22],[.22,.4],[.28,.54],[.16,.46],[0,.34],[-.16,.46],[-.28,.54],[-.22,.4],[-.26,.22],[-.24,-.12],[-.14,-.58]]},{id:`dalton`,name:`Dalton Point`,place:`North America`,blurb:`A lance point with a concave base, a lightly flared haft, and a serrated edge.`,serrated:!0,outline:[[0,-.98],[.16,-.62],[.28,-.16],[.32,.22],[.28,.42],[.34,.56],[.18,.48],[0,.4],[-.18,.48],[-.34,.56],[-.28,.42],[-.32,.22],[-.28,-.16],[-.16,-.62]]},{id:`cahokia`,name:`Cahokia Tri-Notched Arrowhead`,place:`Mississippi valley`,blurb:`A triangular arrowhead with a notch on each side and one in the base.`,outline:[[0,-.94],[.22,-.5],[.4,.02],[.46,.34],[.34,.3],[.4,.5],[.36,.64],[.18,.52],[0,.42],[-.18,.52],[-.36,.64],[-.4,.5],[-.34,.3],[-.46,.34],[-.4,.02],[-.22,-.5]]},{id:`fishtail`,name:`Fishtail Point (Fell's Cave)`,place:`South America`,blurb:`A pointed blade on a narrow stem that flares into a fishtail base.`,outline:[[0,-1],[.18,-.64],[.32,-.18],[.3,.16],[.14,.32],[.12,.48],[.28,.6],[.22,.72],[0,.64],[-.22,.72],[-.28,.6],[-.12,.48],[-.14,.32],[-.3,.16],[-.32,-.18],[-.18,-.64]]}],et=new Map;function tt(e){let t=v.find(t=>t.id===e);if(!t)throw Error(`Unknown point ${e}`);return t}function nt(e,t,n){let r=et.get(e);if(r&&r.length===t)return r;let i=tt(e),a=[];for(let e=0;e<t;e+=1){let t=n(e),r=rt(i.outline,Math.cos(t),Math.sin(t));if(i.serrated){let n=Math.abs(Math.atan2(Math.sin(t+Math.PI/2),Math.cos(t+Math.PI/2)));n>.4&&n<2.35&&(r+=Math.sin(e*1.85)*.012)}a.push(r)}return et.set(e,a),a}function rt(e,t,n){let r=1/0;for(let i=0;i<e.length;i+=1){let[a,o]=e[i],[s,c]=e[(i+1)%e.length],l=it(t,n,a,o,s,c);l!==null&&l<r&&(r=l)}return Number.isFinite(r)?r:.4}function it(e,t,n,r,i,a){let o=i-n,s=a-r,c=e*s-t*o;if(Math.abs(c)<1e-8)return null;let l=(n*s-r*o)/c,u=(n*t-r*e)/c;return l>.001&&u>=0&&u<=1?l:null}var y=`clovis`,b=!1,x=.24;function at(e){y=e,b=!1}function ot(e){b=e}function st(){return b}function S(e){return e/128*Math.PI*2-Math.PI}function ct(e){let t=(C(e)+Math.PI)/(Math.PI*2);return Math.round(t*128)%128}function C(e){let t=e;for(;t<=-Math.PI;)t+=Math.PI*2;for(;t>Math.PI;)t-=Math.PI*2;return t}function w(e,t){return Math.abs(C(e-t))}function T(e){let t=nt(y,128,S),n=(C(e)+Math.PI)/(Math.PI*2)*128,r=Math.floor(n)%128,i=(r+1)%128,a=n-Math.floor(n);return t[r]*(1-a)+t[i]*a}function lt(e){let t=[],n=[];for(let r=0;r<128;r+=1){let i=S(r),a=1.2+(.035*Math.sin(i*3+e)+.022*Math.sin(i*5-e*1.7)+.012*Math.cos(i*8+e*.4));t.push(a),n.push(a)}return dt(t,n,1)}function ut(e){let t=[],n=[];for(let r=0;r<128;r+=1){let i=S(r),a=.018*Math.sin(i*4+e)+.01*Math.cos(i*7-e*.6),o=T(i)+.15+a;t.push(o),n.push(o)}return dt(t,n,.72)}function dt(e,t,n){return{radii:e,original:t,thickness:n,scars:[],flaws:[],strikes:0,cleanFlakes:0,broken:!1,breakAngle:0}}function E(e){let t=0;for(let n=0;n<128;n+=1){let r=b?x:T(S(n));t+=Math.max(0,e.radii[n]-r)}return t}function en(e){if(b)return 0;let t=0;for(let n=0;n<128;n+=1)t+=Math.max(0,T(S(n))-e.radii[n]);return t}function tn(e,t){let n=0,r=0;for(let i=-4;i<=4;i+=1){let a=(t+i+128)%128,o=1-Math.abs(i)/5,s=b?x:T(S(a));n+=Math.max(0,e.radii[a]-s)*o,r+=o}return n/r}function D(e,t){return e.flaws.some(e=>e.kind===`step`&&w(e.angle,t)<.38)}function nn(e){let t=e?.15:.25,n=(t+(e?.75:.65))/2,r=.5;return{green0:r-t/2,green1:r+t/2,yellow0:r-n,yellow1:r+n}}function rn(e,t){let n=nn(t);return e>=n.green0&&e<=n.green1?`green`:e>=n.yellow0&&e<=n.yellow1?`yellow`:`red`}function O(e,t){return e.minBite+t*(e.maxBite-e.minBite)}function an(e,t,n,r,i,a,o,s){e.strikes+=1;let c=tn(e,r.index),l=n.id===`flaker`&&s!==void 0,u=l?A(s??.5,0,1):void 0,d=l?.42+u*.7:1,f=D(e,r.angle),p=rn(a,f),m=l?rn(u,f):`green`;if(i<.28)return cn(e,r,.012),e.flaws.push({angle:r.angle,kind:`nick`}),{kind:`glance`,title:`Glancing blow`,detail:`The strike landed off the platform. Only a chip came away.`,quality:i};if(p===`red`||m===`red`){let s=A(.32+t.brittleness*.4+(1-e.thickness)*.2,.28,.82);if(Math.random()<s)return e.broken=!0,e.breakAngle=r.angle,{kind:`shatter`,title:`The stone broke`,detail:`The blow landed in the red and the point split.`,quality:0};let c=k(e,r,n,O(n,a)*(.7+t.flakeEase*.2)*d,i*.55,!0,o,u);return e.flaws.push({angle:r.angle,kind:`hinge`}),c&&ln(e)?(e.broken=!0,e.breakAngle=r.angle,{kind:`shatter`,title:`The edge gave way`,detail:`The flake drove past the line and the point snapped.`,quality:0}):{kind:`overshot`,title:`Heavy blow`,detail:`The strike landed in the red. The flake ran hard, and the point held.`,quality:i*.45}}if(p===`yellow`||m===`yellow`)return k(e,r,n,O(n,a)*.34*i*d,i*.45,!1,o,u),D(e,r.angle)||e.flaws.push({angle:r.angle,kind:`step`}),{kind:`short`,title:`Step fracture`,detail:`The blow landed in the yellow and left a step. The green band stays narrow here until that step is struck off.`,quality:i*.4};let h=A(i*.62+.3,0,1),ee=Math.min(c*(.55+h*.4),O(n,a));return k(e,r,n,Math.max(.008,ee*(.75+t.flakeEase*.25)*d),h,!1,o,u),e.thickness=A(e.thickness-n.thinning*(.35+h*.65)*.28,.18,1),h>.72&&(e.cleanFlakes+=1),function(e,t){e.flaws=e.flaws.filter(e=>!(e.kind===`step`&&w(e.angle,t)<.38))}(e,r.angle),ln(e)?(e.broken=!0,e.breakAngle=r.angle,{kind:`shatter`,title:`The point snapped`,detail:`Too much stone came off a narrow section.`,quality:0}):{kind:`clean`,title:h>.86?`Clean flake`:`Flake ran`,detail:h>.86?`The flake followed the face and left a smooth scar.`:`Stone came away, with a slightly uneven scar.`,quality:h}}function on(e,t){let n=E(e)/Math.max(t,.001),r=en(e),i=sn(e),a=e.flaws.length*2.4,o=(1-e.thickness)*18;if(b){let t=22+A(1-n,0,1)*34+o+Math.min(12,e.cleanFlakes*.45)-i*34-a,r=Math.round(A(t,0,100));return{score:r,title:r>=80?`A freestyle point`:r>=60?`A freestyle biface`:`A freestyle blank`,detail:`No set outline. The grade follows symmetry, thickness, and how clean the scars ran.`}}let s=100-n*70-r*38-i*26-a+o+Math.min(8,e.cleanFlakes*.35),c=Math.round(A(s,0,100));return c>=88?{score:c,title:`A finished point`,detail:`The edges meet, the faces are thin, and the scars run clean.`}:c>=74?{score:c,title:`A serviceable point`,detail:`It would hunt. A few scars still stand proud of the face.`}:c>=56?{score:c,title:`A rough biface`,detail:`The shape is there. The edges and the thickness still need work.`}:{score:c,title:`A worked blank`,detail:`Stone came off, but the piece never settled into a point.`}}function sn(e){let t=0;for(let n=0;n<128;n+=1){let r=S(n),i=ct(Math.PI-r);t+=Math.abs(e.radii[n]-e.radii[i])}return t/128}function k(e,t,n,r,i,a,o,s){let c=n.scarWidth*(.75+i*.35),l=!1;for(let n=0;n<128;n+=1){let i=w(S(n),t.angle);if(i>c)continue;let o=Math.cos(i/c*(Math.PI/2))**2,s=b?x:T(S(n)),u=b?x:a?s*.62:Math.min(e.radii[n],s+.012),d=e.radii[n]-r*o;!b&&d<s-.01&&(l=!0),e.radii[n]=Math.max(u,d)}return e.scars.push({angle:t.angle,travel:o,depth:r,width:c,quality:i,tool:n.id,length:s===void 0?void 0:function(e){return .06+A(e,0,1)*.34}(s)}),e.scars.length>48&&e.scars.shift(),l}function cn(e,t,n){for(let r=0;r<128;r+=1){let i=w(S(r),t.angle);if(i>.12)continue;let a=1-i/.12;e.radii[r]=Math.max(.2,e.radii[r]-n*a)}}function ln(e){for(let t=0;t<128;t+=1){let n=b?x:T(S(t));if(e.radii[t]<(b?.2:n*.58))return!0}return e.thickness<.16}function A(e,t,n){return Math.min(n,Math.max(t,e))}var un=`flintknapping-tutorial-seen`,j=`flintknapping-progress`,dn=document.querySelector(`#app`);if(!dn)throw Error(`Missing #app`);var M=dn,N=128,P={screen:`stone`,stoneId:null,pointId:null,blank:`cobble`,heated:!1,toolId:null,shells:se(),sold:!1,paid:0,piece:null,startMass:1,seed:1,phase:`place`,spot:null,accuracy:0,power:0,length:.5,travel:0,result:null,grade:null,lockUntil:0,tutorial:!1,resumePlay:!1},F={arrow:0,arrowDir:1,ball:0,ballDir:1,slider:0,sliderDir:1,circleR:64,aimR:64,targetR:7,dotR:8},I=null,L=null,R=[],z=0,B=0,V={cx:0,cy:0,scale:1,width:0,height:0};function H(){if(!P.stoneId)throw Error(`No stone selected`);let e=re(P.stoneId);return P.heated?e.id===`obsidian`?e:{...e,toughness:e.toughness*.7,flakeEase:Math.min(.99,e.flakeEase*1.3),sheen:de(e.sheen)}:e}function U(){return`<p class="purse" aria-label="${P.shells} shells"><span>${P.shells}</span>${le()}</p>`}function er(){if(!P.stoneId)return 0;let e=g[P.stoneId],t=e.stone;return P.blank===`spall`&&(t+=e.spall),P.heated&&e.heat!==null&&(t+=e.heat),t}function tr(){if(!P.toolId)throw Error(`No tool selected`);return ie(P.toolId)}function W(){if(!P.piece)throw Error(`No piece`);return P.piece}function G(){return P.piece?function(e,t){let n=1-E(e)/Math.max(t,.001),r=1-e.thickness;return A(n*.78+r*.22,0,1)}(P.piece,P.startMass):0}function K(){return G()>=(P.pointId===`freestyle`?.4:.62)}function nr(){return P.toolId===`flaker`}function q(){ci(),L=I=null,M.innerHTML=P.screen===`stone`?ir():P.screen===`point`?ar():P.screen===`blank`?function(){let e=P.stoneId?g[P.stoneId]:null,t=e?.spall??0,n=e?.stone??0,r=P.shells>=n+t;return`
    <main class="shell">
      <header class="topbar">
        <button class="ghost" data-action="point" type="button">Back</button>
        ${U()}
      </header>
      <h1>Choose the blank</h1>
      <p class="lede">A cobble comes with the stone. A spall is already closer to the point, and it costs shells.</p>
      <div class="choice-grid">
        <button class="choice blank-choice" data-blank="cobble" type="button">
          <span class="choice-copy">
            <span class="choice-kicker">Included</span>
            <strong>Cobble</strong>
            <span>A round piece. You take off all of the extra stone yourself.</span>
          </span>
        </button>
        <button class="choice blank-choice" data-blank="spall" type="button" ${r?``:`disabled`}>
          <span class="choice-copy">
            <span class="choice-kicker">${_(t)}</span>
            <strong>Spall</strong>
            <span>Struck closer to the outline, and already thinner than a cobble.</span>
          </span>
        </button>
      </div>
    </main>
  `}():P.screen===`tool`?or():P.screen===`result`?sr():`
    <main class="play-shell">
      <canvas id="bench" aria-label="Knapping bench"></canvas>
      <section class="power-panel ${P.phase===`power`||P.phase===`length`?`live`:``}" id="power-panel">
        <div class="power-bar" id="power-bar">
          <i class="power-zone ${P.phase===`length`?`length-zone`:``}" id="power-zone"></i>
          <b class="power-slider" id="power-slider"></b>
        </div>
      </section>
      <div class="play-icons">
        <button class="icon-btn" data-action="leave" type="button" aria-label="Leave">↩</button>
        <button class="icon-btn" data-action="change-tool" type="button" aria-label="Change tool">⚒</button>
        <button class="icon-btn" data-action="finish" type="button" aria-label="Set the point down" ${K()?``:`disabled`}>✓</button>
      </div>
      ${P.tutorial?`
    <div class="coach tutorial">
      <p>Tap the edge to set the circle. The arrow swings in from outside the stone and sets the flake direction. Tap the circle again to start. Tap when the ball covers the center. Then tap the bar: green is clean, yellow leaves a step, and red can break the point. The antler tine adds a second bar for flake length.</p>
      <div class="tutorial-actions">
        <button class="secondary" data-action="dismiss-coach" type="button">Skip</button>
        <button class="primary" data-action="dismiss-coach" type="button">Start</button>
      </div>
    </div>
  `:``}
    </main>
  `,cr(),document.body.dataset.screen=P.screen,(P.screen===`play`||P.screen===`result`)&&(I=document.querySelector(`#bench`))&&(L=I.getContext(`2d`),ei(),I.addEventListener(`pointerdown`,ni,{passive:!1}),si(),Z()),Y()}function J(){try{localStorage.removeItem(j)}catch{}}function Y(){if(P.screen===`stone`||!P.piece&&P.screen!==`point`&&P.screen!==`blank`&&P.screen!==`tool`){P.screen===`stone`&&J();return}let e=P.screen===`play`&&P.phase!==`place`?`place`:P.phase;try{localStorage.setItem(j,JSON.stringify({screen:P.piece?.broken?`result`:P.screen,stoneId:P.stoneId,pointId:P.pointId,blank:P.blank,heated:P.heated,toolId:P.toolId,shells:P.shells,sold:P.sold,paid:P.paid,piece:P.piece,startMass:P.startMass,seed:P.seed,phase:e,grade:P.grade,tutorial:P.tutorial,resumePlay:P.resumePlay}))}catch{}}function rr(){return`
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
  `}function ir(){let e=te.map(e=>{var t;let n=g[e.id],r=P.shells>=n.stone;return`
        <button class="choice stone-choice ${P.stoneId===e.id?`selected`:``}" data-stone="${e.id}" type="button" ${r?``:`disabled`}>
        ${(t=e.id)===`obsidian`?`<svg class="rock-art" viewBox="0 0 120 120" aria-hidden="true">
      <path d="M24 82 L14 50 L36 18 L74 10 L108 34 L112 72 L88 108 L42 110 Z" fill="#0e1014"/>
      <path d="M36 18 L74 10 L66 46 L30 50 Z" fill="#4a5160"/>
      <path d="M66 46 L108 34 L100 74 L62 70 Z" fill="#242830"/>
      <path d="M30 50 L66 46 L62 70 L28 84 Z" fill="#1a1d24"/>
      <path d="M62 70 L100 74 L88 108 L54 100 Z" fill="#15181e"/>
      <path d="M44 28 L60 22" stroke="#d5dee8" stroke-width="2.4" opacity="0.7"/>
      <path d="M78 40 L94 36" stroke="#9aa6b4" stroke-width="1.6" opacity="0.45"/>
    </svg>`:t===`flint`?`<svg class="rock-art" viewBox="0 0 120 120" aria-hidden="true">
      <path d="M16 70 L22 38 L40 18 L68 12 L98 22 L112 46 L108 78 L90 104 L54 110 L26 94 Z" fill="#3e4652"/>
      <path d="M40 18 L68 12 L78 40 L48 48 L28 36 Z" fill="#5c6572"/>
      <path d="M16 70 L22 38 L40 18 L48 34 L36 58 L34 86 L26 94 Z" fill="#ead8b4"/>
      <path d="M28 42 L40 28" stroke="#fff6e4" stroke-width="3" opacity="0.75"/>
      <path d="M70 78 L96 70 L90 96" fill="none" stroke="#2a3038" stroke-width="3" opacity="0.4"/>
    </svg>`:t===`chert`?`<svg class="rock-art" viewBox="0 0 120 120" aria-hidden="true">
      <path d="M14 68 L20 36 L38 16 L66 12 L96 20 L112 42 L110 74 L92 102 L58 112 L28 98 Z" fill="#8a7456"/>
      <path d="M38 16 L66 12 L96 20 L88 46 L54 50 L26 38 Z" fill="#d2bc94"/>
      <path d="M26 38 L54 50 L48 78 L22 70 Z" fill="#c4ae86"/>
      <path d="M54 50 L88 46 L92 76 L58 86 Z" fill="#b79c74"/>
      <path d="M44 28 L70 22" stroke="#f3e6c8" stroke-width="3" opacity="0.7"/>
    </svg>`:t===`jasper`?`<svg class="rock-art" viewBox="0 0 120 120" aria-hidden="true">
      <path d="M18 74 L16 42 L34 18 L64 10 L96 16 L114 40 L110 74 L88 104 L50 110 L26 94 Z" fill="#6a241e"/>
      <path d="M34 18 L64 10 L96 16 L86 44 L52 48 L24 36 Z" fill="#b4483a"/>
      <path d="M24 36 L52 48 L46 78 L20 68 Z" fill="#8d342c"/>
      <path d="M52 48 L86 44 L92 74 L56 84 Z" fill="#93362c"/>
      <path d="M48 24 L72 18" stroke="#f0c2b4" stroke-width="2.4" opacity="0.55"/>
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
  </svg>`}
        <span class="choice-copy">
          <span class="choice-kicker">${e.origin} · ${_(n.stone)}</span>
          <strong>${e.name}</strong>
          <span>${e.blurb}</span>
        </span>
      </button>
    `}).join(``);return`
    <main class="shell quarry-shell">
      ${rr()}
      <header class="topbar">
        <p class="eyebrow">The Quarry</p>
        ${U()}
      </header>
      <div class="quarry-head">
        <h1>The Quarry</h1>
        <p class="lede">Chalk-beach rocks, laid out on a hide. Quartzite is free.</p>
      </div>
      <div class="hide">
        
    <svg class="hide-shape" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M7 8 C16 2 28 6 40 3 C54 0 66 5 78 3 C90 1 97 8 98 18 C100 34 96 50 99 66 C101 80 94 94 80 97 C64 100 46 96 30 99 C14 101 4 92 3 78 C1 60 4 44 2 28 C1 16 3 12 7 8 Z" fill="#c4a078"/>
      <path d="M9 10 C18 5 30 8 42 5 C55 2 67 7 79 5 C89 3 95 10 96 19 C98 34 94 50 97 65 C98 78 92 91 79 94 C64 97 46 93 31 96 C16 98 7 89 6 76 C4 59 7 44 5 29 C4 18 6 14 9 10 Z" fill="#8a5534"/>
      <path d="M18 16 C32 12 48 18 64 14 C78 11 88 18 90 28 C86 24 74 22 62 26 C46 30 32 24 20 28 Z" fill="#a56a42" opacity="0.45"/>
      <path d="M50 8 C49 30 52 52 48 74 C46 86 50 94 49 96" fill="none" stroke="#5c3422" stroke-width="1.4" opacity="0.35"/>
      <path d="M14 22 C22 40 16 62 22 82 M86 20 C78 42 84 64 78 84" fill="none" stroke="#6a3e28" stroke-width="0.8" opacity="0.28"/>
    </svg>
  
        <div class="choice-grid">${e}</div>
      </div>
    </main>
  `}function ar(){let e=`
      <button class="choice point-choice ${P.pointId===`freestyle`?`selected`:``}" data-point="freestyle" type="button">
        <svg class="point-preview" viewBox="-48 -52 96 104" aria-hidden="true">
          <path d="M0 -40 C18 -28 28 -8 26 14 C24 34 12 46 0 48 C-14 46 -28 30 -26 8 C-24 -16 -14 -32 0 -40 Z"></path>
        </svg>
        <span class="choice-copy">
          <span class="choice-kicker">No set outline</span>
          <strong>Freestyle</strong>
          <span>Shape the stone however you want. There is no dashed pattern to follow.</span>
        </span>
      </button>
    `,t=v.map(e=>`
      <button class="choice point-choice ${P.pointId===e.id?`selected`:``}" data-point="${e.id}" type="button">
        <svg class="point-preview" viewBox="-48 -52 96 104" aria-hidden="true">
          <path d="${function(e){return tt(e).outline.map(([e,t],n)=>`${n===0?`M`:`L`} ${(e*42).toFixed(1)} ${(t*42).toFixed(1)}`).join(` `)+` Z`}(e.id)}"></path>
        </svg>
        <span class="choice-copy">
          <span class="choice-kicker">${e.place}</span>
          <strong>${e.name}</strong>
          <span>${e.blurb}</span>
        </span>
      </button>
    `).join(``);return`
    <main class="shell point-shell">
      <header class="topbar">
        <button class="ghost" data-action="stone" type="button">Back</button>
        ${U()}
      </header>
      <h1>Choose the point</h1>
      <p class="lede">The points are laid out on a sheep skin. Pick one, or freestyle and shape the stone without a pattern.</p>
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
  
        <div class="choice-grid">${e}${t}</div>
      </div>
    </main>
  `}function or(){let e=ne.map(e=>{var t;return`
      <button class="choice tool-choice ${P.toolId===e.id?`selected`:``}" data-tool="${e.id}" type="button">
        ${(t=e.id)===`hammerstone`?`<svg class="tool-picture" viewBox="0 0 140 140" aria-hidden="true">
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
    </svg>`:t===`billet`?`<svg class="tool-picture" viewBox="0 0 140 140" aria-hidden="true">
      <ellipse cx="74" cy="120" rx="50" ry="7" fill="rgba(20,12,8,0.3)"/>
      <path d="M18 78 C16 52 34 32 62 28 C84 26 100 38 106 54 L124 46 C134 42 140 54 132 62 L112 72 C106 94 84 108 58 108 C34 108 20 96 18 78 Z" fill="#b08958"/>
      <path d="M30 70 C36 48 58 38 82 42 C96 46 104 58 102 70 C90 54 66 50 48 60 C38 66 34 78 36 88 C28 84 28 78 30 70 Z" fill="#d7b57a"/>
      <path d="M40 64 C54 52 76 52 90 62" fill="none" stroke="#8d6840" stroke-width="2.5"/>
      <path d="M42 86 C58 96 84 92 98 76" fill="none" stroke="#8a623c" stroke-width="2.5"/>
      <ellipse cx="28" cy="76" rx="14" ry="20" fill="#f0dfc0" transform="rotate(-16 28 76)"/>
      <circle cx="24" cy="70" r="1.8" fill="#c4a06a"/>
      <circle cx="31" cy="78" r="1.5" fill="#b08958"/>
      <circle cx="26" cy="84" r="1.4" fill="#c4a06a"/>
      <circle cx="34" cy="72" r="1.2" fill="#a07848"/>
      <path d="M112 48 C126 32 142 40 136 56 C126 50 118 54 112 60 Z" fill="#c4a06a"/>
      <ellipse cx="124" cy="54" rx="8" ry="10" fill="#8a6840"/>
    </svg>`:t===`bopper`?`<svg class="tool-picture" viewBox="0 0 140 140" aria-hidden="true">
      <ellipse cx="74" cy="120" rx="52" ry="7" fill="rgba(20,12,8,0.3)"/>
      <path d="M10 80 C8 64 18 54 34 54 L78 48 C90 46 96 56 92 68 L86 86 C82 98 70 102 58 98 L28 96 C14 96 10 90 10 80 Z" fill="#7a4e2c"/>
      <path d="M22 66 C38 60 60 60 80 62" fill="none" stroke="#c49262" stroke-width="4"/>
      <path d="M78 52 L90 44 L106 48 L110 68 L102 84 L86 80 Z" fill="#5c3a22"/>
      <path d="M96 44 L118 38 C130 36 136 48 134 60 L130 78 C126 90 114 96 102 90 L90 82 C84 68 86 52 96 44 Z" fill="#c46230"/>
      <path d="M106 48 L124 44 C130 48 132 58 130 66" fill="none" stroke="#f2b684" stroke-width="4"/>
      <ellipse cx="130" cy="66" rx="7" ry="14" fill="#e89258"/>
      <path d="M102 80 C112 88 124 86 130 74" fill="none" stroke="#8a3e20" stroke-width="3"/>
      <path d="M88 56 L100 52 M88 76 L100 80" stroke="#e0c09a" stroke-width="2.5"/>
    </svg>`:`<svg class="tool-picture" viewBox="0 0 140 140" aria-hidden="true">
    <ellipse cx="68" cy="122" rx="42" ry="6" fill="rgba(20,12,8,0.28)"/>
    <path d="M22 112 C32 84 46 60 68 36 C86 18 110 8 128 16 C116 26 104 38 92 56 C74 82 58 104 42 120 C32 126 20 122 22 112 Z" fill="#cbb48c"/>
    <path d="M36 100 C48 76 64 54 84 34 C98 22 114 16 124 20 C112 30 100 42 90 58 C74 80 60 100 46 114 Z" fill="#ead7b4"/>
    <path d="M92 36 C108 20 122 16 128 20" fill="none" stroke="#fff6e4" stroke-width="3.5"/>
    <path d="M48 96 C62 78 76 60 94 42" fill="none" stroke="#a88860" stroke-width="2.4"/>
    <path d="M24 104 C38 96 50 100 56 112 C42 118 28 118 24 104 Z" fill="#f4e8d0"/>
    <path d="M28 106 H54 M30 111 H52" stroke="#8a6844" stroke-width="1.8"/>
    <ellipse cx="122" cy="22" rx="6" ry="4.5" fill="#fffaf0"/>
  </svg>`}
        <span class="choice-copy">
          <span class="choice-kicker">${e.kind}</span>
          <strong>${e.name}</strong>
          <span>${e.blurb}</span>
        </span>
      </button>
    `}).join(``),t=P.resumePlay?`resume`:P.pointId===`freestyle`?`point`:`blank`,n=P.stoneId?g[P.stoneId].heat:null,r=n??0,i=(P.stoneId?g[P.stoneId].stone:0)+(P.blank===`spall`&&P.stoneId?g[P.stoneId].spall:0),a=n!==null&&(P.heated||P.shells>=i+r),o=n===null?`Obsidian is not heat treated.`:`Heat treating costs ${_(r)}. The stone works 30% more easily and takes a brighter shine.`;return`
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
        <button class="ghost" data-action="${t}" type="button">Back</button>
        ${U()}
      </header>
      <h1>Tool Pouch</h1>
      <p class="lede">A leather bag with a hammerstone, an antler bopper, a copper bopper, and an antler tine. You can change tools at the bench.</p>
      ${P.resumePlay?``:`<button class="choice heat-choice ${P.heated?`selected`:``}" data-heat="toggle" type="button" ${n===null||!P.heated&&!a?`disabled`:``}>
              <span class="choice-copy">
                <span class="choice-kicker">${n===null?`Not for this stone`:_(r)}</span>
                <strong>${P.heated?`Heat treated`:`Heat treat this stone`}</strong>
                <span>${o}</span>
              </span>
            </button>`}
      <div class="choice-grid">${e}</div>
      </div>
    </main>
  `}function sr(){let e=W().broken,t=P.grade;return`
    <main class="shell result-shell">
      <p class="eyebrow">${H().name}</p>
      <h1>${e?`Broken on the bench`:t?.title??`Set down`}</h1>
      <p class="lede">${e?`The piece split. A new stone is the only way on.`:t?.detail??``}</p>
      ${e?``:`<p class="score">${t?.score??0}<span> / 100</span></p>`}
      <div class="stage-wrap result-stage">
        <canvas id="bench" aria-label="Finished stone"></canvas>
      </div>
      <p class="hint">${W().strikes} strikes · ${W().cleanFlakes} clean flakes · ${W().flaws.length} ${W().flaws.length===1?`flaw`:`flaws`}</p>
      ${U()}
      <div class="footer-actions">
        ${e||!t?``:P.sold?`<button class="secondary" type="button" disabled>Sold</button>`:`<button class="primary" data-action="sell" type="button">Sell for ${_(ue(P.pointId??`freestyle`,t.score))}</button>`}
        <button class="${e||P.sold||!t?`primary`:`secondary`}" data-action="again" type="button">Knap another stone</button>
        <button class="secondary" data-action="stone" type="button">Back to the quarry</button>
      </div>
    </main>
  `}function cr(){M.querySelectorAll(`[data-action]`).forEach(e=>{e.addEventListener(`click`,()=>lr(e.dataset.action??``))}),M.querySelectorAll(`[data-stone]`).forEach(e=>{e.addEventListener(`click`,()=>{P.stoneId=e.dataset.stone,P.blank=`cobble`,P.heated=!1,P.pointId=null,P.toolId=null,P.screen=`point`,q()})}),M.querySelectorAll(`[data-blank]`).forEach(e=>{e.addEventListener(`click`,()=>{P.blank=e.dataset.blank,P.screen=`tool`,q()})}),M.querySelectorAll(`[data-heat]`).forEach(e=>{e.addEventListener(`click`,()=>{P.stoneId&&g[P.stoneId].heat!==null&&(P.heated=!P.heated,q())})}),M.querySelectorAll(`[data-point]`).forEach(e=>{e.addEventListener(`click`,()=>{P.pointId=e.dataset.point,P.pointId===`freestyle`?(P.blank=`cobble`,P.screen=`tool`):P.screen=`blank`,q()})}),M.querySelectorAll(`[data-tool]`).forEach(e=>{e.addEventListener(`click`,()=>{P.toolId=e.dataset.tool,P.resumePlay&&P.piece?(P.screen=`play`,P.phase=`place`,P.spot=null,P.resumePlay=!1,q()):ur()})})}function lr(e){f(),e===`start`||e===`stone`?(J(),P.resumePlay=!1,P.screen=`stone`,P.piece=null,P.pointId=null,P.toolId=null,q()):e===`point`&&P.stoneId?(P.screen=`point`,q()):e===`blank`&&P.pointId&&P.pointId!==`freestyle`?(P.screen=`blank`,q()):e===`resume`&&P.piece?(P.screen=`play`,P.phase=`place`,P.resumePlay=!1,q()):e===`sell`&&P.piece&&P.grade&&!P.piece.broken&&!P.sold&&P.pointId?(P.shells+=ue(P.pointId,P.grade.score),P.sold=!0,ce(P.shells),q()):e===`dismiss-coach`?(P.tutorial=!1,function(){try{localStorage.setItem(un,`1`)}catch{}}(),q()):e===`change-tool`?(P.resumePlay=!0,P.screen=`tool`,q()):e===`finish`?dr():e===`leave`?(J(),P.screen=`stone`,P.piece=null,P.pointId=null,P.toolId=null,P.resumePlay=!1,q()):e===`again`&&(J(),P.screen=`stone`,P.piece=null,P.grade=null,P.pointId=null,P.toolId=null,P.resumePlay=!1,q())}function ur(){if(!P.pointId)return;P.pointId===`freestyle`?ot(!0):at(P.pointId);let e=er();P.shells<e||(P.shells-=e,P.paid=e,P.sold=!1,ce(P.shells),P.seed=Math.floor(Math.random()*1e3)+1,P.piece=P.blank===`spall`&&P.pointId!==`freestyle`?ut(P.seed):lt(P.seed),P.startMass=E(P.piece),P.screen=`play`,P.phase=`place`,P.spot=null,P.result=null,P.grade=null,P.tutorial=!function(){try{return localStorage.getItem(un)===`1`}catch{return!1}}(),P.resumePlay=!1,R=[],q())}function dr(){P.piece&&K()&&(P.grade=on(P.piece,P.startMass),P.screen=`result`,q())}function ei(){if(!I)return;let e=I.getBoundingClientRect(),t=Math.min(window.devicePixelRatio||1,2);I.width=Math.max(1,Math.floor(e.width*t)),I.height=Math.max(1,Math.floor(e.height*t)),V.width=e.width,V.height=e.height,V.cx=e.width/2,V.cy=e.height*.46;let n=Math.min(e.width,e.height);F.circleR=A(n*.1,36,64);let r=F.circleR+10,i=Math.min((e.width/2-r)/1.32,(e.height/2-r)/1.32),a=n/2-8,o=Math.min(i*1.25,a/1.3),s=Math.min((e.width/2-10)/1.58,e.height*.4/1.32);V.scale=Math.max(36,Math.min(o*1.25*1.3,s)),F.aimR=F.circleR,L&&L.setTransform(t,0,0,t,0,0)}function ti(){if(!P.spot||!P.piece){F.aimR=F.circleR;return}let e=P.piece.radii[P.spot.index]??1,t=V.cx+Math.cos(P.spot.angle)*e*V.scale,n=V.cy+Math.sin(P.spot.angle)*e*V.scale,r=Math.min(t,n,V.width-t,V.height-n)-4;F.aimR=Math.max(18,Math.min(F.circleR,r))}function ni(e){if(!I||P.screen!==`play`||(e.preventDefault(),f(),P.phase!==`place`||P.tutorial)||performance.now()<P.lockUntil)return;let t=I.getBoundingClientRect();if(P.spot){let n=W().radii[P.spot.index]??1,r=t.left+V.cx+Math.cos(P.spot.angle)*n*V.scale,i=t.top+V.cy+Math.sin(P.spot.angle)*n*V.scale;if(Math.hypot(e.clientX-r,e.clientY-i)<=F.aimR+8){ri();return}}let n=(e.clientX-t.left-V.cx)/V.scale,r=(e.clientY-t.top-V.cy)/V.scale,i=function(e,t,n){let r=Math.hypot(t,n),i=ct(Math.atan2(n,t));return{index:i,distance:Math.abs(r-e.radii[i]),radius:r}}(W(),n,r);i.distance>.28&&i.radius>W().radii[i.index]+.05||i.radius<W().radii[i.index]*.42||(P.spot={index:i.index,angle:S(i.index)},P.travel=P.spot.angle+Math.PI,F.arrow=P.spot.angle,F.arrowDir=1,ti(),p(420,.06,`triangle`,.03),Q())}function ri(){P.phase===`place`&&P.spot&&!P.tutorial&&(P.phase=`accuracy`,P.lockUntil=performance.now()+280,P.travel=F.arrow+Math.PI,ti(),F.ball=-(F.aimR+10),F.ballDir=1,Q())}function ii(){if(!(performance.now()<P.lockUntil)){if(P.phase===`accuracy`){let e=Math.abs(F.ball),t=F.dotR+F.targetR+4,n=A(1-Math.max(0,e-t)/(F.aimR*.92),0,1);P.accuracy=n,n<.28&&p(140,.09,`square`,.04),P.phase=`power`,P.lockUntil=performance.now()+260,F.slider=Math.random()<.5?0:1,F.sliderDir=F.slider===0?1:-1,Q()}else if(P.phase===`power`){if(P.power=F.slider,nr()){P.phase=`length`,P.lockUntil=performance.now()+260,F.slider=Math.random()<.5?0:1,F.sliderDir=F.slider===0?1:-1,Q();return}ai()}else P.phase===`length`&&(P.length=F.slider,ai())}}function ai(){if(!P.spot)return;let e=an(W(),H(),tr(),P.spot,P.accuracy,P.power,P.travel,nr()?P.length:void 0);P.result=e,P.phase=`resolve`,P.lockUntil=performance.now()+700,oi(e),e.kind===`shatter`?(f(),h(`shatter`,1)||(m(.28,.16,200),p(90,.22,`sawtooth`,.05))):ee(tr().id,e.kind===`clean`),Q(),Y(),window.setTimeout(()=>{P.piece&&P.screen===`play`&&(W().broken?(P.screen=`result`,q()):G()>=.97&&E(W())<P.startMass*.06?dr():(P.phase=`place`,P.spot=null,Q(),Y()))},900)}function oi(e){if(!P.spot||!P.piece)return;let t=W().radii[P.spot.index]??1,n=V.cx+Math.cos(P.spot.angle)*t*V.scale,r=V.cy+Math.sin(P.spot.angle)*t*V.scale,i=e.kind===`clean`?16:8;for(let t=0;t<i;t+=1){let t=P.spot.angle+(Math.random()-.5)*.9,i=40+Math.random()*120;R.push({x:n,y:r,vx:Math.cos(t)*i,vy:Math.sin(t)*i-20,life:.45+Math.random()*.35,size:2+Math.random()*3.5,color:e.kind===`shatter`?`#d7c2a4`:H().scar})}}function si(){ci(),B=performance.now();let e=t=>{let n=Math.min(.033,(t-B)/1e3);B=t,li(n),ui(),z=requestAnimationFrame(e)};z=requestAnimationFrame(e)}function ci(){z&&cancelAnimationFrame(z),z=0}function li(e){if(P.screen===`play`&&P.phase===`place`&&P.spot){let t=1.05;if(F.arrow+=F.arrowDir*function(){let e=(1.15+G()*1.7)*.8;return P.toolId===`flaker`?e*.7:e}()*e,w(F.arrow,P.spot.angle)>t){let e=Math.sign(Math.sin(F.arrow-P.spot.angle))||1;F.arrow=P.spot.angle+e*t,F.arrowDir*=-1}}if(P.screen===`play`&&P.phase===`accuracy`){let t=F.aimR+16;F.ball+=F.ballDir*function(){let e=(150+G()*340)*.8;return P.toolId===`flaker`?e*.7:e}()*e,F.ball>=t?(F.ball=t,F.ballDir=-1):F.ball<=-t&&(F.ball=-t,F.ballDir=1)}P.screen===`play`&&(P.phase===`power`||P.phase===`length`)&&(F.slider+=F.sliderDir*(P.phase===`length`?.58:.72)*e,F.slider>=1?(F.slider=1,F.sliderDir=-1):F.slider<=0&&(F.slider=0,F.sliderDir=1),Z()),R=R.filter(t=>(t.life-=e,t.x+=t.vx*e,t.y+=t.vy*e,t.vy+=180*e,t.life>0))}function ui(){if(!L||!I||!P.piece)return;let e=V.width,t=V.height;L.clearRect(0,0,e,t),di(L,e,t),aa(L,P.piece,H(),P.screen===`result`),P.screen===`play`&&P.pointId!==`freestyle`&&ia(L),P.screen===`play`&&P.spot&&P.phase!==`resolve`&&no(L),P.screen===`play`&&P.phase===`resolve`&&P.spot&&ro(L),io(L)}function di(e,t,n){let r=e.createLinearGradient(0,0,0,n);r.addColorStop(0,`#070b14`),r.addColorStop(.38,`#152033`),r.addColorStop(.62,`#3a281c`),r.addColorStop(1,`#1a100c`),e.fillStyle=r,e.fillRect(0,0,t,n),e.fillStyle=`rgba(255, 236, 210, 0.7)`;for(let r of[[.12,.08],[.28,.14],[.46,.06],[.63,.12],[.81,.07],[.9,.16],[.2,.2]])e.beginPath(),e.arc(t*r[0],n*r[1],1.2,0,Math.PI*2),e.fill();let i=e.createRadialGradient(t*.16,n*.34,8,t*.16,n*.4,t*.42);i.addColorStop(0,`rgba(255, 168, 64, 0.55)`),i.addColorStop(.45,`rgba(196, 78, 28, 0.18)`),i.addColorStop(1,`rgba(0, 0, 0, 0)`),e.fillStyle=i,e.fillRect(0,0,t,n);let a=n>t*1.15;ea(e,t*(a?.2:.14),n*(a?.16:.34),Math.min(t,n)*(a?.13:.16)),na(e,t,n),ta(e,t*(a?.62:.8),n*(a?.8:.7),Math.min(t,n)*(a?.22:.2)),ra(e)}function ea(e,t,n,r){let i=.86+Math.sin(performance.now()/90)*.08;e.fillStyle=`#3a342c`;for(let i of[[-.7,.35],[-.25,.48],[.28,.46],[.68,.32],[.05,.55]])e.beginPath(),e.ellipse(t+i[0]*r,n+i[1]*r,r*.16,r*.1,.2,0,Math.PI*2),e.fill();e.strokeStyle=`#5a3a22`,e.lineWidth=r*.12,e.lineCap=`round`,e.beginPath(),e.moveTo(t-r*.55,n+r*.28),e.lineTo(t+r*.5,n+r*.08),e.moveTo(t-r*.42,n+r*.05),e.lineTo(t+r*.48,n+r*.32),e.stroke();let a=(i,a,o)=>{e.fillStyle=o,e.beginPath(),e.moveTo(t+i-r*.16,n+r*.12),e.quadraticCurveTo(t+i-r*.2,n-a*.35,t+i,n-a),e.quadraticCurveTo(t+i+r*.2,n-a*.3,t+i+r*.16,n+r*.12),e.closePath(),e.fill()};a(-r*.12,r*.72*i,`#d4531d`),a(r*.1,r*.9*i,`#f08a2a`),a(0,r*.55*i,`#ffd27a`)}function ta(e,t,n,r){e.save(),e.translate(t,n),e.rotate(-.55),e.globalAlpha=.92,e.fillStyle=`#5a3826`,e.beginPath(),e.moveTo(-r*.08,-r*.62),e.lineTo(r*.16,-r*.58),e.quadraticCurveTo(r*.22,-r*.18,r*.18,r*.02),e.quadraticCurveTo(r*.62,r*.02,r*.78,r*.22),e.quadraticCurveTo(r*.7,r*.46,r*.28,r*.42),e.quadraticCurveTo(-r*.16,r*.4,-r*.28,r*.12),e.quadraticCurveTo(-r*.34,-r*.22,-r*.08,-r*.62),e.closePath(),e.fill(),e.fillStyle=`#8a5636`,e.beginPath(),e.moveTo(-r*.02,-r*.5),e.lineTo(r*.1,-r*.48),e.quadraticCurveTo(r*.12,-r*.08,r*.08,r*.08),e.quadraticCurveTo(r*.42,r*.1,r*.58,r*.22),e.quadraticCurveTo(r*.4,r*.32,r*.12,r*.28),e.quadraticCurveTo(-r*.12,r*.24,-r*.16,r*.02),e.closePath(),e.fill(),e.strokeStyle=`rgba(36, 20, 12, 0.8)`,e.lineWidth=1.6,e.beginPath(),e.moveTo(r*.08,r*.02),e.quadraticCurveTo(r*.28,r*.16,r*.5,r*.18),e.stroke(),e.beginPath(),e.moveTo(-r*.12,-r*.28),e.lineTo(r*.12,-r*.24),e.stroke(),e.globalAlpha=1,e.restore()}function na(e,t,n){e.save(),e.fillStyle=`#7a4c34`,e.beginPath(),e.moveTo(-t*.05,n*.62),e.quadraticCurveTo(t*.28,n*.5,t*.7,n*.58),e.quadraticCurveTo(t*1.08,n*.66,t*1.05,n*.92),e.quadraticCurveTo(t*.7,n*1.08,t*.2,n*1.02),e.quadraticCurveTo(-t*.08,n*.92,-t*.05,n*.62),e.closePath(),e.fill(),e.fillStyle=`#9a6244`,e.beginPath(),e.ellipse(t*.42,n*.7,t*.38,n*.12,-.08,0,Math.PI*2),e.fill(),e.fillStyle=`rgba(255, 176, 96, 0.14)`,e.beginPath(),e.ellipse(t*.34,n*.64,t*.22,n*.06,-.12,0,Math.PI*2),e.fill(),e.restore()}function ra(e){e.save(),e.translate(V.cx,V.cy+V.scale*.08),e.rotate(-.04),e.fillStyle=`#c4a06a`,e.beginPath(),e.ellipse(0,0,V.scale*1.55,V.scale*1.28,0,0,Math.PI*2),e.fill(),e.fillStyle=`#b08a56`,e.beginPath(),e.ellipse(0,V.scale*.04,V.scale*1.38,V.scale*1.12,0,0,Math.PI*2),e.fill(),e.strokeStyle=`rgba(74, 46, 24, 0.45)`,e.lineWidth=1.5,e.setLineDash([4,5]),e.beginPath(),e.ellipse(0,0,V.scale*1.46,V.scale*1.2,0,0,Math.PI*2),e.stroke(),e.setLineDash([]),e.restore()}function ia(e){e.save(),e.translate(V.cx,V.cy),e.scale(V.scale,V.scale),e.beginPath();for(let t=0;t<=N;t+=1){let n=S(t%N),r=T(n),i=Math.cos(n)*r,a=Math.sin(n)*r;t===0?e.moveTo(i,a):e.lineTo(i,a)}e.closePath(),e.setLineDash([.04,.028]),e.strokeStyle=`rgba(255, 236, 204, 0.88)`,e.lineWidth=.018,e.stroke(),e.restore()}function aa(e,t,n,r){e.save(),e.translate(V.cx,V.cy),e.scale(V.scale,V.scale),e.beginPath(),X(e,t),e.closePath();let i=e.createRadialGradient(-.15,-.2,.1,0,0,1.3);if(i.addColorStop(0,n.body),i.addColorStop(1,n.bodyDark),e.fillStyle=i,e.fill(),e.save(),e.clip(),oa(e,t,n),ca(e,t,n),function(e,t){let n=e.createRadialGradient(-.28,-.34,.05,-.1,-.1,.9);n.addColorStop(0,t.sheen),n.addColorStop(1,`rgba(255,255,255,0)`),e.fillStyle=n,e.fillRect(-1.4,-1.4,2.8,2.8)}(e,n),n.id===`quartzite`&&eo(e),e.restore(),e.lineWidth=.018,e.strokeStyle=`rgba(20, 14, 10, 0.55)`,e.stroke(),t.broken&&(e.strokeStyle=`#f0d7b0`,e.lineWidth=.02,e.beginPath(),e.moveTo(Math.cos(t.breakAngle)*.1,Math.sin(t.breakAngle)*.1),e.lineTo(Math.cos(t.breakAngle)*1.3,Math.sin(t.breakAngle)*1.3),e.stroke()),!r)for(let n of t.flaws.slice(-8)){let r=to(t,n.angle);e.fillStyle=n.kind===`nick`?`rgba(40, 24, 16, 0.55)`:`rgba(90, 40, 24, 0.45)`,e.beginPath(),e.arc(Math.cos(n.angle)*r*.92,Math.sin(n.angle)*r*.92,.035,0,Math.PI*2),e.fill()}e.restore()}function X(e,t){for(let n=0;n<N;n+=1){let r=S(n),i=t.radii[n],a=Math.cos(r)*i,o=Math.sin(r)*i;n===0?e.moveTo(a,o):e.lineTo(a,o)}}function oa(e,t,n){e.beginPath(),X(e,t),e.closePath(),e.lineWidth=.08,e.strokeStyle=n.cortex;let r=0;for(let e=0;e<N;e+=1){let n=st()?t.original[e]*.62:T(S(e));r+=Math.max(0,t.radii[e]-n)}e.globalAlpha=A(r/18,.08,.85),e.stroke(),e.globalAlpha=1}function sa(e){return e.length===void 0?e.tool===`hammerstone`?Math.max(.14,e.depth*1.7+.1):e.tool===`billet`?Math.max(.22,e.depth*3.5+.16):e.tool===`bopper`?Math.max(.18,e.depth*2.7+.13):Math.max(.16,e.depth*2.4+.12):e.length}function ca(e,t,n){e.save(),e.beginPath(),X(e,t),e.closePath(),e.clip();for(let r of t.scars){let i=to(t,r.angle),a=sa(r),o=r.tool===`flaker`||r.length!==void 0,s=r.tool===`hammerstone`?1.22:1.34,c=o?.42:s-.18,l=r.travel??r.angle+Math.PI,u=Math.cos(r.angle)*i+Math.cos(l)*a*c,d=Math.sin(r.angle)*i+Math.sin(l)*a*c;e.save(),e.translate(u,d),e.rotate(o?l-Math.PI:l),r.tool===`hammerstone`?ua(e,r,n,a):r.tool===`billet`||r.tool===`bopper`?da(e,r,n,a):la(e,r,n,a),e.restore()}e.restore(),e.globalAlpha=1}function la(e,t,n,r){let i=t.width*.72,a=r;e.fillStyle=n.scar,e.globalAlpha=.72+t.quality*.22,e.beginPath(),e.ellipse(0,0,a,i,0,0,Math.PI*2),e.fill(),e.strokeStyle=`rgba(255, 244, 220, 0.55)`,e.lineWidth=Math.min(.012,Math.max(.004,i*.45)),e.globalAlpha=.9,e.beginPath(),e.ellipse(0,0,a,i,0,0,Math.PI*2),e.stroke(),e.strokeStyle=`rgba(30, 20, 14, 0.45)`,e.lineWidth=.008;for(let t of[.38,.62,.84])e.beginPath(),e.ellipse(a*.08,0,a*t,i*t,0,Math.PI*.15,Math.PI*1.15),e.stroke()}function ua(e,t,n,r){let i=t.width*.95,a=r;e.fillStyle=n.scar,e.globalAlpha=.78+t.quality*.18,e.beginPath(),e.moveTo(-a*1.08,i*.78),e.bezierCurveTo(-a*.4,i*1.02,a*.22,i*.92,a*.52,i*.62),e.quadraticCurveTo(a*1.02,0,a*.52,-i*.62),e.bezierCurveTo(a*.22,-i*.92,-a*.4,-i*1.02,-a*1.08,-i*.78),e.quadraticCurveTo(-a*1.22,0,-a*1.08,i*.78),e.closePath(),e.fill(),e.strokeStyle=`rgba(255, 236, 210, 0.7)`,e.lineWidth=.012,e.globalAlpha=.95,e.stroke(),e.fillStyle=`rgba(20, 12, 8, 0.28)`,e.globalAlpha=.85,e.beginPath(),e.ellipse(-a*.42,0,a*.26,i*.4,0,0,Math.PI*2),e.fill(),e.strokeStyle=`rgba(40, 24, 16, 0.55)`,e.lineWidth=.01;for(let t of[.34,.58])e.beginPath(),e.ellipse(-a*.08,0,a*t,i*t*.78,0,Math.PI*.2,Math.PI*1.8),e.stroke()}function da(e,t,n,r){let i=t.tool===`bopper`,a=t.width*(i?.62:.78),o=r;e.fillStyle=n.scar,e.globalAlpha=.64+t.quality*.24,e.beginPath(),e.moveTo(-o*1.2,a*.68),e.bezierCurveTo(-o*.35,a*.98,o*.28,a*.82,o*.58,a*.52),e.quadraticCurveTo(o*1.05,0,o*.58,-a*.52),e.bezierCurveTo(o*.28,-a*.82,-o*.35,-a*.98,-o*1.2,-a*.68),e.quadraticCurveTo(-o*1.34,0,-o*1.2,a*.68),e.closePath(),e.fill(),e.strokeStyle=i?`rgba(255, 244, 220, 0.42)`:`rgba(255, 244, 220, 0.5)`,e.lineWidth=i?.007:.009,e.globalAlpha=.85,e.stroke(),e.strokeStyle=i?`rgba(30, 20, 14, 0.32)`:`rgba(30, 20, 14, 0.4)`,e.lineWidth=i?.005:.006;let s=i?[.22,.4,.58,.74]:[.18,.32,.46,.6,.74,.88];for(let t of s){let n=o*.62-o*1.45*t,r=a*(.42+Math.sin(t*Math.PI)*.42);e.beginPath(),e.moveTo(n,-r),e.quadraticCurveTo(n+o*.05,0,n,r),e.stroke()}}function eo(e){e.fillStyle=`rgba(255,255,255,0.08)`;for(let t=0;t<40;t+=1){let n=Math.sin(t*12.2)*.7,r=Math.cos(t*7.7)*.8;e.fillRect(n,r,.02,.015)}}function to(e,t){let n=(t+Math.PI)/(Math.PI*2)*N,r=Math.round(n)%N;return e.radii[(r+N)%N]}function no(e){if(!P.spot||!P.piece)return;let t=P.piece.radii[P.spot.index],n=V.cx+Math.cos(P.spot.angle)*t*V.scale,r=V.cy+Math.sin(P.spot.angle)*t*V.scale;e.save(),e.strokeStyle=`rgba(244, 232, 210, 0.9)`,e.lineWidth=2,e.beginPath(),e.arc(n,r,F.aimR,0,Math.PI*2),e.stroke(),e.fillStyle=`#f4e8d2`,e.beginPath(),e.arc(n,r,F.targetR,0,Math.PI*2),e.fill(),e.strokeStyle=`#2a2118`,e.lineWidth=1.5,e.stroke();let i=P.phase===`accuracy`?P.travel-Math.PI:F.arrow,a=n+Math.cos(i)*(F.aimR+16),o=r+Math.sin(i)*(F.aimR+16),s=n-Math.cos(i)*(F.aimR*.72),c=r-Math.sin(i)*(F.aimR*.72);e.strokeStyle=`rgba(244, 214, 150, 0.95)`,e.fillStyle=`rgba(244, 214, 150, 0.95)`,e.lineWidth=3,e.beginPath(),e.moveTo(a,o),e.lineTo(s,c),e.stroke();let l=Math.atan2(c-o,s-a);if(e.beginPath(),e.moveTo(s,c),e.lineTo(s-Math.cos(l-.45)*12,c-Math.sin(l-.45)*12),e.lineTo(s-Math.cos(l+.45)*12,c-Math.sin(l+.45)*12),e.closePath(),e.fill(),P.phase===`accuracy`){let t=n+Math.cos(i)*F.ball,a=r+Math.sin(i)*F.ball;e.fillStyle=Math.abs(F.ball)<=F.dotR+F.targetR?`#ffd0c8`:`#e23b32`,e.beginPath(),e.arc(t,a,F.dotR,0,Math.PI*2),e.fill()}e.restore()}function ro(e){if(!P.spot||!P.piece)return;let t=P.piece.radii[P.spot.index],n=V.cx+Math.cos(P.spot.angle)*t*V.scale,r=V.cy+Math.sin(P.spot.angle)*t*V.scale;e.strokeStyle=P.result?.kind===`clean`?`rgba(244, 228, 196, 0.9)`:`rgba(226, 59, 50, 0.8)`,e.lineWidth=2,e.beginPath(),e.arc(n,r,16,0,Math.PI*2),e.stroke()}function io(e){for(let t of R)e.globalAlpha=A(t.life*2,0,1),e.fillStyle=t.color,e.beginPath(),e.arc(t.x,t.y,t.size,0,Math.PI*2),e.fill();e.globalAlpha=1}function Z(){let e=document.querySelector(`#power-bar`),t=document.querySelector(`#power-zone`),n=document.querySelector(`#power-slider`);if(!e||!t||!n)return;let r=nn(P.spot?D(W(),P.spot.angle):!1),i=e=>`${(e*100).toFixed(2)}%`;e.style.background=`linear-gradient(90deg,
    #c4332a 0%,
    #c4332a ${i(Math.max(0,r.yellow0-.04))},
    #e0b03a ${i(r.yellow0)},
    #e0b03a ${i(r.green0)},
    #3faf62 ${i(r.green0)},
    #3faf62 ${i(r.green1)},
    #e0b03a ${i(r.green1)},
    #e0b03a ${i(r.yellow1)},
    #c4332a ${i(Math.min(1,r.yellow1+.04))},
    #c4332a 100%)`,t.style.opacity=`0`,n.style.left=`${F.slider*100}%`}function Q(){if(P.screen!==`play`)return;let e=document.querySelector(`#power-panel`),t=document.querySelector(`#power-zone`);e?.classList.toggle(`live`,P.phase===`power`||P.phase===`length`),t?.classList.toggle(`length-zone`,P.phase===`length`);let n=M.querySelector(`[data-action="finish"]`);n&&(n.disabled=!K()),Z()}function $(){let e=window.visualViewport?.height??window.innerHeight;document.documentElement.style.setProperty(`--app-height`,`${Math.round(e)}px`),I&&ei()}$(),window.addEventListener(`resize`,$),window.visualViewport?.addEventListener(`resize`,$),window.visualViewport?.addEventListener(`scroll`,$),window.addEventListener(`pointerdown`,()=>f(),{passive:!0}),document.addEventListener(`gesturestart`,e=>{e.preventDefault()}),window.addEventListener(`keydown`,e=>{(e.code===`Space`||e.code===`Enter`)&&P.screen===`play`&&(e.preventDefault(),P.phase===`place`&&P.spot&&!P.tutorial?ri():(P.phase===`accuracy`||P.phase===`power`||P.phase===`length`)&&ii())}),window.addEventListener(`pointerdown`,e=>{if(P.screen!==`play`||P.phase!==`accuracy`&&P.phase!==`power`&&P.phase!==`length`)return;let t=e.target;t instanceof Element&&t.closest(`button`)||(e.preventDefault(),f(),ii())},{passive:!1}),location.protocol.startsWith(`http`)&&`serviceWorker`in navigator&&window.addEventListener(`load`,()=>{navigator.serviceWorker.register(`./sw.js`)}),window.addEventListener(`pagehide`,()=>Y()),document.addEventListener(`visibilitychange`,()=>{document.visibilityState===`hidden`&&Y()}),function(){try{let e=localStorage.getItem(j);if(!e)return;let t=JSON.parse(e),n=t.screen;if(n!==`point`&&n!==`blank`&&n!==`tool`&&n!==`play`&&n!==`result`)return;let r=t.stoneId;if(r!==`obsidian`&&r!==`flint`&&r!==`chert`&&r!==`jasper`&&r!==`quartzite`)return;let i=t.pointId,a=i===`freestyle`||v.some(e=>e.id===i);if(n!==`point`&&!a)return;let o=t.toolId,s=o===`hammerstone`||o===`billet`||o===`bopper`||o===`flaker`,c=t.piece;if((n===`play`||n===`result`)&&(!c||!s||c.radii?.length!==128))return;P.screen=n,P.stoneId=r,P.pointId=a?i:null,P.blank=t.blank===`spall`?`spall`:`cobble`,P.heated=t.heated===!0,P.toolId=s?o:null,P.shells=typeof t.shells==`number`?Math.max(0,Math.floor(t.shells)):se(),P.sold=t.sold===!0,P.paid=typeof t.paid==`number`?t.paid:0,P.piece=c&&c.radii?.length===128?c:null,P.startMass=typeof t.startMass==`number`?t.startMass:1,P.seed=typeof t.seed==`number`?t.seed:1,P.phase=`place`,P.spot=null,P.grade=t.grade??null,P.tutorial=t.tutorial===!0&&n===`play`,P.resumePlay=t.resumePlay===!0&&n===`tool`,P.pointId===`freestyle`?ot(!0):P.pointId&&at(P.pointId),P.piece?.broken&&(P.screen=`result`)}catch{J()}}(),q();