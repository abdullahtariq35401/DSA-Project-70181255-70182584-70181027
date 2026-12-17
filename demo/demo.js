// Demo code: shows every data structure working, no server needed.  Run: node demo/demo.js
const ds=require("../web/ds");
const names=[["Lahori Tikka House",1,1200,4.5,15],["Burger Hub",2,800,4.2,20],["Pasta Pearl",0,2500,4.7,10],["Chai Wala Cafe",3,600,4.0,25],["BBQ Tonight",4,1800,4.4,12],["Sweet Tooth Bakery",5,900,4.3,30],["Dastarkhwan",1,1500,4.6,18],["Sushi Sakura",0,3000,4.8,8]];
const L=new ds.DList(),H=new ds.Hash(),log=[];let root=null,id=1;
const all=names.map(([name,area,budget,rating,deal])=>({id:id++,name,area,budget,rating,deal}));
console.log("1. Doubly linked list + hash table (rehash) + AVL tree");
for(const r of all){L.add(r);const m=H.put(r);if(m)console.log("   "+m);root=ds.ins(root,r,log)}
console.log("   list order  :",L.arr().map(r=>r.id).join(" <-> "));
console.log("   AVL rotations:",log.length,"| hash size:",H.size);
const f=H.get(7);console.log("   hash get(7) :",f.d.name,"(bucket "+f.i+", "+f.k+" comparison)");
const p=ds.path(root,"dastarkhwan");console.log("   AVL search  : visited",p.p.length,"nodes, found =",!!p.f);
console.log("2. Sorting");
console.log("   merge sort (rating)  :",ds.msort(all.slice()).map(r=>r.name).join(", "));
const byB=ds.qsort(all.slice());console.log("   quick sort (budget)  :",byB.map(r=>r.budget).join(", "));
const D=ds.dij(0).d;console.log("   bubble sort (distance from DHA):",ds.bsort(all.slice(),D).map(r=>r.name+"("+D[r.area]+"km)").join(", "));
const w=ds.within(byB,1500);console.log("   binary search: "+w.c+" restaurants within Rs 1500 in "+w.s+" steps");
console.log("3. Graph from DHA");
const A=["DHA","Gulberg","Johar Town","Model Town","Bahria Town","Iqbal Town"],g=ds.graph(0);
console.log("   Dijkstra km:",A.map((a,i)=>a+"="+g.d[i]).join(", "));
console.log("   BFS:",g.bfs.map(i=>A[i]).join(" -> "));console.log("   DFS:",g.dfs.map(i=>A[i]).join(" -> "));
console.log("   Prim MST total:",g.prim.tot,"km");
console.log("4. Max heap: top 3 deals");
const hp=ds.buildHeap(all.slice());for(let i=0;i<3;i++){const t=ds.extractMax(hp);console.log("   "+t.name+" "+t.deal+"%")}
console.log("5. Circular queue + stack");
const q=new ds.CQ(3),S=[];for(const b of[950,2000,400,700])console.log("   enqueue Rs",b,q.enq(b)?"ok":"FULL (circular queue capacity 3)");
while(q.n){const b=q.deq();S.push(b);console.log("   dequeue Rs",b,"-> push on stack")}
console.log("   undo (pop): Rs",S.pop());
