"use strict";
// Zaiqa Go backend: plain Node.js, no npm install needed. Run: node server.js
const http=require("http"),fs=require("fs"),path=require("path"),ds=require("./ds");
const PORT=process.env.PORT||3000,DATA=path.join(__dirname,"data.json"),PUB=path.join(__dirname,"public");
const SEED=[["Lahori Tikka House",1,"Desi",0,1200,4.5,15],["Burger Hub",2,"Fast Food",2,800,4.2,20],["Pasta Pearl",0,"Italian",1,2500,4.7,10],["Chai Wala Cafe",3,"Cafe",2,600,4.0,25],["BBQ Tonight",4,"BBQ",0,1800,4.4,12],["Sweet Tooth Bakery",5,"Bakery",3,900,4.3,30],["Dastarkhwan",1,"Desi",3,1500,4.6,18],["Sushi Sakura",0,"Japanese",1,3000,4.8,8],["Karachi Biryani Point",2,"Desi",0,700,4.1,22],["Pizza Piazza",3,"Italian",2,1100,4.3,16]];
let L,H,root,Q,S,coins,nid,HP,srv;

function init(){L=new ds.DList();H=new ds.Hash();root=null;Q=new ds.CQ();S=[];coins=0;nid=1;srv=[]}
function addR(n,a,c,o,b,r,d,id){const x={id:id||nid++,name:n,area:a,cu:c,occ:o,budget:b,rating:r,deal:d},log=[];
 nid=Math.max(nid,x.id+1);L.add(x);const rh=H.put(x);if(rh)log.push(rh);root=ds.ins(root,x,log);return log}
const rebuild=()=>{HP=ds.buildHeap(L.arr().slice());srv=[]};
function load(){init();try{const j=JSON.parse(fs.readFileSync(DATA,"utf8"));j.rs.forEach(r=>addR(r.name,r.area,r.cu,r.occ,r.budget,r.rating,r.deal,r.id));nid=j.nid;coins=j.coins;j.Q.forEach(q=>Q.enq(q));S=j.S}
 catch(e){SEED.forEach(r=>addR(...r))}rebuild()}
const save=()=>fs.writeFileSync(DATA,JSON.stringify({rs:L.arr(),nid,coins,Q:Q.arr(),S}));

const snap=me=>({rs:L.arr(),hash:{size:H.size,n:H.n,b:H.b.map(c=>c.map(d=>({id:d.id,name:d.name})))},tree:ds.ser(root),
 heap:HP.map(d=>({name:d.name,deal:d.deal})),srv,g:ds.graph(me),q:Q.arr(),cap:Q.c,s:S,coins,restaurants:L.n});
const areas=["DHA","Gulberg","Johar Town","Model Town","Bahria Town","Iqbal Town"];

