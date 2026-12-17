"use strict";
// Every data structure below is written by hand (no library containers doing the work).
const ROADS=[[0,1,8],[0,2,12],[0,4,10],[1,2,7],[1,3,6],[2,3,5],[2,4,14],[2,5,6],[3,5,4]];

// Doubly linked list with tail pointer: add O(1), remove O(n)
class DNode{constructor(d){this.d=d;this.next=null;this.prev=null}}
class DList{constructor(){this.head=null;this.tail=null;this.n=0}
 add(d){const x=new DNode(d);if(!this.tail)this.head=this.tail=x;else{x.prev=this.tail;this.tail.next=x;this.tail=x}this.n++}
 remove(id){let c=this.head;while(c&&c.d.id!==id)c=c.next;if(!c)return;
  if(c.prev)c.prev.next=c.next;else this.head=c.next;if(c.next)c.next.prev=c.prev;else this.tail=c.prev;this.n--}
 arr(){const a=[];for(let t=this.head;t;t=t.next)a.push(t.d);return a}}

// Hash table: chaining + rehashing when load factor > 0.75
class Hash{constructor(){this.size=5;this.n=0;this.b=Array.from({length:5},()=>[])}
 f(k,s=this.size){return((k%s)+s)%s}
 put(d){this.b[this.f(d.id)].push(d);this.n++;return this.n/this.size>0.75?this.rehash():null}
 rehash(){const old=this.b.flat();this.size=this.size*2+1;this.b=Array.from({length:this.size},()=>[]);for(const d of old)this.b[this.f(d.id)].push(d);return"Rehash: load factor too high, table grew to "+this.size+" buckets"}
 get(id){const i=this.f(id);let k=0;for(const d of this.b[i]){k++;if(d.id===id)return{d,i,k}}return{d:null,i,k}}
 del(id){const c=this.b[this.f(id)],j=c.findIndex(d=>d.id===id);if(j>=0){c.splice(j,1);this.n--}}}

// AVL tree (self-balancing BST) keyed by lowercase name
const kk=d=>d.name.toLowerCase(),h=n=>n?n.h:0,upd=n=>{n.h=1+Math.max(h(n.l),h(n.r))},bf=n=>h(n.l)-h(n.r);
function rotR(y){const x=y.l;y.l=x.r;x.r=y;upd(y);upd(x);return x}
function rotL(x){const y=x.r;x.r=y.l;y.l=x;upd(x);upd(y);return y}
function bal(n,log){upd(n);const b=bf(n);
 if(b>1){if(bf(n.l)<0)n.l=rotL(n.l);log.push("AVL rotation (right) at "+n.d.name);return rotR(n)}
 if(b<-1){if(bf(n.r)>0)n.r=rotR(n.r);log.push("AVL rotation (left) at "+n.d.name);return rotL(n)}
 return n}
function ins(n,d,log){if(!n)return{d,l:null,r:null,h:1};if(kk(d)<kk(n.d))n.l=ins(n.l,d,log);else n.r=ins(n.r,d,log);return bal(n,log)}
function del(n,k,id,log){if(!n)return null;
 if(k<kk(n.d))n.l=del(n.l,k,id,log);else if(k>kk(n.d))n.r=del(n.r,k,id,log);else if(n.d.id!==id)n.r=del(n.r,k,id,log);
 else{if(!n.l)return n.r;if(!n.r)return n.l;let s=n.r;while(s.l)s=s.l;n.d=s.d;n.r=del(n.r,kk(s.d),s.d.id,log)}
 return bal(n,log)}
function path(n,k){const p=[];while(n){p.push(n.d.id);if(k===kk(n.d))return{p,f:1};n=k<kk(n.d)?n.l:n.r}return{p,f:0}}
const ser=n=>n?{id:n.d.id,name:n.d.name,l:ser(n.l),r:ser(n.r)}:null;

// Sorting
function msort(a){if(a.length<2)return a;const m=a.length>>1,l=msort(a.slice(0,m)),r=msort(a.slice(m)),o=[];let i=0,j=0;
 while(i<l.length&&j<r.length)o.push(l[i].rating>=r[j].rating?l[i++]:r[j++]);return o.concat(l.slice(i),r.slice(j))}
