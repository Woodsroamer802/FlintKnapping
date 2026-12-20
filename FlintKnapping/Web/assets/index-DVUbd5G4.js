(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var e=null,t=null,n=null,r=`flintknapping-volume`,i=`flintknapping-muted`,a=function(){try{let e=localStorage.getItem(r),t=e===null?1:Number(e);return Number.isFinite(t)?Math.max(0,Math.min(1,t)):1}catch{return 1}}(),o=function(){try{return localStorage.getItem(i)===`1`}catch{return!1}}();function s(){return o?0:a}function c(){return o}function l(e){o=e;try{localStorage.setItem(i,o?`1`:`0`)}catch{}}var u={},d={},f={hammerstone:[`sounds/hammer-1.wav`,`sounds/hammer-2.wav`,`sounds/hammer-3.wav`],billet:[`sounds/billet-1.wav`,`sounds/billet-2.wav`,`sounds/billet-3.wav`],bopper:[`sounds/bopper-1.wav`,`sounds/bopper-2.wav`,`sounds/bopper-3.wav`],flaker:[`sounds/flaker-1.wav`,`sounds/flaker-2.wav`,`sounds/flaker-3.wav`]};function p(e){return new URL(e,document.baseURI).href}function m(){let e=navigator.audioSession;e&&(e.type=`playback`)}function h(){return typeof AudioContext>`u`?null:(m(),(e||=new AudioContext).state===`suspended`&&e.resume(),e)}function g(){if(m(),n){n.paused&&n.play().catch(()=>{});return}let e=new Audio(p(`sounds/silence.wav`));e.loop=!0,e.volume=.01,n=e,e.play().catch(()=>{})}async function _(e,t){try{let n=await(await fetch(p(t))).arrayBuffer();return n.byteLength===0?null:await e.decodeAudioData(n.slice(0))}catch{return null}}async function v(){let e=h();if(!e)return;let n=[];for(let[t,r]of Object.entries(f))n.push(Promise.all(r.map(t=>_(e,t))).then(e=>{let n=e.filter(e=>e!==null);u[t]=n,d[t]=r.map(p)}));n.push(_(e,`sounds/shatter.wav`).then(e=>{u.shatter=e?[e]:[],d.shatter=[p(`sounds/shatter.wav`)]})),await Promise.all(n),Object.values(u).some(e=>e.length>0)||(t=null)}function y(){g();for(let[e,t]of Object.entries(f))d[e]=t.map(p);d.shatter=[p(`sounds/shatter.wav`)],h()&&!t&&(t=v())}function b(e,t,n,r){let i=h();if(!i||s()<=0)return;let a=i.createOscillator(),o=i.createGain();a.type=n,a.frequency.value=e,o.gain.value=r*s(),o.gain.exponentialRampToValueAtTime(1e-4,i.currentTime+t),a.connect(o),o.connect(i.destination),a.start(),a.stop(i.currentTime+t)}function ee(e,t,n){let r=h();if(!r||s()<=0)return;let i=Math.floor(r.sampleRate*e),a=r.createBuffer(1,i,r.sampleRate),o=a.getChannelData(0);for(let e=0;e<i;e+=1)o[e]=Math.random()*2-1;let c=r.createBufferSource();c.buffer=a;let l=r.createBiquadFilter();l.type=`highpass`,l.frequency.value=n;let u=r.createGain();u.gain.value=t*s(),u.gain.exponentialRampToValueAtTime(1e-4,r.currentTime+e),c.connect(l),l.connect(u),u.connect(r.destination),c.start()}function te(e,t){if(s()<=0)return!0;let n=h(),r=u[e];if(n&&r&&r.length>0&&n.state===`running`){let e=n.createBufferSource();e.buffer=r[Math.floor(Math.random()*r.length)],e.playbackRate.value=.96+Math.random()*.08;let i=n.createGain();return i.gain.value=t*s(),e.connect(i),i.connect(n.destination),e.start(),!0}let i=d[e];return i&&i.length>0&&s()>0?(function(e,t){let n=new Audio(e);n.volume=Math.max(0,Math.min(1,t*s())),n.play().catch(()=>{})}(i[Math.floor(Math.random()*i.length)],t),!0):!1}function ne(e,t){y(),te(e,t?1:.7)||(e===`flaker`?(ee(.05,t?.08:.05,1400),b(640,.05,`triangle`,.05)):e===`billet`||e===`bopper`?(ee(t?.1:.07,t?.1:.06,280),b(e===`billet`?110:140,.12,`sine`,.08)):(ee(t?.12:.08,t?.12:.08,900),b(t?180:120,.1,`sine`,.06)))}var re=[{id:`obsidian`,name:`Obsidian`,origin:`Volcanic glass`,blurb:`Flakes cleanly and takes a razor edge. A heavy blow can split the whole piece.`,toughness:.28,brittleness:.92,flakeEase:.95,body:`#2a2c31`,bodyDark:`#121316`,cortex:`#3d3a36`,scar:`#4a4e58`,sheen:`rgba(210, 220, 235, 0.28)`},{id:`flint`,name:`Flint`,origin:`Chalk country nodule`,blurb:`The classic knapping stone. Predictable, with a thin chalky rind still on the back.`,toughness:.52,brittleness:.55,flakeEase:.78,body:`#6d7380`,bodyDark:`#3c414c`,cortex:`#cbb892`,scar:`#8b919c`,sheen:`rgba(230, 226, 214, 0.18)`},{id:`chert`,name:`Edwards chert`,origin:`River cobble`,blurb:`Tough and a little stubborn. It wants a firmer strike before a flake lets go.`,toughness:.7,brittleness:.4,flakeEase:.62,body:`#c2b194`,bodyDark:`#8a7658`,cortex:`#e4d3b0`,scar:`#d7c7a8`,sheen:`rgba(255, 248, 230, 0.2)`},{id:`jasper`,name:`Jasper`,origin:`Iron-rich seam`,blurb:`Dense red stone. It holds an edge, but a glancing blow leaves a stubborn step.`,toughness:.64,brittleness:.48,flakeEase:.66,body:`#8d3d34`,bodyDark:`#5a241f`,cortex:`#b56a4a`,scar:`#a85a4c`,sheen:`rgba(255, 210, 180, 0.16)`},{id:`quartzite`,name:`Quartzite`,origin:`Grainy river stone`,blurb:`Hard and granular. Flakes tear rather than run, so the timing has to be honest.`,toughness:.86,brittleness:.34,flakeEase:.45,body:`#b7a48c`,bodyDark:`#7d6c58`,cortex:`#d9cbb6`,scar:`#cbbba6`,sheen:`rgba(255, 255, 255, 0.22)`}],ie=[{id:`hammerstone`,name:`Hammerstone`,kind:`Hard hammer`,blurb:`A dense cobble for opening the stone and driving off thick flakes.`,minBite:.09,maxBite:.3,scarWidth:.5,thinning:.12,windowScale:1.05},{id:`billet`,name:`Antler bopper`,kind:`Soft hammer`,blurb:`A cut moose-antler bopper. It spreads the blow and pulls long thinning flakes across the face.`,minBite:.05,maxBite:.18,scarWidth:.58,thinning:.16,windowScale:1},{id:`bopper`,name:`Copper bopper`,kind:`Middle hammer`,blurb:`A copper billet for shaping. Controlled, with less shock than stone on stone.`,minBite:.032,maxBite:.12,scarWidth:.4,thinning:.1,windowScale:.92},{id:`flaker`,name:`Antler tine`,kind:`Pressure flaker`,blurb:`Pressed, not struck. A worn antler tine takes small flakes from the edge, the tip, and the last corrections.`,minBite:.014,maxBite:.06,scarWidth:.0325,thinning:.05,windowScale:.84}];function x(e){let t=re.find(t=>t.id===e);if(!t)throw Error(`Unknown stone ${e}`);return t}function ae(e){let t=ie.find(t=>t.id===e);if(!t)throw Error(`Unknown tool ${e}`);return t}var oe=`flintknapping-shells`,S={quartzite:{stone:0,heat:8,spall:10},flint:{stone:5,heat:8,spall:12},chert:{stone:12,heat:10,spall:15},jasper:{stone:20,heat:12,spall:18},obsidian:{stone:35,heat:null,spall:25}},se={freestyle:12,mousterian:18,levallois:22,stillbay:30,aterian:36,clovis:42,dalton:50,folsom:58,fishtail:68,cahokia:75,solutrean:85};function ce(){try{let e=localStorage.getItem(oe),t=e===null?0:Number(e);return Number.isFinite(t)?Math.max(0,Math.floor(t)):0}catch{return 0}}function le(e){try{localStorage.setItem(oe,String(Math.max(0,Math.floor(e))))}catch{}}function ue(){return`<svg class="clamshell" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 21C5.4 21 2.2 15.6 2.8 9.8 3.4 5.2 7.4 2.2 12 1.8c4.6.4 8.6 3.4 9.2 8 .6 5.8-2.6 11.2-9.2 11.2Z" fill="#f6ead6" stroke="#b08958" stroke-width="1.3"/>
    <path d="M12 19.4V4.6M12 19.4 5.6 7.2M12 19.4l6.4-12.2M12 19.4 3.6 12.4M12 19.4l8.4-7" fill="none" stroke="#d2b48a" stroke-width="0.9"/>
    <circle cx="12" cy="16.4" r="2.05" fill="#2c1c12"/>
    <circle cx="12" cy="16.4" r="0.7" fill="#f8f1e4"/>
  </svg>`}function de(e){return e===0?`Free`:`<span class="price"><span>${e}</span>${ue()}</span>`}function et(e,t,n=`easy`){let r=se[e],i=n===`expert`?.2:n===`moderate`?.1:.07,a=Math.max(-1,Math.min(1,(t-90)/10))*i;return Math.max(1,Math.round(r*(1+a)))}function tt(e){let t=e.match(/rgba?\(([^)]+)\)/);if(!t)return`rgba(255, 255, 255, 0.55)`;let n=t[1].split(`,`).map(e=>e.trim()),r=Math.min(.72,(Number(n[3]??.2)||.2)+.34);return`rgba(${n[0]}, ${n[1]}, ${n[2]}, ${r})`}var nt=[{id:`stillbay`,name:`Stillbay Point`,place:`Southern Africa`,blurb:`A leaf-shaped biface with a rounded base and a careful, even edge.`,outline:[[0,-1],[.16,-.74],[.3,-.34],[.34,.08],[.26,.4],[.12,.56],[0,.62],[-.12,.56],[-.26,.4],[-.34,.08],[-.3,-.34],[-.16,-.74]]},{id:`aterian`,name:`Aterian Tanged Point`,place:`North Africa`,blurb:`A leaf blade that narrows into a stem, made to be hafted.`,outline:[[0,-1],[.2,-.7],[.34,-.28],[.32,.12],[.16,.32],[.1,.4],[.1,.62],[.06,.7],[-.06,.7],[-.1,.62],[-.1,.4],[-.16,.32],[-.32,.12],[-.34,-.28],[-.2,-.7]]},{id:`levallois`,name:`Levallois Point`,place:`Prepared core`,blurb:`A triangular point with straight sides and a broad, level base.`,outline:[[0,-.98],[.16,-.62],[.32,-.12],[.44,.42],[.4,.56],[0,.58],[-.4,.56],[-.44,.42],[-.32,-.12],[-.16,-.62]]},{id:`mousterian`,name:`Mousterian Point`,place:`Middle Paleolithic`,blurb:`A broader triangular point, thick through the middle, with a sturdy base.`,outline:[[0,-.86],[.2,-.52],[.38,-.08],[.48,.34],[.4,.56],[.16,.64],[0,.66],[-.16,.64],[-.4,.56],[-.48,.34],[-.38,-.08],[-.2,-.52]]},{id:`solutrean`,name:`Solutrean Laurel-Leaf Point`,place:`Ice Age Europe`,blurb:`A long, thin laurel leaf, widest through the middle and pointed at both ends.`,outline:[[0,-1.04],[.14,-.62],[.24,-.16],[.26,.16],[.16,.58],[0,.96],[-.16,.58],[-.26,.16],[-.24,-.16],[-.14,-.62]]},{id:`clovis`,name:`Clovis Point`,place:`North America`,blurb:`A lance-shaped point, widest near the base, with a concave hafting end.`,outline:[[0,-1.02],[.18,-.66],[.32,-.18],[.4,.28],[.36,.54],[.2,.46],[0,.36],[-.2,.46],[-.36,.54],[-.4,.28],[-.32,-.18],[-.18,-.66]]},{id:`folsom`,name:`Folsom Point`,place:`North America`,blurb:`A smaller lance point with a deep concave base and a slight waist.`,outline:[[0,-.92],[.14,-.58],[.24,-.12],[.26,.22],[.22,.4],[.28,.54],[.16,.46],[0,.34],[-.16,.46],[-.28,.54],[-.22,.4],[-.26,.22],[-.24,-.12],[-.14,-.58]]},{id:`dalton`,name:`Dalton Point`,place:`North America`,blurb:`A lance point with a concave base, a lightly flared haft, and a serrated edge.`,serrated:!0,outline:[[0,-.98],[.16,-.62],[.28,-.16],[.32,.22],[.28,.42],[.34,.56],[.18,.48],[0,.4],[-.18,.48],[-.34,.56],[-.28,.42],[-.32,.22],[-.28,-.16],[-.16,-.62]]},{id:`cahokia`,name:`Cahokia Tri-Notched Arrowhead`,place:`Mississippi valley`,blurb:`A triangular arrowhead with a notch on each side and one in the base.`,outline:[[0,-.94],[.22,-.5],[.4,.02],[.46,.34],[.34,.3],[.4,.5],[.36,.64],[.18,.52],[0,.42],[-.18,.52],[-.36,.64],[-.4,.5],[-.34,.3],[-.46,.34],[-.4,.02],[-.22,-.5]]},{id:`fishtail`,name:`Fishtail Point (Fell's Cave)`,place:`South America`,blurb:`A pointed blade on a narrow stem that flares into a fishtail base.`,outline:[[0,-1],[.18,-.64],[.32,-.18],[.3,.16],[.14,.32],[.12,.48],[.28,.6],[.22,.72],[0,.64],[-.22,.72],[-.28,.6],[-.12,.48],[-.14,.32],[-.3,.16],[-.32,-.18],[-.18,-.64]]}],rt=new Map;function it(e){let t=nt.find(t=>t.id===e);if(!t)throw Error(`Unknown point ${e}`);return t}function at(e,t,n){let r=rt.get(e);if(r&&r.length===t)return r;let i=it(e),a=[];for(let e=0;e<t;e+=1){let t=n(e),r=st(i.outline,Math.cos(t),Math.sin(t));if(i.serrated){let n=Math.abs(Math.atan2(Math.sin(t+Math.PI/2),Math.cos(t+Math.PI/2)));n>.4&&n<2.35&&(r+=Math.sin(e*1.85)*.012)}a.push(r)}return rt.set(e,a),a}function ot(e){return it(e).outline.map(([e,t],n)=>`${n===0?`M`:`L`} ${(e*42).toFixed(1)} ${(t*42).toFixed(1)}`).join(` `)+` Z`}function st(e,t,n){let r=1/0;for(let i=0;i<e.length;i+=1){let[a,o]=e[i],[s,c]=e[(i+1)%e.length],l=ct(t,n,a,o,s,c);l!==null&&l<r&&(r=l)}return Number.isFinite(r)?r:.4}function ct(e,t,n,r,i,a){let o=i-n,s=a-r,c=e*s-t*o;if(Math.abs(c)<1e-8)return null;let l=(n*s-r*o)/c,u=(n*t-r*e)/c;return l>.001&&u>=0&&u<=1?l:null}var lt=`clovis`,C=!1,w=.24;function ut(e){lt=e,C=!1}function dt(e){C=e}function en(){return C}function T(e){return e/128*Math.PI*2-Math.PI}function tn(e){let t=(nn(e)+Math.PI)/(Math.PI*2);return Math.round(t*128)%128}function nn(e){let t=e;for(;t<=-Math.PI;)t+=Math.PI*2;for(;t>Math.PI;)t-=Math.PI*2;return t}function E(e,t){return Math.abs(nn(e-t))}function D(e){let t=at(lt,128,T),n=(nn(e)+Math.PI)/(Math.PI*2)*128,r=Math.floor(n)%128,i=(r+1)%128,a=n-Math.floor(n);return t[r]*(1-a)+t[i]*a}function rn(e){let t=[],n=[];for(let r=0;r<128;r+=1){let i=T(r),a=1.2+(.035*Math.sin(i*3+e)+.022*Math.sin(i*5-e*1.7)+.012*Math.cos(i*8+e*.4));t.push(a),n.push(a)}return on(t,n,1)}function an(e){let t=[],n=[];for(let r=0;r<128;r+=1){let i=T(r),a=.018*Math.sin(i*4+e)+.01*Math.cos(i*7-e*.6),o=D(i)+.15+a;t.push(o),n.push(o)}return on(t,n,.72)}function on(e,t,n){return{radii:e,original:t,thickness:n,scars:[],flaws:[],strikes:0,cleanFlakes:0,broken:!1,breakAngle:0}}function O(e){let t=0;for(let n=0;n<128;n+=1){let r=C?w:D(T(n));t+=Math.max(0,e.radii[n]-r)}return t}function sn(e){if(C)return 0;let t=0;for(let n=0;n<128;n+=1)t+=Math.max(0,D(T(n))-e.radii[n]);return t}function cn(e,t){let n=0,r=0;for(let i=-4;i<=4;i+=1){let a=(t+i+128)%128,o=1-Math.abs(i)/5,s=C?w:D(T(a));n+=Math.max(0,e.radii[a]-s)*o,r+=o}return n/r}function k(e,t){return e.flaws.some(e=>e.kind===`step`&&E(e.angle,t)<.38)}function ln(e,t){e.flaws=e.flaws.filter(e=>!(e.kind===`step`&&E(e.angle,t)<.38))}function un(e,t){return .95**function(e,t){return e.flaws.filter(e=>e.kind===`zone`&&E(e.angle,t)<.38).length}(e,t)}function dn(e,t=`easy`,n=1){let r=e?.15:.25,i=.1;t===`moderate`&&(r*=.7,i*=2),r*=n;let a=Math.max(0,1-r-i),o=(r+a)/2,s=.5;return{green0:s-r/2,green1:s+r/2,yellow0:s-o,yellow1:s+o}}function er(e,t,n=`easy`,r=1){let i=dn(t,n,r);return e>=i.green0&&e<=i.green1?`green`:e>=i.yellow0&&e<=i.yellow1?`yellow`:`red`}function A(e,t){return e.minBite+t*(e.maxBite-e.minBite)}function tr(e,t,n,r,i,a,o,s,c=`easy`,l=0){e.strikes+=1;let u=cn(e,r.index),d=n.id===`flaker`&&s!==void 0,f=d?M(s??.5,0,1):void 0,p=d?.42+f*.7:1,m=k(e,r.angle),h=un(e,r.angle);if(c===`expert`)return rr(e,t,n,r,i,a,o,f,p,u,l,h);let g=er(a,m,c,h),_=d?er(f,m,c,h):`green`;if(i<.28)return or(e,r,.012),e.flaws.push({angle:r.angle,kind:`nick`}),{kind:`glance`,title:`Glancing blow`,detail:`The strike landed off the platform. Only a chip came away.`,quality:i};if(g===`red`||_===`red`){let s=M(.32+t.brittleness*.4+(1-e.thickness)*.2,.28,.82);if(Math.random()<s)return e.broken=!0,e.breakAngle=r.angle,{kind:`shatter`,title:`The stone broke`,detail:`The blow landed in the red and the point split.`,quality:0};let c=j(e,r,n,A(n,a)*(.7+t.flakeEase*.2)*p,i*.55,!0,o,f);return e.flaws.push({angle:r.angle,kind:`hinge`}),c&&sr(e)?(e.broken=!0,e.breakAngle=r.angle,{kind:`shatter`,title:`The edge gave way`,detail:`The flake drove past the line and the point snapped.`,quality:0}):{kind:`overshot`,title:`Heavy blow`,detail:`The strike landed in the red. The flake ran hard, and the point held.`,quality:i*.45}}if(g===`yellow`||_===`yellow`)return j(e,r,n,A(n,a)*.34*i*p,i*.45,!1,o,f),k(e,r.angle)||e.flaws.push({angle:r.angle,kind:`step`}),{kind:`short`,title:`Step fracture`,detail:`The blow landed in the yellow and left a step. The green band stays narrow here until that step is struck off.`,quality:i*.4};let v=M(i*.62+.3,0,1),y=Math.min(u*(.55+v*.4),A(n,a));return j(e,r,n,Math.max(.008,y*(.75+t.flakeEase*.25)*p),v,!1,o,f),e.thickness=M(e.thickness-n.thinning*(.35+v*.65)*.28,.18,1),v>.72&&(e.cleanFlakes+=1),ln(e,r.angle),sr(e)?(e.broken=!0,e.breakAngle=r.angle,{kind:`shatter`,title:`The point snapped`,detail:`Too much stone came off a narrow section.`,quality:0}):{kind:`clean`,title:v>.86?`Clean flake`:`Flake ran`,detail:v>.86?`The flake followed the face and left a smooth scar.`:`Stone came away, with a slightly uneven scar.`,quality:v}}function nr(e,t,n){let r=dn(t,`easy`,n);if(e>=r.green0&&e<=r.green1)return 0;let i=e<r.green0?r.green0:r.green1;return M(Math.abs(e-i)/.5,0,1)}function rr(e,t,n,r,i,a,o,s,c,l,u,d){let f=k(e,r.angle),p=M(1-i,0,1),m=nr(a,f,d),h=s===void 0?0:nr(s,f,d),g=Math.max(p,m,h),_=s!==void 0;if(g>.35&&u>=.85)return e.broken=!0,e.breakAngle=r.angle,{kind:`shatter`,title:`The stone broke`,detail:`The strike missed by more than a third, and the nearly finished point split.`,quality:0};if(g>=.2)return j(e,r,n,A(n,a)*.4*Math.max(.25,i)*c,i*.4,m>=p&&a>.5,o,s),_&&h>=m&&h>=p?(e.flaws.push({angle:r.angle,kind:`hinge`}),{kind:`short`,title:`Bad flake length`,detail:`The pressure flake ran the wrong length and left a flawed scar.`,quality:i*.35}):a>.5&&m>=p?(e.flaws.push({angle:r.angle,kind:`hinge`}),{kind:`overshot`,title:`Overshot`,detail:`The blow was too strong. The flake ran past the place it should have stopped.`,quality:i*.35}):(e.flaws.push({angle:r.angle,kind:`hinge`}),{kind:`hinge`,title:`Hinge fracture`,detail:`The flake hinged and left a blunt step in the face.`,quality:i*.35});if(g>=.08)return j(e,r,n,Math.max(.008,Math.min(l*.35,A(n,a)*.7)*c),i*.5,!1,o,s),e.flaws.push({angle:r.angle,kind:`zone`}),{kind:`hinge`,title:`Major flaw`,detail:`The strike was off. That section of the point now has a smaller hit zone.`,quality:i*.45};let v=M(i*.62+.3,0,1),y=Math.min(l*(.55+v*.4),A(n,a));return j(e,r,n,Math.max(.008,y*(.75+t.flakeEase*.25)*c),v,!1,o,s),e.thickness=M(e.thickness-n.thinning*(.35+v*.65)*.28,.18,1),v>.72&&(e.cleanFlakes+=1),ln(e,r.angle),sr(e)?(e.broken=!0,e.breakAngle=r.angle,{kind:`shatter`,title:`The point snapped`,detail:`Too much stone came off a narrow section.`,quality:0}):{kind:`clean`,title:`Clean flake`,detail:`The flake followed the face and left a smooth scar.`,quality:v}}function ir(e,t){let n=O(e)/Math.max(t,.001),r=sn(e),i=ar(e),a=e.flaws.length*2.4,o=(1-e.thickness)*18;if(C){let t=22+M(1-n,0,1)*34+o+Math.min(12,e.cleanFlakes*.45)-i*34-a,r=Math.round(M(t,0,100));return{score:r,title:r>=80?`A freestyle point`:r>=60?`A freestyle biface`:`A freestyle blank`,detail:`No set outline. The grade follows symmetry, thickness, and how clean the scars ran.`}}let s=100-n*70-r*38-i*26-a+o+Math.min(8,e.cleanFlakes*.35),c=Math.round(M(s,0,100));return c>=88?{score:c,title:`A finished point`,detail:`The edges meet, the faces are thin, and the scars run clean.`}:c>=74?{score:c,title:`A serviceable point`,detail:`It would hunt. A few scars still stand proud of the face.`}:c>=56?{score:c,title:`A rough biface`,detail:`The shape is there. The edges and the thickness still need work.`}:{score:c,title:`A worked blank`,detail:`Stone came off, but the piece never settled into a point.`}}function ar(e){let t=0;for(let n=0;n<128;n+=1){let r=T(n),i=tn(Math.PI-r);t+=Math.abs(e.radii[n]-e.radii[i])}return t/128}function j(e,t,n,r,i,a,o,s){let c=n.scarWidth*(.75+i*.35),l=!1;for(let n=0;n<128;n+=1){let i=E(T(n),t.angle);if(i>c)continue;let o=Math.cos(i/c*(Math.PI/2))**2,s=C?w:D(T(n)),u=C?w:a?s*.62:Math.min(e.radii[n],s+.012),d=e.radii[n]-r*o;!C&&d<s-.01&&(l=!0),e.radii[n]=Math.max(u,d)}return e.scars.push({angle:t.angle,travel:o,depth:r,width:c,quality:i,tool:n.id,length:s===void 0?void 0:function(e){return .06+M(e,0,1)*.34}(s)}),e.scars.length>48&&e.scars.shift(),l}function or(e,t,n){for(let r=0;r<128;r+=1){let i=E(T(r),t.angle);if(i>.12)continue;let a=1-i/.12;e.radii[r]=Math.max(.2,e.radii[r]-n*a)}}function sr(e){for(let t=0;t<128;t+=1){let n=C?w:D(T(t));if(e.radii[t]<(C?.2:n*.58))return!0}return e.thickness<.16}function M(e,t,n){return Math.min(n,Math.max(t,e))}var cr=`flintknapping-tutorial-seen`,lr=`flintknapping-progress`,ur=`flintknapping-play-ms`,dr=`flintknapping-ad-due`,ei=document.querySelector(`#app`);if(!ei)throw Error(`Missing #app`);var N=ei,P=128,F={screen:`stone`,stoneId:null,pointId:null,blank:`cobble`,heated:!1,difficulty:`easy`,difficultyPicked:!1,toolId:null,shells:ce(),sold:!1,paid:0,piece:null,startMass:1,seed:1,phase:`place`,spot:null,accuracy:0,power:0,length:.5,travel:0,result:null,grade:null,lockUntil:0,tutorial:!1,resumePlay:!1,settingsOpen:!1,breakSaved:!1,ad:null,saveWarn:!1,pointInfo:!1,stoneInfo:!1,toolInfo:!1,blankPicked:!1,heatPicked:!1},I={arrow:0,arrowDir:1,ball:0,ballDir:1,slider:0,sliderDir:1,circleR:64,aimR:64,targetR:7,dotR:8},L=ii(ur,0),ti=ii(dr,0)||oi(),ni=0,R=null,z=null,B=[],V=0,ri=0,H={cx:0,cy:0,scale:1,width:0,height:0};function U(){if(!F.stoneId)throw Error(`No stone selected`);let e=x(F.stoneId);return F.heated?e.id===`obsidian`?e:{...e,toughness:e.toughness*.7,flakeEase:Math.min(.99,e.flakeEase*1.3),sheen:tt(e.sheen)}:e}function W(){return`<div class="top-end"><button class="settings-btn" data-action="open-settings" type="button" aria-label="Settings">Settings</button><p class="purse" aria-label="${F.shells} shells"><span>${F.shells}</span>${ue()}</p></div>`}function ii(e,t){try{let n=localStorage.getItem(e),r=n===null?t:Number(n);return Number.isFinite(r)?r:t}catch{return t}}function ai(e,t){try{localStorage.setItem(e,String(Math.max(0,Math.round(t))))}catch{}}function oi(){return 18e4+Math.floor(Math.random()*12e4)}function G(){ni&&(L+=Math.max(0,Date.now()-ni)),ni=F.screen===`play`&&document.visibilityState===`visible`?Date.now():0,ai(ur,L),ai(dr,ti)}function si(){G(),L>=ti&&(F.ad=`interstitial`)}function ci(){if(!F.pointId||!F.grade)return 0;let e=et(F.pointId,F.grade.score,F.difficulty);return F.breakSaved&&F.difficulty===`expert`?Math.max(1,Math.round(e*.75)):e}function li(){return`${F.screen===`play`?``:`<aside class="ad-banner" aria-label="Test ad"><span>Test ad</span></aside>`}${F.settingsOpen?`<div class="settings-panel" role="dialog" aria-label="Settings">
        <p class="settings-title">Noise</p>
        <label class="settings-volume">Volume
          <input id="noise-volume" type="range" min="0" max="100" value="${Math.round(a*100)}" />
        </label>
        <button class="secondary" data-action="toggle-noise" type="button">${c()?`Turn noise on`:`Turn noise off`}</button>
        <button class="primary" data-action="close-settings" type="button">Close</button>
      </div>`:``}${F.saveWarn?`<div class="ad-overlay" role="dialog" aria-label="Expert save warning">
        <div class="test-ad">
          <p class="ad-kicker">Expert penalty</p>
          <p>Saving this broken point on Expert cuts its sale price by 25%.</p>
          <div class="tutorial-actions">
            <button class="secondary" data-action="cancel-save" type="button">Cancel</button>
            <button class="primary" data-action="confirm-save" type="button">Watch test ad</button>
          </div>
        </div>
      </div>`:``}${F.ad?`<div class="ad-overlay" role="dialog" aria-label="Test ad">
        <div class="test-ad">
          <p class="ad-kicker">Test ad</p>
          <p>${F.ad===`interstitial`?`A full-screen ad will play here after the game is finished.`:F.ad===`double`?`Finish this test ad to sell the point for double shells.`:`Finish this test ad to save the broken point.`}</p>
          <div class="tutorial-actions">
            ${F.ad===`interstitial`?`<button class="primary" data-action="close-ad" type="button">Close</button>`:`<button class="secondary" data-action="cancel-ad" type="button">Cancel</button>
                   <button class="primary" data-action="finish-ad" type="button">Finish test ad</button>`}
          </div>
        </div>
      </div>`:``}`}function ui(){if(!F.stoneId)return 0;let e=S[F.stoneId],t=e.stone;return F.blank===`spall`&&(t+=e.spall),F.heated&&e.heat!==null&&(t+=e.heat),t}function di(){if(!F.toolId)throw Error(`No tool selected`);return ae(F.toolId)}function K(){if(!F.piece)throw Error(`No piece`);return F.piece}function q(){return F.piece?function(e,t){let n=1-O(e)/Math.max(t,.001),r=1-e.thickness;return M(n*.78+r*.22,0,1)}(F.piece,F.startMass):0}function ea(){return F.difficulty===`moderate`?1.15:1}function ta(){return q()>=(F.pointId===`freestyle`?.4:.62)}function na(){return!F.spot||!F.piece?I.targetR:I.targetR*un(F.piece,F.spot.angle)}function ra(){return F.toolId===`flaker`}function J(){G(),as(),z=R=null,N.innerHTML=F.screen===`stone`?function(){let e=re.map(e=>`
      <button class="stone-example ${F.stoneId===e.id?`selected`:``}" data-stone="${e.id}" type="button" aria-label="${e.name}">
        ${aa(e.id)}
      </button>
    `).join(``);return`
    <main class="shell quarry-shell">
      ${ia()}
      <header class="topbar">
        <span></span>
        ${W()}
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
      ${sa()}
    </main>
  `}():F.screen===`point`?function(){let e=[ua(`freestyle`,`Freestyle`),...nt.map(e=>ua(e.id,e.name))].join(``);return`
    <main class="shell point-shell">
      <header class="topbar">
        <button class="arrow-btn" data-action="blank" type="button" aria-label="Back">${Z()}</button>
        ${W()}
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
      ${da()}
    </main>
  `}():F.screen===`blank`?eo():F.screen===`tool`?function(){let e=ie.map(e=>`
      <button class="tool-example ${F.toolId===e.id?`selected`:``}" data-tool="${e.id}" type="button" aria-label="${e.name}">
        ${oa(e.id)}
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
        <button class="arrow-btn" data-action="${F.resumePlay?`resume`:`point`}" type="button" aria-label="Back">${Z()}</button>
        ${W()}
      </header>
      <div class="tool-grid">${e}</div>
      </div>
      ${to()}
    </main>
  `}():F.screen===`diff`?`
    <main class="shell diff-shell">
      <header class="topbar">
        <button class="arrow-btn" data-action="tool-back" type="button" aria-label="Back">${Z()}</button>
        ${W()}
      </header>
      <div class="diff-hide">
        <div class="choice-grid diff-grid">
          ${[[`easy`,`Easy`,`The bench as it is now.`],[`moderate`,`Moderate`,`Faster timing. Green 30% smaller, red doubled.`],[`expert`,`Expert`,`No center dot. Tapered bar, no marked aim.`]].map(([e,t,n])=>`
            <button class="choice diff-choice" data-diff="${e}" type="button">
              <span class="choice-copy">
                <strong>${t}</strong>
                <span>${n}</span>
              </span>
            </button>`).join(``)}
        </div>
      </div>
    </main>
  `:F.screen===`result`?ro():no(),N.insertAdjacentHTML(`beforeend`,li()),io(),document.body.dataset.screen=F.screen,document.body.dataset.ad=F.screen===`play`?`off`:`banner`,(F.screen===`play`||F.screen===`result`)&&(R=document.querySelector(`#bench`))&&(z=R.getContext(`2d`),co(),R.addEventListener(`pointerdown`,uo,{passive:!1}),is(),rl()),window.scrollTo(0,0),X()}function Y(){try{localStorage.removeItem(lr)}catch{}}function X(){if(F.screen===`stone`||!F.piece&&F.screen!==`point`&&F.screen!==`blank`&&F.screen!==`tool`&&F.screen!==`diff`){F.screen===`stone`&&Y();return}let e=F.screen===`play`&&F.phase!==`place`?`place`:F.phase;try{localStorage.setItem(lr,JSON.stringify({screen:F.piece?.broken?`result`:F.screen,stoneId:F.stoneId,pointId:F.pointId,blank:F.blank,heated:F.heated,difficulty:F.difficulty,difficultyPicked:F.difficultyPicked,toolId:F.toolId,shells:F.shells,sold:F.sold,breakSaved:F.breakSaved,paid:F.paid,piece:F.piece,startMass:F.startMass,seed:F.seed,phase:e,grade:F.grade,tutorial:F.tutorial,resumePlay:F.resumePlay,pointInfo:F.pointInfo,toolInfo:F.toolInfo,blankPicked:F.blankPicked,heatPicked:F.heatPicked}))}catch{}}function ia(){return`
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
  `}function aa(e){return e===`obsidian`?`<svg class="rock-art" viewBox="0 0 120 120" aria-hidden="true">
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
    </svg>`:e===`chert`?`<svg class="rock-art" viewBox="0 0 120 120" aria-hidden="true">
      <path d="M14 68 L20 36 L38 16 L66 12 L96 20 L112 42 L110 74 L92 102 L58 112 L28 98 Z" fill="#8a7456"/>
      <path d="M38 16 L66 12 L96 20 L88 46 L54 50 L26 38 Z" fill="#d2bc94"/>
      <path d="M26 38 L54 50 L48 78 L22 70 Z" fill="#c4ae86"/>
      <path d="M54 50 L88 46 L92 76 L58 86 Z" fill="#b79c74"/>
      <path d="M44 28 L70 22" stroke="#f3e6c8" stroke-width="3" opacity="0.7"/>
    </svg>`:e===`jasper`?`<svg class="rock-art" viewBox="0 0 120 120" aria-hidden="true">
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
  </svg>`}function oa(e){return e===`hammerstone`?`<svg class="tool-picture" viewBox="0 0 140 140" aria-hidden="true">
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
    </svg>`:`<svg class="tool-picture" viewBox="0 0 140 140" aria-hidden="true">
    <ellipse cx="68" cy="122" rx="42" ry="6" fill="rgba(20,12,8,0.28)"/>
    <path d="M22 112 C32 84 46 60 68 36 C86 18 110 8 128 16 C116 26 104 38 92 56 C74 82 58 104 42 120 C32 126 20 122 22 112 Z" fill="#cbb48c"/>
    <path d="M36 100 C48 76 64 54 84 34 C98 22 114 16 124 20 C112 30 100 42 90 58 C74 80 60 100 46 114 Z" fill="#ead7b4"/>
    <path d="M92 36 C108 20 122 16 128 20" fill="none" stroke="#fff6e4" stroke-width="3.5"/>
    <path d="M48 96 C62 78 76 60 94 42" fill="none" stroke="#a88860" stroke-width="2.4"/>
    <path d="M24 104 C38 96 50 100 56 112 C42 118 28 118 24 104 Z" fill="#f4e8d0"/>
    <path d="M28 106 H54 M30 111 H52" stroke="#8a6844" stroke-width="1.8"/>
    <ellipse cx="122" cy="22" rx="6" ry="4.5" fill="#fffaf0"/>
  </svg>`}function sa(){if(!F.stoneInfo||!F.stoneId)return``;let e=x(F.stoneId),t=S[e.id],n=F.shells>=t.stone;return`
    <div class="point-pop stone-pop" role="dialog" aria-modal="true" aria-labelledby="stone-pop-title">
      ${aa(e.id)}
      <p class="choice-kicker">${e.origin} · ${de(t.stone)}</p>
      <h2 id="stone-pop-title">${e.name}</h2>
      <p>${e.blurb}</p>
      <div class="point-pop-actions">
        <button class="arrow-btn" data-action="close-stone" type="button" aria-label="Close">${Z()}</button>
        <button class="arrow-btn" data-action="use-stone" type="button" aria-label="Use ${e.name}" ${n?``:`disabled`}>${la()}</button>
      </div>
    </div>
  `}function ca(e){return`<svg class="arrowhead stone-arrow" viewBox="0 0 48 32" aria-hidden="true">
    <g transform="${e===`left`?`translate(48 0) scale(-1 1)`:``}">
      <path d="M46 16 C36 13.5 30 7.5 23 4.5 C20.5 8.5 17 10 13 8.5 L4 5.5 L8.5 16 L4 26.5 L13 23.5 C17 22 20.5 23.5 23 27.5 C30 24.5 36 18.5 46 16 Z" fill="#cbb48d" stroke="#5c4630" stroke-width="1.15" stroke-linejoin="round"/>
      <path d="M42 16 C34 13.5 29 9.5 24 7.2 L22 16 L24 24.8 C29 22.5 34 18.5 42 16 Z" fill="#e7d3b0"/>
      <path d="M22 16 L40 16" stroke="#8d7354" stroke-width="1"/>
      <path d="M24 8.5 L20 16 L24 23.5" fill="none" stroke="#9a7d5c" stroke-width="0.9"/>
      <path d="M13 10.5 L18 16 L13 21.5" fill="none" stroke="#7a6248" stroke-width="0.8"/>
    </g>
  </svg>`}function Z(){return ca(`left`)}function la(){return ca(`right`)}function ua(e,t){let n=e===`freestyle`?`M0 -40 C18 -28 28 -8 26 14 C24 34 12 46 0 48 C-14 46 -28 30 -26 8 C-24 -16 -14 -32 0 -40 Z`:ot(e);return`
    <button class="point-example ${F.pointId===e?`selected`:``}" data-point="${e}" type="button" aria-label="${t}">
      <svg viewBox="-48 -52 96 104" aria-hidden="true"><path d="${n}"></path></svg>
    </button>
  `}function da(){if(!F.pointInfo||!F.pointId)return``;let e=F.pointId===`freestyle`?null:nt.find(e=>e.id===F.pointId),t=e?.name??`Freestyle`,n=e?.place??`No set outline`,r=e?.blurb??`Shape the stone however you want. There is no dashed pattern to follow.`;return`
    <div class="point-pop" role="dialog" aria-modal="true" aria-labelledby="point-pop-title">
      <svg class="point-pop-art" viewBox="-48 -52 96 104" aria-hidden="true"><path d="${F.pointId===`freestyle`?`M0 -40 C18 -28 28 -8 26 14 C24 34 12 46 0 48 C-14 46 -28 30 -26 8 C-24 -16 -14 -32 0 -40 Z`:ot(F.pointId)}"></path></svg>
      <p class="choice-kicker">${n}</p>
      <h2 id="point-pop-title">${t}</h2>
      <p>${r}</p>
      <div class="point-pop-actions">
        <button class="arrow-btn" data-action="close-point" type="button" aria-label="Close">${Z()}</button>
        <button class="arrow-btn" data-action="use-point" type="button" aria-label="Use ${t}">${la()}</button>
      </div>
    </div>
  `}function eo(){let e=F.stoneId?S[F.stoneId]:null,t=e?.spall??0,n=e?.stone??0,r=e?.heat??0,i=F.heated&&e?.heat?e.heat:0,a=F.shells>=n+i,o=F.shells>=n+t+i,s=n+(F.blank===`spall`?t:0),c=e?.heat!==null&&(F.heated||F.shells>=s+r);return`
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
        <button class="arrow-btn" data-action="stone" type="button" aria-label="Back">${Z()}</button>
        ${W()}
      </header>
      <div class="prep-stage">
        <button class="prep-pick ${F.blankPicked&&F.blank===`cobble`?`selected`:``}" data-blank="cobble" type="button" aria-label="Cobble" ${a?``:`disabled`}>
          ${function(){let e=F.stoneId?x(F.stoneId):null,t=e?.body??`#8a8074`,n=e?.bodyDark??`#4e4840`,r=e?.cortex??`#cbb892`;return`<svg class="prep-stone" viewBox="0 0 140 140" aria-hidden="true">
    <ellipse cx="72" cy="116" rx="40" ry="8" fill="rgba(20,16,10,0.32)"/>
    <circle cx="72" cy="72" r="46" fill="${n}"/>
    <circle cx="72" cy="70" r="38" fill="${t}"/>
    <path d="M42 52 C52 34 78 28 96 40 C82 34 62 38 52 52 Z" fill="${r}"/>
    <path d="M48 78 C60 68 82 70 94 82" fill="none" stroke="${n}" stroke-width="2.2" opacity="0.4"/>
    <path d="M58 58 C66 52 78 54 84 62" fill="none" stroke="${r}" stroke-width="3" opacity="0.7"/>
  </svg>`}()}
        </button>
        <button class="prep-pick fire-pick ${F.heated?`selected`:``}" data-heat="toggle" type="button" aria-label="Heat treat" ${c?``:`disabled`}>
          ${function(){let e=F.heated;return`<svg class="campfire ${e?`lit`:``}" viewBox="0 0 160 180" aria-hidden="true">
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
        <button class="prep-pick ${F.blankPicked&&F.blank===`spall`?`selected`:``}" data-blank="spall" type="button" aria-label="Spall" ${o?``:`disabled`}>
          ${function(){let e=F.stoneId?x(F.stoneId):null,t=e?.body??`#8a8074`,n=e?.bodyDark??`#4e4840`;return`<svg class="prep-stone spall-stone" viewBox="0 0 140 140" aria-hidden="true">
    <ellipse cx="72" cy="108" rx="50" ry="7" fill="rgba(20,16,10,0.28)"/>
    <path d="M16 86 L28 58 L52 40 L86 34 L112 46 L124 68 L108 92 L72 104 L34 98 Z" fill="${n}"/>
    <path d="M30 82 L40 60 L60 46 L88 42 L108 52 L114 68 L100 86 L70 94 L40 90 Z" fill="${t}"/>
    <path d="M58 44 L92 40 L104 50 L70 54 Z" fill="${e?.cortex??`#cbb892`}"/>
    <path d="M46 70 C62 60 86 62 102 74" fill="none" stroke="${n}" stroke-width="1.8" opacity="0.45"/>
    <path d="M36 78 L52 88" stroke="#efe4cc" stroke-width="1.4" opacity="0.55"/>
  </svg>`}()}
        </button>
      </div>
    </main>
  `}function to(){if(!F.toolInfo||!F.toolId)return``;let e=ae(F.toolId);return`
    <div class="point-pop" role="dialog" aria-modal="true" aria-labelledby="tool-pop-title">
      ${oa(e.id)}
      <p class="choice-kicker">${e.kind}</p>
      <h2 id="tool-pop-title">${e.name}</h2>
      <p>${e.blurb}</p>
      <div class="point-pop-actions">
        <button class="arrow-btn" data-action="close-tool" type="button" aria-label="Close">${Z()}</button>
        <button class="arrow-btn" data-action="use-tool" type="button" aria-label="Use ${e.name}">${la()}</button>
      </div>
    </div>
  `}function no(){return`
    <main class="play-shell">
      <canvas id="bench" aria-label="Knapping bench"></canvas>
      <section class="power-panel ${F.phase===`power`||F.phase===`length`?`live`:``}" id="power-panel">
        <div class="power-bar" id="power-bar">
          <i class="power-zone ${F.phase===`length`?`length-zone`:``}" id="power-zone"></i>
          <b class="power-slider" id="power-slider"></b>
        </div>
      </section>
      <div class="play-icons">
        <button class="icon-btn" data-action="leave" type="button" aria-label="Leave">${Z()}</button>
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
        <button class="icon-btn settings-icon" data-action="open-settings" type="button" aria-label="Settings">Vol</button>
        <button class="icon-btn" data-action="finish" type="button" aria-label="Set the point down" ${ta()?``:`disabled`}>
          <svg viewBox="0 0 32 32" aria-hidden="true">
            <path d="M6 17 L13 25" stroke="#c4a070" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M13 25 L27 8" stroke="#a67c4e" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M8 16 L14 23" stroke="#efe0c4" stroke-width="1" stroke-linecap="round"/>
          </svg>
        </button>
      </div>
      ${F.tutorial?`
    <div class="coach tutorial">
      <p>${F.difficulty===`expert`?`Tap the edge to set the circle. The arrow sets the flake direction. Tap again to start. The center mark is gone, so judge when the ball is in the middle. The bar is tapered, weak on the left and strong on the right, with no marked place to aim.`:`Tap the edge to set the circle. The arrow swings in from outside the stone and sets the flake direction. Tap the circle again to start. Tap when the ball covers the center. Then tap the bar: green is clean, yellow leaves a step, and red can break the point. The antler tine adds a second bar for flake length.`}</p>
      <div class="tutorial-actions">
        <button class="secondary" data-action="dismiss-coach" type="button">Skip</button>
        <button class="primary" data-action="dismiss-coach" type="button">Start</button>
      </div>
    </div>
  `:``}
    </main>
  `}function ro(){let e=K().broken,t=F.grade,n=ci(),r=!e&&!!t&&!F.sold&&!F.breakSaved;return`
    <main class="shell result-shell">
      <p class="eyebrow">${U().name}</p>
      <h1>${e?`Broken on the bench`:t?.title??`Set down`}</h1>
      <p class="lede">${e?`The piece split. Watch a test ad to save it, or start a new stone.`:t?.detail??``}</p>
      ${e?``:`<p class="score">${t?.score??0}<span> / 100</span></p>`}
      ${!e&&F.breakSaved&&F.difficulty===`expert`?`<p class="hint">This point was saved on Expert, so it sells for 25% less.</p>`:``}
      <div class="stage-wrap result-stage">
        <canvas id="bench" aria-label="Finished stone"></canvas>
      </div>
      <p class="hint">${K().strikes} strikes · ${K().cleanFlakes} clean flakes · ${K().flaws.length} ${K().flaws.length===1?`flaw`:`flaws`}</p>
      ${W()}
      <div class="footer-actions">
        ${e?`<button class="primary" data-action="offer-save" type="button">Watch test ad to save the point</button>`:t?F.sold?`<button class="secondary" type="button" disabled>Sold</button>`:`<button class="primary" data-action="sell" type="button">Sell for ${de(n)}</button>
                   ${r?`<button class="secondary" data-action="offer-double" type="button">Watch test ad to sell for ${de(n*2)}</button>`:``}`:``}
        <button class="${e||F.sold||!t?`primary`:`secondary`}" data-action="again" type="button">Knap another stone</button>
        <button class="secondary" data-action="stone" type="button">Back to the quarry</button>
      </div>
    </main>
  `}function io(){N.querySelectorAll(`[data-action]`).forEach(e=>{e.addEventListener(`click`,()=>ao(e.dataset.action??``))}),N.querySelector(`#noise-volume`)?.addEventListener(`input`,e=>{let t=e.currentTarget;if(t instanceof HTMLInputElement&&(function(e){a=Math.max(0,Math.min(1,e));try{localStorage.setItem(r,String(a))}catch{}}(Number(t.value)/100),c()&&Number(t.value)>0)){l(!1);let e=N.querySelector(`[data-action="toggle-noise"]`);e&&(e.textContent=`Turn noise off`)}}),N.querySelectorAll(`[data-stone]`).forEach(e=>{e.addEventListener(`click`,()=>{F.stoneId=e.dataset.stone,F.stoneInfo=!0,J()})}),N.querySelectorAll(`[data-blank]`).forEach(e=>{e.addEventListener(`click`,()=>{F.blank=e.dataset.blank,F.blankPicked=!0,!F.stoneId||!F.blankPicked||(S[F.stoneId].heat===null&&(F.heated=!1),F.heatPicked=!0,F.screen=`point`),J()})}),N.querySelectorAll(`[data-heat]`).forEach(e=>{e.addEventListener(`click`,()=>{F.stoneId&&S[F.stoneId].heat!==null&&(F.heated=!F.heated,F.heatPicked=!0,J())})}),N.querySelectorAll(`[data-point]`).forEach(e=>{e.addEventListener(`click`,()=>{F.pointId=e.dataset.point,F.pointInfo=!0,J()})}),N.querySelectorAll(`[data-diff]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.diff;(t===`easy`||t===`moderate`||t===`expert`)&&(F.difficulty=t,F.difficultyPicked=!0,oo())})}),N.querySelectorAll(`[data-tool]`).forEach(e=>{e.addEventListener(`click`,()=>{F.toolId=e.dataset.tool,F.toolInfo=!0,J()})})}function ao(e){if(y(),e===`start`||e===`stone`)Y(),F.resumePlay=!1,F.difficultyPicked=!1,F.screen=`stone`,F.piece=null,F.pointId=null,F.toolId=null,F.stoneInfo=!1,J();else if(e===`close-stone`)F.stoneInfo=!1,J();else if(e===`use-stone`&&F.stoneId&&F.shells>=S[F.stoneId].stone)F.stoneInfo=!1,F.blank=`cobble`,F.heated=!1,F.pointId=null,F.toolId=null,F.pointInfo=!1,F.blankPicked=!1,F.heatPicked=!1,F.toolInfo=!1,F.screen=`blank`,J();else if(e===`point`&&F.stoneId)F.pointInfo=!1,F.screen=`point`,J();else if(e===`close-point`)F.pointInfo=!1,J();else if(e===`use-point`&&F.pointId)F.pointInfo=!1,F.pointId===`freestyle`&&(F.blank=`cobble`),F.toolInfo=!1,F.screen=`tool`,J();else if(e===`blank`&&F.stoneId)F.pointInfo=!1,F.screen=`blank`,J();else if(e===`tool-back`)F.screen=`tool`,J();else if(e===`close-tool`)F.toolInfo=!1,J();else if(e===`use-tool`&&F.toolId){if(F.toolInfo=!1,F.resumePlay&&F.piece){F.screen=`play`,F.phase=`place`,F.spot=null,F.resumePlay=!1,J();return}F.difficultyPicked=!1,F.screen=`diff`,J()}else if(e===`resume`&&F.piece)F.screen=`play`,F.phase=`place`,F.resumePlay=!1,J();else if(e===`sell`&&F.piece&&F.grade&&!F.piece.broken&&!F.sold&&F.pointId)F.shells+=ci(),F.sold=!0,le(F.shells),J();else if(e===`open-settings`)F.settingsOpen=!0,J();else if(e===`close-settings`)F.settingsOpen=!1,J();else if(e===`toggle-noise`)l(!c()),J();else if(e===`offer-double`&&F.piece&&F.grade&&!F.piece.broken&&!F.sold&&!F.breakSaved)F.ad=`double`,J();else if(e===`offer-save`&&F.piece?.broken){if(F.difficulty===`expert`){F.saveWarn=!0,J();return}F.ad=`save`,J()}else e===`confirm-save`&&F.piece?.broken?(F.saveWarn=!1,F.ad=`save`,J()):e===`cancel-save`?(F.saveWarn=!1,J()):e===`cancel-ad`?(F.ad=null,J()):e===`close-ad`&&F.ad===`interstitial`?(F.ad=null,L=0,ti=oi(),ai(ur,L),ai(dr,ti),J()):e===`finish-ad`&&F.ad===`double`&&F.piece&&F.grade&&!F.sold&&!F.breakSaved&&F.pointId?(F.shells+=ci()*2,F.sold=!0,F.ad=null,le(F.shells),J()):e===`finish-ad`&&F.ad===`save`&&F.piece?.broken?(F.piece.broken=!1,F.breakSaved=!0,F.ad=null,F.screen=`play`,F.phase=`place`,F.spot=null,J()):e===`dismiss-coach`?(F.tutorial=!1,function(){try{localStorage.setItem(cr,`1`)}catch{}}(),J()):e===`change-tool`?(F.resumePlay=!0,F.screen=`tool`,J()):e===`finish`?so():e===`leave`?(Y(),F.screen=`stone`,F.piece=null,F.pointId=null,F.toolId=null,F.resumePlay=!1,F.difficultyPicked=!1,J()):e===`again`&&(Y(),F.screen=`stone`,F.piece=null,F.grade=null,F.pointId=null,F.toolId=null,F.resumePlay=!1,F.difficultyPicked=!1,J())}function oo(){if(!F.pointId)return;if(!F.difficultyPicked){F.screen=`diff`,J();return}F.pointId===`freestyle`?dt(!0):ut(F.pointId);let e=ui();F.shells<e||(F.shells-=e,F.paid=e,F.sold=!1,F.breakSaved=!1,le(F.shells),F.seed=Math.floor(Math.random()*1e3)+1,F.piece=F.blank===`spall`&&F.pointId!==`freestyle`?an(F.seed):rn(F.seed),F.startMass=O(F.piece),F.screen=`play`,F.phase=`place`,F.spot=null,F.result=null,F.grade=null,F.tutorial=!function(){try{return localStorage.getItem(cr)===`1`}catch{return!1}}(),F.resumePlay=!1,B=[],J())}function so(){F.piece&&ta()&&(F.grade=ir(F.piece,F.startMass),F.screen=`result`,si(),J())}function co(){if(!R)return;let e=R.getBoundingClientRect(),t=Math.min(window.devicePixelRatio||1,2);R.width=Math.max(1,Math.floor(e.width*t)),R.height=Math.max(1,Math.floor(e.height*t)),H.width=e.width,H.height=e.height,H.cx=e.width/2,H.cy=e.height*.46;let n=Math.min(e.width,e.height);I.circleR=M(n*.1,36,64);let r=I.circleR+10,i=Math.min((e.width/2-r)/1.32,(e.height/2-r)/1.32),a=n/2-8,o=Math.min(i*1.25,a/1.3),s=Math.min((e.width/2-10)/1.58,e.height*.4/1.32);H.scale=Math.max(36,Math.min(o*1.25*1.3,s)),I.aimR=I.circleR,z&&z.setTransform(t,0,0,t,0,0)}function lo(){if(!F.spot||!F.piece){I.aimR=I.circleR;return}let e=F.piece.radii[F.spot.index]??1,t=H.cx+Math.cos(F.spot.angle)*e*H.scale,n=H.cy+Math.sin(F.spot.angle)*e*H.scale,r=Math.min(t,n,H.width-t,H.height-n)-4;I.aimR=Math.max(18,Math.min(I.circleR,r))}function uo(e){if(!R||F.screen!==`play`||(e.preventDefault(),y(),F.phase!==`place`||F.tutorial)||performance.now()<F.lockUntil)return;let t=R.getBoundingClientRect();if(F.spot){let n=K().radii[F.spot.index]??1,r=t.left+H.cx+Math.cos(F.spot.angle)*n*H.scale,i=t.top+H.cy+Math.sin(F.spot.angle)*n*H.scale;if(Math.hypot(e.clientX-r,e.clientY-i)<=I.aimR+8){es();return}}let n=(e.clientX-t.left-H.cx)/H.scale,r=(e.clientY-t.top-H.cy)/H.scale,i=function(e,t,n){let r=Math.hypot(t,n),i=tn(Math.atan2(n,t));return{index:i,distance:Math.abs(r-e.radii[i]),radius:r}}(K(),n,r);i.distance>.28&&i.radius>K().radii[i.index]+.05||i.radius<K().radii[i.index]*.42||(F.spot={index:i.index,angle:T(i.index)},F.travel=F.spot.angle+Math.PI,I.arrow=F.spot.angle,I.arrowDir=1,lo(),b(420,.06,`triangle`,.03),Q())}function es(){F.phase===`place`&&F.spot&&!F.tutorial&&(F.phase=`accuracy`,F.lockUntil=performance.now()+280,F.travel=I.arrow+Math.PI,lo(),I.ball=-(I.aimR+10),I.ballDir=1,Q())}function ts(){if(!(performance.now()<F.lockUntil)){if(F.phase===`accuracy`){let e=Math.abs(I.ball),t=I.dotR+na()+4,n=M(1-Math.max(0,e-t)/(I.aimR*.92),0,1);F.accuracy=n,n<.28&&b(140,.09,`square`,.04),F.phase=`power`,F.lockUntil=performance.now()+260,I.slider=Math.random()<.5?0:1,I.sliderDir=I.slider===0?1:-1,Q()}else if(F.phase===`power`){if(F.power=I.slider,ra()){F.phase=`length`,F.lockUntil=performance.now()+260,I.slider=Math.random()<.5?0:1,I.sliderDir=I.slider===0?1:-1,Q();return}ns()}else F.phase===`length`&&(F.length=I.slider,ns())}}function ns(){if(!F.spot)return;let e=tr(K(),U(),di(),F.spot,F.accuracy,F.power,F.travel,ra()?F.length:void 0,F.difficulty,q());F.result=e,F.phase=`resolve`,F.lockUntil=performance.now()+700,rs(e),e.kind===`shatter`?(y(),te(`shatter`,1)||(ee(.28,.16,200),b(90,.22,`sawtooth`,.05))):ne(di().id,e.kind===`clean`),Q(),X(),window.setTimeout(()=>{F.piece&&F.screen===`play`&&(K().broken?(F.screen=`result`,si(),J()):q()>=.97&&O(K())<F.startMass*.06?so():(F.phase=`place`,F.spot=null,Q(),X()))},900)}function rs(e){if(!F.spot||!F.piece)return;let t=K().radii[F.spot.index]??1,n=H.cx+Math.cos(F.spot.angle)*t*H.scale,r=H.cy+Math.sin(F.spot.angle)*t*H.scale,i=e.kind===`clean`?16:8;for(let t=0;t<i;t+=1){let t=F.spot.angle+(Math.random()-.5)*.9,i=40+Math.random()*120;B.push({x:n,y:r,vx:Math.cos(t)*i,vy:Math.sin(t)*i-20,life:.45+Math.random()*.35,size:2+Math.random()*3.5,color:e.kind===`shatter`?`#d7c2a4`:U().scar})}}function is(){as(),ri=performance.now();let e=t=>{let n=Math.min(.033,(t-ri)/1e3);ri=t,os(n),ss(),V=requestAnimationFrame(e)};V=requestAnimationFrame(e)}function as(){V&&cancelAnimationFrame(V),V=0}function os(e){if(F.screen===`play`&&F.phase===`place`&&F.spot){let t=1.05;if(I.arrow+=I.arrowDir*function(){let e=(1.15+q()*1.7)*.8*ea();return F.toolId===`flaker`?e*.7:e}()*e,E(I.arrow,F.spot.angle)>t){let e=Math.sign(Math.sin(I.arrow-F.spot.angle))||1;I.arrow=F.spot.angle+e*t,I.arrowDir*=-1}}if(F.screen===`play`&&F.phase===`accuracy`){let t=I.aimR+16;I.ball+=I.ballDir*function(){let e=(150+q()*340)*.8*ea();return F.toolId===`flaker`?e*.7:e}()*e,I.ball>=t?(I.ball=t,I.ballDir=-1):I.ball<=-t&&(I.ball=-t,I.ballDir=1)}F.screen===`play`&&(F.phase===`power`||F.phase===`length`)&&(I.slider+=I.sliderDir*(F.phase===`length`?.58:.72)*ea()*e,I.slider>=1?(I.slider=1,I.sliderDir=-1):I.slider<=0&&(I.slider=0,I.sliderDir=1),rl()),B=B.filter(t=>(t.life-=e,t.x+=t.vx*e,t.y+=t.vy*e,t.vy+=180*e,t.life>0))}function ss(){if(!z||!R||!F.piece)return;let e=H.width,t=H.height;z.clearRect(0,0,e,t),cs(z,e,t),nc(z,F.piece,U(),F.screen===`result`),F.screen===`play`&&F.pointId!==`freestyle`&&tc(z),F.screen===`play`&&F.spot&&F.phase!==`resolve`&&el(z),F.screen===`play`&&F.phase===`resolve`&&F.spot&&tl(z),nl(z)}function cs(e,t,n){let r=e.createLinearGradient(0,0,0,n);r.addColorStop(0,`#070b14`),r.addColorStop(.38,`#152033`),r.addColorStop(.62,`#3a281c`),r.addColorStop(1,`#1a100c`),e.fillStyle=r,e.fillRect(0,0,t,n),e.fillStyle=`rgba(255, 236, 210, 0.7)`;for(let r of[[.12,.08],[.28,.14],[.46,.06],[.63,.12],[.81,.07],[.9,.16],[.2,.2]])e.beginPath(),e.arc(t*r[0],n*r[1],1.2,0,Math.PI*2),e.fill();let i=e.createRadialGradient(t*.16,n*.34,8,t*.16,n*.4,t*.42);i.addColorStop(0,`rgba(255, 168, 64, 0.55)`),i.addColorStop(.45,`rgba(196, 78, 28, 0.18)`),i.addColorStop(1,`rgba(0, 0, 0, 0)`),e.fillStyle=i,e.fillRect(0,0,t,n);let a=n>t*1.15;ls(e,t*(a?.2:.14),n*(a?.16:.34),Math.min(t,n)*(a?.13:.16)),ds(e,t,n),us(e,t*(a?.62:.8),n*(a?.8:.7),Math.min(t,n)*(a?.22:.2)),ec(e)}function ls(e,t,n,r){let i=.86+Math.sin(performance.now()/90)*.08;e.fillStyle=`#3a342c`;for(let i of[[-.7,.35],[-.25,.48],[.28,.46],[.68,.32],[.05,.55]])e.beginPath(),e.ellipse(t+i[0]*r,n+i[1]*r,r*.16,r*.1,.2,0,Math.PI*2),e.fill();e.strokeStyle=`#5a3a22`,e.lineWidth=r*.12,e.lineCap=`round`,e.beginPath(),e.moveTo(t-r*.55,n+r*.28),e.lineTo(t+r*.5,n+r*.08),e.moveTo(t-r*.42,n+r*.05),e.lineTo(t+r*.48,n+r*.32),e.stroke();let a=(i,a,o)=>{e.fillStyle=o,e.beginPath(),e.moveTo(t+i-r*.16,n+r*.12),e.quadraticCurveTo(t+i-r*.2,n-a*.35,t+i,n-a),e.quadraticCurveTo(t+i+r*.2,n-a*.3,t+i+r*.16,n+r*.12),e.closePath(),e.fill()};a(-r*.12,r*.72*i,`#d4531d`),a(r*.1,r*.9*i,`#f08a2a`),a(0,r*.55*i,`#ffd27a`)}function us(e,t,n,r){e.save(),e.translate(t,n),e.rotate(-.55),e.globalAlpha=.92,e.fillStyle=`#5a3826`,e.beginPath(),e.moveTo(-r*.08,-r*.62),e.lineTo(r*.16,-r*.58),e.quadraticCurveTo(r*.22,-r*.18,r*.18,r*.02),e.quadraticCurveTo(r*.62,r*.02,r*.78,r*.22),e.quadraticCurveTo(r*.7,r*.46,r*.28,r*.42),e.quadraticCurveTo(-r*.16,r*.4,-r*.28,r*.12),e.quadraticCurveTo(-r*.34,-r*.22,-r*.08,-r*.62),e.closePath(),e.fill(),e.fillStyle=`#8a5636`,e.beginPath(),e.moveTo(-r*.02,-r*.5),e.lineTo(r*.1,-r*.48),e.quadraticCurveTo(r*.12,-r*.08,r*.08,r*.08),e.quadraticCurveTo(r*.42,r*.1,r*.58,r*.22),e.quadraticCurveTo(r*.4,r*.32,r*.12,r*.28),e.quadraticCurveTo(-r*.12,r*.24,-r*.16,r*.02),e.closePath(),e.fill(),e.strokeStyle=`rgba(36, 20, 12, 0.8)`,e.lineWidth=1.6,e.beginPath(),e.moveTo(r*.08,r*.02),e.quadraticCurveTo(r*.28,r*.16,r*.5,r*.18),e.stroke(),e.beginPath(),e.moveTo(-r*.12,-r*.28),e.lineTo(r*.12,-r*.24),e.stroke(),e.globalAlpha=1,e.restore()}function ds(e,t,n){e.save(),e.fillStyle=`#7a4c34`,e.beginPath(),e.moveTo(-t*.05,n*.62),e.quadraticCurveTo(t*.28,n*.5,t*.7,n*.58),e.quadraticCurveTo(t*1.08,n*.66,t*1.05,n*.92),e.quadraticCurveTo(t*.7,n*1.08,t*.2,n*1.02),e.quadraticCurveTo(-t*.08,n*.92,-t*.05,n*.62),e.closePath(),e.fill(),e.fillStyle=`#9a6244`,e.beginPath(),e.ellipse(t*.42,n*.7,t*.38,n*.12,-.08,0,Math.PI*2),e.fill(),e.fillStyle=`rgba(255, 176, 96, 0.14)`,e.beginPath(),e.ellipse(t*.34,n*.64,t*.22,n*.06,-.12,0,Math.PI*2),e.fill(),e.restore()}function ec(e){e.save(),e.translate(H.cx,H.cy+H.scale*.08),e.rotate(-.04),e.fillStyle=`#c4a06a`,e.beginPath(),e.ellipse(0,0,H.scale*1.55,H.scale*1.28,0,0,Math.PI*2),e.fill(),e.fillStyle=`#b08a56`,e.beginPath(),e.ellipse(0,H.scale*.04,H.scale*1.38,H.scale*1.12,0,0,Math.PI*2),e.fill(),e.strokeStyle=`rgba(74, 46, 24, 0.45)`,e.lineWidth=1.5,e.setLineDash([4,5]),e.beginPath(),e.ellipse(0,0,H.scale*1.46,H.scale*1.2,0,0,Math.PI*2),e.stroke(),e.setLineDash([]),e.restore()}function tc(e){e.save(),e.translate(H.cx,H.cy),e.scale(H.scale,H.scale),e.beginPath();for(let t=0;t<=P;t+=1){let n=T(t%P),r=D(n),i=Math.cos(n)*r,a=Math.sin(n)*r;t===0?e.moveTo(i,a):e.lineTo(i,a)}e.closePath(),e.setLineDash([.04,.028]),e.strokeStyle=`rgba(255, 236, 204, 0.88)`,e.lineWidth=.018,e.stroke(),e.restore()}function nc(e,t,n,r){e.save(),e.translate(H.cx,H.cy),e.scale(H.scale,H.scale),e.beginPath(),rc(e,t),e.closePath();let i=e.createRadialGradient(-.15,-.2,.1,0,0,1.3);if(i.addColorStop(0,n.body),i.addColorStop(1,n.bodyDark),e.fillStyle=i,e.fill(),e.save(),e.clip(),ic(e,t,n),oc(e,t,n),function(e,t){let n=e.createRadialGradient(-.28,-.34,.05,-.1,-.1,.9);n.addColorStop(0,t.sheen),n.addColorStop(1,`rgba(255,255,255,0)`),e.fillStyle=n,e.fillRect(-1.4,-1.4,2.8,2.8)}(e,n),n.id===`quartzite`&&uc(e),e.restore(),e.lineWidth=.018,e.strokeStyle=`rgba(20, 14, 10, 0.55)`,e.stroke(),t.broken&&(e.strokeStyle=`#f0d7b0`,e.lineWidth=.02,e.beginPath(),e.moveTo(Math.cos(t.breakAngle)*.1,Math.sin(t.breakAngle)*.1),e.lineTo(Math.cos(t.breakAngle)*1.3,Math.sin(t.breakAngle)*1.3),e.stroke()),!r)for(let n of t.flaws.slice(-8)){let r=dc(t,n.angle);e.fillStyle=n.kind===`nick`?`rgba(40, 24, 16, 0.55)`:`rgba(90, 40, 24, 0.45)`,e.beginPath(),e.arc(Math.cos(n.angle)*r*.92,Math.sin(n.angle)*r*.92,.035,0,Math.PI*2),e.fill()}e.restore()}function rc(e,t){for(let n=0;n<P;n+=1){let r=T(n),i=t.radii[n],a=Math.cos(r)*i,o=Math.sin(r)*i;n===0?e.moveTo(a,o):e.lineTo(a,o)}}function ic(e,t,n){e.beginPath(),rc(e,t),e.closePath(),e.lineWidth=.08,e.strokeStyle=n.cortex;let r=0;for(let e=0;e<P;e+=1){let n=en()?t.original[e]*.62:D(T(e));r+=Math.max(0,t.radii[e]-n)}e.globalAlpha=M(r/18,.08,.85),e.stroke(),e.globalAlpha=1}function ac(e){return e.length===void 0?e.tool===`hammerstone`?Math.max(.14,e.depth*1.7+.1):e.tool===`billet`?Math.max(.22,e.depth*3.5+.16):e.tool===`bopper`?Math.max(.18,e.depth*2.7+.13):Math.max(.16,e.depth*2.4+.12):e.length}function oc(e,t,n){e.save(),e.beginPath(),rc(e,t),e.closePath(),e.clip();for(let r of t.scars){let i=dc(t,r.angle),a=ac(r),o=r.tool===`flaker`||r.length!==void 0,s=r.tool===`hammerstone`?1.22:1.34,c=o?.42:s-.18,l=r.travel??r.angle+Math.PI,u=Math.cos(r.angle)*i+Math.cos(l)*a*c,d=Math.sin(r.angle)*i+Math.sin(l)*a*c;e.save(),e.translate(u,d),e.rotate(o?l-Math.PI:l),r.tool===`hammerstone`?cc(e,r,n,a):r.tool===`billet`||r.tool===`bopper`?lc(e,r,n,a):sc(e,r,n,a),e.restore()}e.restore(),e.globalAlpha=1}function sc(e,t,n,r){let i=t.width*.72,a=r;e.fillStyle=n.scar,e.globalAlpha=.72+t.quality*.22,e.beginPath(),e.ellipse(0,0,a,i,0,0,Math.PI*2),e.fill(),e.strokeStyle=`rgba(255, 244, 220, 0.55)`,e.lineWidth=Math.min(.012,Math.max(.004,i*.45)),e.globalAlpha=.9,e.beginPath(),e.ellipse(0,0,a,i,0,0,Math.PI*2),e.stroke(),e.strokeStyle=`rgba(30, 20, 14, 0.45)`,e.lineWidth=.008;for(let t of[.38,.62,.84])e.beginPath(),e.ellipse(a*.08,0,a*t,i*t,0,Math.PI*.15,Math.PI*1.15),e.stroke()}function cc(e,t,n,r){let i=t.width*.95,a=r;e.fillStyle=n.scar,e.globalAlpha=.78+t.quality*.18,e.beginPath(),e.moveTo(-a*1.08,i*.78),e.bezierCurveTo(-a*.4,i*1.02,a*.22,i*.92,a*.52,i*.62),e.quadraticCurveTo(a*1.02,0,a*.52,-i*.62),e.bezierCurveTo(a*.22,-i*.92,-a*.4,-i*1.02,-a*1.08,-i*.78),e.quadraticCurveTo(-a*1.22,0,-a*1.08,i*.78),e.closePath(),e.fill(),e.strokeStyle=`rgba(255, 236, 210, 0.7)`,e.lineWidth=.012,e.globalAlpha=.95,e.stroke(),e.fillStyle=`rgba(20, 12, 8, 0.28)`,e.globalAlpha=.85,e.beginPath(),e.ellipse(-a*.42,0,a*.26,i*.4,0,0,Math.PI*2),e.fill(),e.strokeStyle=`rgba(40, 24, 16, 0.55)`,e.lineWidth=.01;for(let t of[.34,.58])e.beginPath(),e.ellipse(-a*.08,0,a*t,i*t*.78,0,Math.PI*.2,Math.PI*1.8),e.stroke()}function lc(e,t,n,r){let i=t.tool===`bopper`,a=t.width*(i?.62:.78),o=r;e.fillStyle=n.scar,e.globalAlpha=.64+t.quality*.24,e.beginPath(),e.moveTo(-o*1.2,a*.68),e.bezierCurveTo(-o*.35,a*.98,o*.28,a*.82,o*.58,a*.52),e.quadraticCurveTo(o*1.05,0,o*.58,-a*.52),e.bezierCurveTo(o*.28,-a*.82,-o*.35,-a*.98,-o*1.2,-a*.68),e.quadraticCurveTo(-o*1.34,0,-o*1.2,a*.68),e.closePath(),e.fill(),e.strokeStyle=i?`rgba(255, 244, 220, 0.42)`:`rgba(255, 244, 220, 0.5)`,e.lineWidth=i?.007:.009,e.globalAlpha=.85,e.stroke(),e.strokeStyle=i?`rgba(30, 20, 14, 0.32)`:`rgba(30, 20, 14, 0.4)`,e.lineWidth=i?.005:.006;let s=i?[.22,.4,.58,.74]:[.18,.32,.46,.6,.74,.88];for(let t of s){let n=o*.62-o*1.45*t,r=a*(.42+Math.sin(t*Math.PI)*.42);e.beginPath(),e.moveTo(n,-r),e.quadraticCurveTo(n+o*.05,0,n,r),e.stroke()}}function uc(e){e.fillStyle=`rgba(255,255,255,0.08)`;for(let t=0;t<40;t+=1){let n=Math.sin(t*12.2)*.7,r=Math.cos(t*7.7)*.8;e.fillRect(n,r,.02,.015)}}function dc(e,t){let n=(t+Math.PI)/(Math.PI*2)*P,r=Math.round(n)%P;return e.radii[(r+P)%P]}function el(e){if(!F.spot||!F.piece)return;let t=F.piece.radii[F.spot.index],n=H.cx+Math.cos(F.spot.angle)*t*H.scale,r=H.cy+Math.sin(F.spot.angle)*t*H.scale;e.save(),e.strokeStyle=`rgba(244, 232, 210, 0.9)`,e.lineWidth=2,e.beginPath(),e.arc(n,r,I.aimR,0,Math.PI*2),e.stroke(),F.difficulty!==`expert`&&(e.fillStyle=`#f4e8d2`,e.beginPath(),e.arc(n,r,na(),0,Math.PI*2),e.fill(),e.strokeStyle=`#2a2118`,e.lineWidth=1.5,e.stroke());let i=F.phase===`accuracy`?F.travel-Math.PI:I.arrow,a=n+Math.cos(i)*(I.aimR+18),o=r+Math.sin(i)*(I.aimR+18),s=n-Math.cos(i)*(I.aimR*.55),c=r-Math.sin(i)*(I.aimR*.55);e.strokeStyle=`rgba(92, 68, 44, 0.9)`,e.lineWidth=3,e.beginPath(),e.moveTo(a,o),e.lineTo(s,c),e.stroke();let l=Math.atan2(c-o,s-a);if(e.save(),e.translate(s,c),e.rotate(l),e.fillStyle=`#d8c4a4`,e.strokeStyle=`#5c4632`,e.lineWidth=1.4,e.beginPath(),e.moveTo(18,0),e.lineTo(6,-9),e.lineTo(3,-4),e.lineTo(-8,-7),e.lineTo(-4,0),e.lineTo(-8,7),e.lineTo(3,4),e.lineTo(6,9),e.closePath(),e.fill(),e.stroke(),e.beginPath(),e.moveTo(14,0),e.lineTo(-1,0),e.stroke(),e.restore(),F.phase===`accuracy`){let t=n+Math.cos(i)*I.ball,a=r+Math.sin(i)*I.ball;e.fillStyle=F.difficulty!==`expert`&&Math.abs(I.ball)<=I.dotR+na()?`#ffd0c8`:`#e23b32`,e.beginPath(),e.arc(t,a,I.dotR,0,Math.PI*2),e.fill()}e.restore()}function tl(e){if(!F.spot||!F.piece)return;let t=F.piece.radii[F.spot.index],n=H.cx+Math.cos(F.spot.angle)*t*H.scale,r=H.cy+Math.sin(F.spot.angle)*t*H.scale;e.strokeStyle=F.result?.kind===`clean`?`rgba(244, 228, 196, 0.9)`:`rgba(226, 59, 50, 0.8)`,e.lineWidth=2,e.beginPath(),e.arc(n,r,16,0,Math.PI*2),e.stroke()}function nl(e){for(let t of B)e.globalAlpha=M(t.life*2,0,1),e.fillStyle=t.color,e.beginPath(),e.arc(t.x,t.y,t.size,0,Math.PI*2),e.fill();e.globalAlpha=1}function rl(){let e=document.querySelector(`#power-bar`),t=document.querySelector(`#power-zone`),n=document.querySelector(`#power-slider`);if(!e||!t||!n)return;let r=F.spot?k(K(),F.spot.angle):!1,i=F.spot&&F.piece?un(F.piece,F.spot.angle):1;if(e.classList.toggle(`tapered`,F.difficulty===`expert`),F.difficulty===`expert`){e.style.background=`linear-gradient(90deg, #8d7358, #d7c2a0)`,t.style.opacity=`0`,n.style.left=`${I.slider*100}%`;return}let a=dn(r,F.difficulty,i),o=e=>`${(e*100).toFixed(2)}%`;e.style.background=`linear-gradient(90deg,
    #c4332a 0%,
    #c4332a ${o(Math.max(0,a.yellow0-.04))},
    #e0b03a ${o(a.yellow0)},
    #e0b03a ${o(a.green0)},
    #3faf62 ${o(a.green0)},
    #3faf62 ${o(a.green1)},
    #e0b03a ${o(a.green1)},
    #e0b03a ${o(a.yellow1)},
    #c4332a ${o(Math.min(1,a.yellow1+.04))},
    #c4332a 100%)`,t.style.opacity=`0`,n.style.left=`${I.slider*100}%`}function Q(){if(F.screen!==`play`)return;let e=document.querySelector(`#power-panel`),t=document.querySelector(`#power-zone`);e?.classList.toggle(`live`,F.phase===`power`||F.phase===`length`),t?.classList.toggle(`length-zone`,F.phase===`length`);let n=N.querySelector(`[data-action="finish"]`);n&&(n.disabled=!ta()),rl()}function $(){let e=window.visualViewport?.height??window.innerHeight;document.documentElement.style.setProperty(`--app-height`,`${Math.round(e)}px`),R&&co()}$(),window.addEventListener(`resize`,$),window.visualViewport?.addEventListener(`resize`,$),window.visualViewport?.addEventListener(`scroll`,$),window.addEventListener(`pointerdown`,()=>y(),{passive:!0}),document.addEventListener(`gesturestart`,e=>{e.preventDefault()}),window.addEventListener(`keydown`,e=>{(e.code===`Space`||e.code===`Enter`)&&F.screen===`play`&&(e.preventDefault(),F.phase===`place`&&F.spot&&!F.tutorial?es():(F.phase===`accuracy`||F.phase===`power`||F.phase===`length`)&&ts())}),window.addEventListener(`pointerdown`,e=>{if(F.screen!==`play`||F.phase!==`accuracy`&&F.phase!==`power`&&F.phase!==`length`)return;let t=e.target;t instanceof Element&&t.closest(`button`)||(e.preventDefault(),y(),ts())},{passive:!1}),location.protocol.startsWith(`http`)&&`serviceWorker`in navigator&&window.addEventListener(`load`,()=>{navigator.serviceWorker.register(`./sw.js`)}),window.addEventListener(`pagehide`,()=>{G(),X()}),document.addEventListener(`visibilitychange`,()=>{G(),document.visibilityState===`hidden`&&X()}),function(){try{let e=localStorage.getItem(lr);if(!e)return;let t=JSON.parse(e),n=t.screen;if(n!==`point`&&n!==`blank`&&n!==`tool`&&n!==`diff`&&n!==`play`&&n!==`result`)return;let r=t.stoneId;if(r!==`obsidian`&&r!==`flint`&&r!==`chert`&&r!==`jasper`&&r!==`quartzite`)return;let i=t.pointId,a=i===`freestyle`||nt.some(e=>e.id===i);if(n!==`point`&&n!==`blank`&&!a)return;let o=t.toolId,s=o===`hammerstone`||o===`billet`||o===`bopper`||o===`flaker`;if(n===`diff`&&!s)return;let c=t.piece;if((n===`play`||n===`result`)&&(!c||!s||c.radii?.length!==128))return;F.screen=n,F.stoneId=r,F.pointId=a?i:null,F.blank=t.blank===`spall`?`spall`:`cobble`,F.heated=t.heated===!0,F.difficulty=t.difficulty===`moderate`||t.difficulty===`expert`?t.difficulty:`easy`,F.difficultyPicked=n===`play`||n===`result`||t.difficultyPicked===!0,F.toolId=s?o:null,F.shells=typeof t.shells==`number`?Math.max(0,Math.floor(t.shells)):ce(),F.sold=t.sold===!0,F.breakSaved=t.breakSaved===!0,F.paid=typeof t.paid==`number`?t.paid:0,F.piece=c&&c.radii?.length===128?c:null,F.startMass=typeof t.startMass==`number`?t.startMass:1,F.seed=typeof t.seed==`number`?t.seed:1,F.phase=`place`,F.spot=null,F.grade=t.grade??null,F.tutorial=t.tutorial===!0&&n===`play`,F.resumePlay=t.resumePlay===!0&&n===`tool`,F.pointInfo=t.pointInfo===!0&&n===`point`&&a,F.toolInfo=t.toolInfo===!0&&n===`tool`&&s,F.blankPicked=t.blankPicked===!0||n!==`blank`,F.heatPicked=t.heatPicked===!0||n!==`blank`,F.pointId===`freestyle`?dt(!0):F.pointId&&ut(F.pointId),F.piece?.broken&&(F.screen=`result`)}catch{Y()}}(),J(),window.setInterval(()=>{F.screen===`play`&&G()},1e3);