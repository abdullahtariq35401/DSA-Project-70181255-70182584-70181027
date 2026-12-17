"use strict";
const API=location.protocol==="file:"?"http://localhost:3000":"";
const A=["DHA","Gulberg","Johar Town","Model Town","Bahria Town","Iqbal Town"],O=["Family","Date","Friends","Birthday"],
R=[[0,1,8],[0,2,12],[0,4,10],[1,2,7],[1,3,6],[2,3,5],[2,4,14],[2,5,6],[3,5,4]],
P=[[55,55],[215,35],[130,150],[255,125],[45,215],[235,220]],
TABS=["Explore","Linked List","Hash","AVL Tree","Map","Deals","Rewards"];
// Function explanations shown on every tab
const EX=[
["<b>Explore.</b> Filters run on the backend’s linked list.","<b>mergeSort</b>: sorts by rating, always O(n log n).","<b>quickSort</b>: sorts by budget, O(n log n) average.","<b>bubbleSort</b>: sorts by distance, O(n²), fine for small lists.","<b>binary search</b>: counts restaurants within your budget in O(log n)."],
["<b>Doubly Linked List.</b> Each node has prev and next pointers (⇄).","<b>add</b>: tail pointer makes insertion O(1).","<b>remove</b>: walks to the node, then re-links both neighbours, O(n)."],
["<b>Hash Table (chaining).</b> bucket = id % size.","<b>get</b>: jumps to one bucket, then compares its chain, O(1) average.","<b>rehash</b>: when load factor passes 0.75 the table doubles and every key is re-placed."],
["<b>AVL Tree.</b> A BST that rebalances itself with rotations, so height stays O(log n).","<b>insert / delete</b>: normal BST step, then rotate if left and right heights differ by more than 1.","<b>search</b>: follows a single path from the root."],
["<b>Graph.</b> Areas are vertices, roads are weighted edges.","<b>Dijkstra</b>: shortest km from your location (green roads).","<b>BFS</b>: visits areas level by level. <b>DFS</b>: goes deep first.","<b>Prim</b>: cheapest set of roads that connects every area."],
["<b>Max Heap.</b> Biggest discount at the root.","<b>buildHeap</b>: O(n). <b>extractMax</b>: removes the root and re-heapifies, O(log n)."],
["<b>Circular Queue (FIFO)</b> holds QR scans in 6 slots; the front wraps around.","<b>enqueue / dequeue</b>: O(1).","<b>Stack (LIFO)</b>: history. <b>push</b> on process, <b>pop</b> on undo.","Coins = bill ÷ 100 + deal% ÷ 10."]];
const $=i=>document.getElementById(i),E=s=>String(s).replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
const op=(l,s,any)=>(any?`<option value="-1">${any}</option>`:"")+l.map((x,i)=>`<option value="${i}"${i===s?" selected":""}>${x}</option>`).join("");
let ST=null,T=0,me=0,F={a:-1,o:-1,b:0,s:"r"},HL=null,LOG=["Welcome! Every action below runs on the Node.js backend and its steps appear here."],LIST=null;

async function api(opn,body={}){
 try{const r=await fetch(API+"/api/"+opn,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...body,me})});
  const j=await r.json();$("ban").hidden=true;if(j.error){LOG=[j.error];return j}
  ST=j.state;HL=j.hl||null;if(j.t&&j.t.length)LOG=j.t;if(j.list)LIST=j;return j}
 catch(e){$("ban").hidden=false;return null}}
async function act(opn,body){await api(opn,body);if(T===0)await api("filter",{...F});draw()}

const dlist=()=>ST.rs.map((r,i)=>`<span class="nd">#${r.id} ${E(r.name)}<small>${A[r.area]}</small><i onclick="act('remove',{id:${r.id}})">✕</i></span><b class="ar">${i<ST.rs.length-1?"⇄":"⇄"}</b>`).join("");
const lay=(n,d,o)=>{if(!n)return;lay(n.l,d+1,o);n.x=o.i++;n.y=d;lay(n.r,d+1,o)};
const io=n=>n?io(n.l).concat(n.name,io(n.r)):[];