// Each operation returns {t: explanation steps, hl: highlight info}
const OPS={
 state:()=>({t:[]}),
 add:b=>{const r=+b.rating,bu=+b.budget,d=+b.deal;if(!b.name||!(bu>=0)||!(r>=0&&r<=5)||!(d>=0&&d<=100))return{t:["Invalid input, restaurant not added"]};
  const log=addR(b.name,+b.area,b.cu||"Mixed",+b.occ,bu,r,d);rebuild();
  return{t:["Linked List: new node added at the tail in O(1) (tail pointer)","Hash Table: stored in bucket id % "+H.size,"AVL Tree: inserted by name, O(log n)",...log]}},
 remove:b=>{const x=L.arr().find(r=>r.id===+b.id);if(!x)return{t:["No restaurant with that ID"]};
  const log=[];root=ds.del(root,ds.kk(x),x.id,log);H.del(x.id);L.remove(x.id);rebuild();
  return{t:["Removed "+x.name+" from AVL tree, hash table and linked list",...log]}},
 hash:b=>{const id=+b.id,r=H.get(id);return{t:["hash("+id+") = "+id+" % "+H.size+" = "+r.i+" → bucket "+r.i+" → "+r.k+" comparison(s) → "+(r.d?"found "+r.d.name:"not found")],hl:{b:r.i,id:r.d?id:-1}}},
 name:b=>{const r=ds.path(root,String(b.name||"").trim().toLowerCase());return{t:["AVL search visited "+r.p.length+" node(s) from the root → "+(r.f?"found":"not found")+" (O(log n), tree height stays small)"],hl:{p:r.p}}},
 filter:b=>{const D=ds.dij(+b.me||0).d;let a=L.arr().filter(r=>(b.a<0||r.area===+b.a)&&(b.o<0||r.occ===+b.o)&&(!+b.b||r.budget<=+b.b)),nm;
  if(b.s==="b"){a=ds.qsort(a);nm="Quick Sort by budget, O(n log n) average"}else if(b.s==="d"){a=ds.bsort(a,D);nm="Bubble Sort by distance, O(n²)"}else{a=ds.msort(a);nm="Merge Sort by rating, O(n log n)"}
  const w=ds.within(ds.qsort(L.arr().slice()),+b.b||1e9);
  return{t:["Filtered "+a.length+" restaurant(s), sorted with "+nm,"Binary search on budget-sorted list: "+w.c+" restaurant(s) within budget, found in "+w.s+" step(s)"],list:a.map(r=>({...r,km:D[r.area]}))}},
 scan:b=>{const r=L.arr().find(x=>x.id===+b.id),bill=+b.bill;if(!r||!(bill>0))return{t:["Invalid scan"]};
  return{t:Q.enq({name:r.name,bill,deal:r.deal})?["Scan queued in the circular queue (FIFO), O(1)"]:["Queue is full ("+Q.c+" slots). Process a scan first"]}},
 process:()=>{const q=Q.deq();if(!q)return{t:["No pending scans"]};const c=Math.floor(q.bill/100)+Math.floor(q.deal/10);coins+=c;S.push({name:q.name,bill:q.bill,coins:c});
  return{t:["Dequeued oldest scan, pushed on history stack: +"+c+" coins (bill÷100 + deal%÷10)"]}},
 undo:()=>{const t=S.pop();if(!t)return{t:["Nothing to undo"]};coins-=t.coins;return{t:["Popped top of stack, removed "+t.coins+" coins"]}},
 extract:()=>{if(!HP.length)return{t:["Heap is empty"]};const t=ds.extractMax(HP);srv.push({name:t.name,deal:t.deal});return{t:["Extract-max: "+t.name+" ("+t.deal+"%) taken from the root, heap re-balanced in O(log n)"]}},
 rebuild:()=>{rebuild();return{t:["Heap rebuilt from all restaurants in O(n)"]}}};

const MIME={".html":"text/html",".css":"text/css",".js":"text/javascript"};
http.createServer((req,res)=>{
 const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"Content-Type","Access-Control-Allow-Methods":"POST,GET,OPTIONS"};
 if(req.method==="OPTIONS"){res.writeHead(204,cors);return res.end()}
 if(req.method==="POST"&&req.url.startsWith("/api/")){let body="";req.on("data",c=>body+=c);req.on("end",()=>{
  try{const op=req.url.slice(5),b=body?JSON.parse(body):{};if(!OPS[op])throw new Error("Unknown operation");
   const out=OPS[op](b);if(op!=="state"&&op!=="filter")save();
   res.writeHead(200,{...cors,"Content-Type":"application/json"});res.end(JSON.stringify({...out,state:snap(+b.me||0)}))}
  catch(e){res.writeHead(400,{...cors,"Content-Type":"application/json"});res.end(JSON.stringify({error:e.message}))}});return}
 let f=path.join(PUB,req.url==="/"?"index.html":decodeURIComponent(req.url.split("?")[0]));
 if(!f.startsWith(PUB)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);return res.end("Not found")}
 res.writeHead(200,{"Content-Type":MIME[path.extname(f)]||"text/plain"});fs.createReadStream(f).pipe(res);
}).listen(PORT,()=>{load();console.log("Zaiqa Go running → open http://localhost:"+PORT)});