function qsort(a,l=0,r=a.length-1){if(l>=r)return a;const p=a[r].budget;let i=l-1;
 for(let j=l;j<r;j++){if(a[j].budget<=p){i++;[a[i],a[j]]=[a[j],a[i]]}}
 [a[i+1],a[r]]=[a[r],a[i+1]];qsort(a,l,i);qsort(a,i+2,r);return a}
function bsort(a,D){for(let i=0;i<a.length-1;i++)for(let j=0;j<a.length-i-1;j++){if(D[a[j].area]>D[a[j+1].area])[a[j],a[j+1]]=[a[j+1],a[j]]}return a}
// Binary search on a budget-sorted array: how many restaurants cost <= x
function within(a,x){let lo=0,hi=a.length,s=0;while(lo<hi){s++;const m=(lo+hi)>>1;if(a[m].budget<=x)lo=m+1;else hi=m}return{c:lo,s}}

// Graph: Dijkstra, BFS, DFS, Prim
const adj=()=>{const g=Array.from({length:6},()=>[]);for(const[a,b,w]of ROADS){g[a].push([b,w]);g[b].push([a,w])}return g};
function dij(s){const g=adj(),d=Array(6).fill(1e9),pv=Array(6).fill(-1),v=Array(6).fill(0);d[s]=0;
 for(let c=0;c<6;c++){let u=-1;for(let i=0;i<6;i++)if(!v[i]&&(u<0||d[i]<d[u]))u=i;if(u<0||d[u]>=1e9)break;v[u]=1;
  for(const[x,w]of g[u])if(!v[x]&&d[u]+w<d[x]){d[x]=d[u]+w;pv[x]=u}}return{d,pv}}
function bfs(s){const g=adj(),seen=Array(6).fill(0),q=[s];seen[s]=1;for(let i=0;i<q.length;i++)for(const[v]of g[q[i]])if(!seen[v]){seen[v]=1;q.push(v)}return q}
function dfs(s){const g=adj(),seen=Array(6).fill(0),o=[];(function go(u){seen[u]=1;o.push(u);for(const[v]of g[u])if(!seen[v])go(v)})(s);return o}
function prim(){const g=adj(),inT=Array(6).fill(0),e=[];let tot=0;inT[0]=1;
 for(let k=1;k<6;k++){let b=null;for(let u=0;u<6;u++)if(inT[u])for(const[v,w]of g[u])if(!inT[v]&&(!b||w<b[2]))b=[u,v,w];inT[b[1]]=1;e.push(b);tot+=b[2]}return{e,tot}}
const graph=s=>({...dij(s),bfs:bfs(s),dfs:dfs(s),prim:prim()});

// Max heap by deal %
function hd(a,n,i){for(;;){const l=2*i+1,r=l+1;let b=i;if(l<n&&a[l].deal>a[b].deal)b=l;if(r<n&&a[r].deal>a[b].deal)b=r;if(b===i)return;[a[i],a[b]]=[a[b],a[i]];i=b}}
function buildHeap(a){for(let i=(a.length>>1)-1;i>=0;i--)hd(a,a.length,i);return a}
function extractMax(a){const t=a[0];a[0]=a[a.length-1];a.pop();hd(a,a.length,0);return t}

// Circular queue (fixed capacity) for QR scans
class CQ{constructor(c=6){this.a=Array(c);this.f=0;this.n=0;this.c=c}
 enq(x){if(this.n===this.c)return false;this.a[(this.f+this.n)%this.c]=x;this.n++;return true}
 deq(){if(!this.n)return null;const x=this.a[this.f];this.f=(this.f+1)%this.c;this.n--;return x}
 arr(){return Array.from({length:this.n},(_,i)=>this.a[(this.f+i)%this.c])}}

module.exports={DList,Hash,CQ,ins,del,path,ser,msort,qsort,bsort,within,graph,dij,buildHeap,extractMax,kk};