function results(){if(!LIST)return"";return`<p class="mu">${LIST.list.length} match(es)</p>`+LIST.list.map(r=>`<div class="c rs"><div><b>${E(r.name)}</b><br><span class="mu">${A[r.area]} · ${E(r.cu)} · ${O[r.occ]}</span><br>Rs ${r.budget} · ⭐ ${r.rating} · <b class="ac">${r.deal}% off</b> · ${r.km} km away</div><button onclick="act('remove',{id:${r.id}})" aria-label="Remove restaurant">✕</button></div>`).join("")}

const V=[
()=>`<div class="c g2"><select onchange="F.a=+this.value;act('filter',F)">${op(A,F.a,"Any area")}</select><select onchange="F.o=+this.value;act('filter',F)">${op(O,F.o,"Any occasion")}</select>
<input type="number" min="0" placeholder="Max budget (0 = any)" value="${F.b||""}" onchange="F.b=+this.value;act('filter',F)">
<select onchange="F.s=this.value;act('filter',F)"><option value="r"${F.s==="r"?" selected":""}>Rating (Merge Sort)</option><option value="b"${F.s==="b"?" selected":""}>Budget (Quick Sort)</option><option value="d"${F.s==="d"?" selected":""}>Distance (Bubble Sort)</option></select></div>
<details class="c"><summary><b>➕ Add a restaurant</b></summary><div class="g2" style="margin-top:8px"><input id="ns" placeholder="Name"><select id="as">${op(A,0)}</select><input id="cu" placeholder="Cuisine"><select id="os">${op(O,0)}</select><input id="bu" type="number" min="0" placeholder="Budget Rs"><input id="ra" type="number" min="0" max="5" step="0.1" placeholder="Rating 0–5"><input id="de" type="number" min="0" max="100" placeholder="Deal %"><button onclick="act('add',{name:$('ns').value.trim(),area:$('as').value,cu:$('cu').value.trim(),occ:$('os').value,budget:$('bu').value,rating:$('ra').value,deal:$('de').value})">Add</button></div></details>${results()}`,
()=>`<div class="c sc">${dlist()}<span class="nd nl">null</span></div><p class="mu">head ⇄ … ⇄ tail · ${ST.restaurants} nodes</p>`,
()=>`<div class="row"><input id="hid" type="number" placeholder="Restaurant ID"><button onclick="act('hash',{id:$('hid').value})">Search</button></div><p class="mu">Table size ${ST.hash.size} · ${ST.hash.n} keys · load factor ${(ST.hash.n/ST.hash.size).toFixed(2)}</p>`+
 ST.hash.b.map((c,i)=>`<div class="c bk${HL&&HL.b===i?" hlt":""}"><b>${i}</b>${c.map(r=>`<span class="ch${HL&&HL.id===r.id?" hlt":""}">#${r.id} ${E(r.name)}</span>`).join("")||'<span class="mu">empty</span>'}</div>`).join(""),
()=>{const o={i:0},root=ST.tree;lay(root,0,o);let md=0,s1="",s2="";const p=HL&&HL.p||[];
 const w=n=>{if(!n)return;md=Math.max(md,n.y);const x=n.x*58+30,y=n.y*66+28;for(const c of[n.l,n.r])if(c)s1+=`<line x1="${x}" y1="${y}" x2="${c.x*58+30}" y2="${c.y*66+28}"/>`;
  s2+=`<g class="${p.includes(n.id)?"hn":""}"><circle cx="${x}" cy="${y}" r="20"/><text class="t" x="${x}" y="${y+4}">${n.id}</text><text class="s" x="${x}" y="${y+34}">${E(n.name.slice(0,9))}</text></g>`;w(n.l);w(n.r)};w(root);
 return`<div class="row"><input id="bn" placeholder="Restaurant name"><button onclick="act('name',{name:$('bn').value})">Search</button></div><div class="c sc"><svg width="${o.i*58+10}" height="${(md+1)*66+10}">${s1}${s2}</svg></div><div class="c"><b>In-order (A–Z):</b><br>${io(root).map(E).join(" · ")}</div>`},
()=>{const g=ST.g,pe=new Set();g.pv.forEach((q,i)=>{if(q>=0)pe.add(Math.min(q,i)+"-"+Math.max(q,i))});
 const pth=i=>{const a=[];for(let x=i;x>=0;x=g.pv[x])a.unshift(A[x]);return a.join(" → ")};
 const es=R.map(([a,b,w])=>`<line class="${pe.has(a+"-"+b)?"on":""}" x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}"/><text class="w" x="${(P[a][0]+P[b][0])/2}" y="${(P[a][1]+P[b][1])/2-4}">${w}</text>`).join("");
 const ns=A.map((n,i)=>`<g class="${i===me?"me":""}" onclick="me=${i};$('me').value=${i};act('state')"><circle cx="${P[i][0]}" cy="${P[i][1]}" r="19"/><text class="t" x="${P[i][0]}" y="${P[i][1]+4}">${g.d[i]}</text><text class="s" x="${P[i][0]}" y="${P[i][1]+32}">${n}</text></g>`).join("");
 return`<div class="c"><svg viewBox="0 0 300 250" style="width:100%;max-width:520px;display:block;margin:auto">${es}${ns}</svg></div>`+
 A.map((n,i)=>`<div class="c">${pth(i)} · <b>${g.d[i]} km</b></div>`).join("")+
 `<div class="c"><b>BFS from ${A[me]}:</b> ${g.bfs.map(i=>A[i]).join(" → ")}<br><b>DFS from ${A[me]}:</b> ${g.dfs.map(i=>A[i]).join(" → ")}<br><b>Prim MST (${g.prim.tot} km total):</b> ${g.prim.e.map(([a,b,w])=>A[a]+"–"+A[b]+" ("+w+")").join(", ")}</div>`},
()=>{let h="";for(let l=0;2**l-1<ST.heap.length;l++){const s=2**l-1;h+=`<div class="hr">${ST.heap.slice(s,s+2**l).map((r,j)=>`<span class="ch${s+j===0?" hlt":""}">${E(r.name.slice(0,10))}<br><b>${r.deal}%</b></span>`).join("")}</div>`}
 return`<div class="c sc">${h||'<span class="mu">Heap is empty</span>'}</div><div class="row"><button onclick="act('extract')">Extract max</button><button onclick="act('rebuild')">Rebuild heap</button></div><div class="c"><b>Top deals served:</b><br>${ST.srv.map((r,i)=>`${i+1}. ${E(r.name)} <b class="ac">${r.deal}%</b>`).join("<br>")||'<span class="mu">Extracted deals appear here</span>'}</div>`},
()=>{const slots=Array.from({length:ST.cap},(_,i)=>ST.q[i]?`<span class="slot f">${i===0?"FRONT<br>":""}${E(ST.q[i].name)}<br>Rs ${ST.q[i].bill}</span>`:'<span class="slot mu">empty</span>').join("");
 return`<div class="row"><select id="qr">${ST.rs.map(r=>`<option value="${r.id}">${E(r.name)}</option>`).join("")}</select><input id="bl" type="number" min="1" placeholder="Bill Rs"><button onclick="act('scan',{id:$('qr').value,bill:$('bl').value})">Scan QR</button></div>
<h3>Circular queue (${ST.q.length}/${ST.cap} slots used)</h3><div class="c sc">${slots}</div>
<div class="row"><button onclick="act('process')">Process next (dequeue)</button><button onclick="act('undo')">Undo last (pop)</button></div>
<h3>History stack (top first)</h3>`+(ST.s.map((t,i)=>`<div class="c${i===ST.s.length-1?" hlt":""}">${i===ST.s.length-1?"TOP · ":""}${E(t.name)} · Rs ${t.bill} · <b>+${t.coins}</b> coins</div>`).reverse().join("")||'<p class="mu">empty</p>')}];

function draw(){if(!ST)return;
 $("nv").innerHTML=TABS.map((t,i)=>`<button class="${i===T?"on":""}" onclick="T=${i};HL=null;go()">${t}</button>`).join("");
 $("coin").textContent=ST.coins;$("me").value=me;
 $("mn").innerHTML=`<div class="c nt">${EX[T][0]}<ul>${EX[T].slice(1).map(x=>"<li>"+x+"</li>").join("")}</ul></div>`+V[T]();
 $("lg").innerHTML=LOG.map(x=>"<div>"+E(x)+"</div>").join("")}
async function go(){await api("state");if(T===0)await api("filter",{...F});draw()}
$("me").innerHTML=op(A,0);$("me").onchange=function(){me=+this.value;go()};
go();
