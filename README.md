# Zaiqa Go: Restaurant Discovery & Rewards System

**Course project:** Data Structures and Algorithms (C++ and JavaScript)
**Tagline:** Dhoondo, khao, kamao!

## Group Members

| # | Name | Roll No. |
|---|---|---|
| 1 | Abdullah Tariq | 70181255 |
| 2 | Zoha Rashid | 70182584 |
| 3 | Eman Fatima | 70181027 |

## What the project does

Zaiqa Go helps users pick a restaurant. They filter by area, budget and occasion, see the nearest and best-rated places, find the biggest deals, and earn coins by scanning a QR code at partner restaurants. It is built as a **C++ console app** and as a **website** (Node.js backend + HTML/CSS/JS frontend) that draws each data structure live and explains every step.

All data structures are implemented by hand, with no library containers.

## Data structures and algorithms

| Structure / algorithm | Used for |
|---|---|
| Linked list (singly in C++, doubly in web) | Restaurant master list |
| Hash table (chaining, rehashing in web) | Search by ID |
| BST (C++), AVL tree (web) | Search by name, A-Z list |
| Merge, quick, bubble sort | Sort by rating, budget, distance |
| Binary search | Restaurants within a budget |
| Graph: Dijkstra, BFS, DFS, Prim | Distances, reachable areas, cheapest roads |
| Max heap | Top deals |
| Queue (circular in web) | QR scans |
| Stack | Coin history, undo |

## Folder structure

```
cpp/    ZaiqaGo.cpp, demo_input.txt     C++ console application
web/    server.js, ds.js, public/       Website (backend + frontend)
demo/   demo.js, DEMO_VIDEO.md          Demo code and demo video
```

## How to run

### C++ application
```
g++ -std=c++11 -o zaiqa cpp/ZaiqaGo.cpp
./zaiqa
```
Run the ready-made demo input: `./zaiqa < cpp/demo_input.txt`

### Website
1. Install Node.js (LTS). No `npm install` is needed.
2. `node web/server.js`
3. Open http://localhost:3000

### Demo code (no server needed)
```
node demo/demo.js
```
It prints every data structure working: list, hash with rehash, AVL tree, three sorts, binary search, Dijkstra/BFS/DFS/Prim, heap, circular queue and stack.

## Demo video

See `demo/DEMO_VIDEO.md` for the video link.
