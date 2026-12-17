/*
 * ZAIQA GO - Restaurant Discovery, Deals & Rewards (Console App)
 * Data Structures Semester Project (C++)
 * Group  : Abdullah Tariq (70181255), Zoha Rashid (70182584), Eman Fatima (70181027)
 * Tagline: Dhoondo, khao, kamao!
 *
 * Data Structures used (all implemented manually, no STL containers):
 *   1. Singly Linked List  -> master list of partner restaurants
 *   2. Hash Table (chain)  -> fast search by restaurant ID
 *   3. Binary Search Tree  -> search by name + alphabetical listing
 *   4. Merge Sort          -> sort filter results by rating
 *   5. Quick Sort          -> sort filter results by budget
 *   6. Bubble Sort         -> sort nearby restaurants by distance
 *   7. Graph + Dijkstra    -> shortest distance between city areas
 *   8. Max Heap            -> top deals first (priority queue)
 *   9. Queue (FIFO)        -> QR scan requests processed in order
 *  10. Stack (LIFO)        -> coin history + undo last transaction
 */
#include <iostream>
#include <string>
#include <iomanip>
#include <cstdlib>
#include <cctype>
#include <utility>
using namespace std;

const int INF = 1000000;
const int NA = 6;   // number of areas (graph vertices)
const int NO = 4;   // number of occasions
const string AREAS[NA] = {"DHA", "Gulberg", "Johar Town", "Model Town", "Bahria Town", "Iqbal Town"};
const string OCC[NO] = {"Family", "Date", "Friends", "Birthday"};

// ---------------------------------------------------------------- helpers
string toLower(string s) {
    for (size_t i = 0; i < s.size(); i++) s[i] = (char)tolower((unsigned char)s[i]);
    return s;
}

string readLine(const string& prompt) {
    cout << prompt;
    string s;
    if (!getline(cin, s)) { cout << "\nBye!\n"; exit(0); }
    return s;
}

int readInt(const string& prompt) {
    while (true) {
        string s = readLine(prompt);
        try {
            size_t pos;
            int x = stoi(s, &pos);
            if (pos == s.size()) return x;
        } catch (...) {}
        cout << "Invalid number, try again.\n";
    }
}

double readDouble(const string& prompt) {
    while (true) {
        string s = readLine(prompt);
        try {
            size_t pos;
            double x = stod(s, &pos);
            if (pos == s.size()) return x;
        } catch (...) {}
        cout << "Invalid number, try again.\n";
    }
}

// ------------------------------------------------------------- restaurant
struct Restaurant {
    int id;
    string name;
    int areaIdx;
    string cuisine;
    int occIdx;
    int budget;     // per person, in Rs
    double rating;  // out of 5
    int deal;       // discount %
};

void printHeader(bool withDist = false) {
    cout << left << setw(5) << "ID" << setw(22) << "Name" << setw(13) << "Area"
         << setw(11) << "Cuisine" << setw(10) << "Occasion" << setw(8) << "Budget"
         << setw(8) << "Rating" << setw(7) << "Deal";
    if (withDist) cout << "Dist(km)";
    cout << "\n" << string(withDist ? 92 : 84, '-') << "\n";
}

void printRow(const Restaurant* r, int dist = -1) {
    cout << left << setw(5) << r->id << setw(22) << r->name << setw(13) << AREAS[r->areaIdx]
         << setw(11) << r->cuisine << setw(10) << OCC[r->occIdx] << setw(8) << r->budget
         << setw(8) << fixed << setprecision(1) << r->rating << setw(7) << (to_string(r->deal) + "%");
    if (dist >= 0) cout << dist;
    cout << "\n";
}

// ============================================================ 1. LINKED LIST
struct ListNode {
    Restaurant data;
    ListNode* next;
};

class RestaurantList {
public:
    ListNode* head;
    int count;
    RestaurantList() : head(nullptr), count(0) {}
    ~RestaurantList() {
        while (head) { ListNode* t = head; head = head->next; delete t; }
    }
    Restaurant* add(const Restaurant& r) {          // insert at tail, O(n)
        ListNode* n = new ListNode{r, nullptr};
        if (!head) head = n;
        else { ListNode* t = head; while (t->next) t = t->next; t->next = n; }
        count++;
        return &n->data;
    }
    bool remove(int id) {                            // delete by id, O(n)
        ListNode *cur = head, *prev = nullptr;
        while (cur && cur->data.id != id) { prev = cur; cur = cur->next; }
        if (!cur) return false;
        if (prev) prev->next = cur->next; else head = cur->next;
        delete cur;
        count--;
        return true;
    }
    void displayAll() {
        if (!head) { cout << "No restaurants yet.\n"; return; }
        printHeader();
        for (ListNode* t = head; t; t = t->next) printRow(&t->data);
    }
};

// ============================================================ 2. HASH TABLE
struct HashNode {
    int key;
    Restaurant* ptr;
    HashNode* next;
};

class HashTable {                                    // separate chaining
    static const int SIZE = 11;
    HashNode* table[SIZE];
    int hashFn(int k) { return ((k % SIZE) + SIZE) % SIZE; }   // safe for negative IDs too
public:
    HashTable() { for (int i = 0; i < SIZE; i++) table[i] = nullptr; }
    ~HashTable() {
        for (int i = 0; i < SIZE; i++)
            while (table[i]) { HashNode* t = table[i]; table[i] = t->next; delete t; }
    }
    void insert(Restaurant* r) {                     // O(1)
        int i = hashFn(r->id);
        table[i] = new HashNode{r->id, r, table[i]};
    }
    Restaurant* search(int id) {                     // O(1) average
        for (HashNode* t = table[hashFn(id)]; t; t = t->next)
            if (t->key == id) return t->ptr;
        return nullptr;
    }
    bool remove(int id) {
        int i = hashFn(id);
        HashNode *cur = table[i], *prev = nullptr;
        while (cur && cur->key != id) { prev = cur; cur = cur->next; }
        if (!cur) return false;
        if (prev) prev->next = cur->next; else table[i] = cur->next;
        delete cur;
        return true;
    }
};

// ================================================================== 3. BST
struct BSTNode {
    string key;                                      // lowercase name
    Restaurant* ptr;
    BSTNode *left, *right;
};

class BST {
    BSTNode* root;
    BSTNode* insertRec(BSTNode* n, Restaurant* r) {
        if (!n) return new BSTNode{toLower(r->name), r, nullptr, nullptr};
        if (toLower(r->name) < n->key) n->left = insertRec(n->left, r);
        else n->right = insertRec(n->right, r);
        return n;
    }
    BSTNode* minNode(BSTNode* n) { while (n->left) n = n->left; return n; }
    BSTNode* removeRec(BSTNode* n, const string& key, int id) {
        if (!n) return nullptr;
        if (key < n->key) n->left = removeRec(n->left, key, id);
        else if (key > n->key) n->right = removeRec(n->right, key, id);
        else if (n->ptr->id != id) n->right = removeRec(n->right, key, id); // duplicate name
        else {
            if (!n->left) { BSTNode* t = n->right; delete n; return t; }
            if (!n->right) { BSTNode* t = n->left; delete n; return t; }
            BSTNode* s = minNode(n->right);          // inorder successor
            n->key = s->key;
            n->ptr = s->ptr;
            n->right = removeRec(n->right, s->key, s->ptr->id);
        }
        return n;
    }
    void inorderRec(BSTNode* n) {
        if (!n) return;
        inorderRec(n->left);
        printRow(n->ptr);
        inorderRec(n->right);
    }
    void destroy(BSTNode* n) {
        if (!n) return;
        destroy(n->left);
        destroy(n->right);
        delete n;
    }
public:
    BST() : root(nullptr) {}
    ~BST() { destroy(root); }
    void insert(Restaurant* r) { root = insertRec(root, r); }
    void remove(const string& key, int id) { root = removeRec(root, key, id); }
    Restaurant* search(const string& key) {          // O(log n) average
        BSTNode* t = root;
        while (t) {
            if (key == t->key) return t->ptr;
            t = (key < t->key) ? t->left : t->right;
        }
        return nullptr;
    }
    void inorder() {
        if (!root) { cout << "No restaurants yet.\n"; return; }
        printHeader();
        inorderRec(root);
    }
};

// ======================================================== 4-6. SORTING
// Merge sort: rating, high to low  -> O(n log n)
void mergeArr(Restaurant** a, Restaurant** tmp, int l, int m, int r) {
    int i = l, j = m + 1, k = l;
    while (i <= m && j <= r) tmp[k++] = (a[i]->rating >= a[j]->rating) ? a[i++] : a[j++];
    while (i <= m) tmp[k++] = a[i++];
    while (j <= r) tmp[k++] = a[j++];
    for (k = l; k <= r; k++) a[k] = tmp[k];
}
void mergeSort(Restaurant** a, Restaurant** tmp, int l, int r) {
    if (l >= r) return;
    int m = (l + r) / 2;
    mergeSort(a, tmp, l, m);
    mergeSort(a, tmp, m + 1, r);
    mergeArr(a, tmp, l, m, r);
}

// Quick sort: budget, low to high  -> O(n log n) average
void quickSort(Restaurant** a, int l, int r) {
    if (l >= r) return;
    int pivot = a[r]->budget, i = l - 1;
    for (int j = l; j < r; j++)
        if (a[j]->budget <= pivot) { i++; swap(a[i], a[j]); }
    swap(a[i + 1], a[r]);
    quickSort(a, l, i);
    quickSort(a, i + 2, r);
}

// Bubble sort: distance, near to far -> O(n^2)
void bubbleSortByDist(Restaurant** a, int n, const int* dist) {
    for (int i = 0; i < n - 1; i++)
        for (int j = 0; j < n - i - 1; j++)
            if (dist[a[j]->areaIdx] > dist[a[j + 1]->areaIdx]) swap(a[j], a[j + 1]);
}

// ===================================================== 7. GRAPH + DIJKSTRA
int graph[NA][NA];   // adjacency matrix, distance in km (0 = no road)

void addRoad(int u, int v, int km) { graph[u][v] = graph[v][u] = km; }

void buildCityMap() {
    for (int i = 0; i < NA; i++) for (int j = 0; j < NA; j++) graph[i][j] = 0;
    addRoad(0, 1, 8);   // DHA - Gulberg
    addRoad(0, 2, 12);  // DHA - Johar Town
    addRoad(0, 4, 10);  // DHA - Bahria Town
    addRoad(1, 2, 7);   // Gulberg - Johar Town
    addRoad(1, 3, 6);   // Gulberg - Model Town
    addRoad(2, 3, 5);   // Johar Town - Model Town
    addRoad(2, 4, 14);  // Johar Town - Bahria Town
    addRoad(2, 5, 6);   // Johar Town - Iqbal Town
    addRoad(3, 5, 4);   // Model Town - Iqbal Town
}

void dijkstra(int src, int dist[]) {                 // O(V^2)
    bool visited[NA];
    for (int i = 0; i < NA; i++) { dist[i] = INF; visited[i] = false; }
    dist[src] = 0;
    for (int c = 0; c < NA; c++) {
        int u = -1;
        for (int i = 0; i < NA; i++)
            if (!visited[i] && (u == -1 || dist[i] < dist[u])) u = i;
        if (u == -1 || dist[u] == INF) break;
        visited[u] = true;
        for (int v = 0; v < NA; v++)
            if (graph[u][v] && !visited[v] && dist[u] + graph[u][v] < dist[v])
                dist[v] = dist[u] + graph[u][v];
    }
}

// ====================================================== 8. MAX HEAP (deals)
void heapifyDown(Restaurant** h, int n, int i) {
    while (true) {
        int l = 2 * i + 1, r = 2 * i + 2, big = i;
        if (l < n && h[l]->deal > h[big]->deal) big = l;
        if (r < n && h[r]->deal > h[big]->deal) big = r;
        if (big == i) break;
        swap(h[i], h[big]);
        i = big;
    }
}
void buildMaxHeap(Restaurant** h, int n) {           // O(n)
    for (int i = n / 2 - 1; i >= 0; i--) heapifyDown(h, n, i);
}

// ======================================================== 9. QUEUE (FIFO)
struct ScanRequest {
    int restId;
    string restName;
    int bill;
    int deal;
    ScanRequest* next;
};

class ScanQueue {
    ScanRequest *front, *rear;
public:
    int size;
    ScanQueue() : front(nullptr), rear(nullptr), size(0) {}
    ~ScanQueue() { while (!isEmpty()) delete dequeue(); }
    bool isEmpty() { return front == nullptr; }
    void enqueue(ScanRequest* s) {                   // O(1)
        s->next = nullptr;
        if (!rear) front = rear = s;
        else { rear->next = s; rear = s; }
        size++;
    }
    ScanRequest* dequeue() {                         // O(1), caller deletes
        if (!front) return nullptr;
        ScanRequest* t = front;
        front = front->next;
        if (!front) rear = nullptr;
        size--;
        return t;
    }
};

// ======================================================== 10. STACK (LIFO)
struct Transaction {
    string restName;
    int bill;
    int coins;
    Transaction* next;
};

class HistoryStack {
    Transaction* top;
public:
    HistoryStack() : top(nullptr) {}
    ~HistoryStack() { while (top) delete pop(); }
    void push(const string& name, int bill, int coins) {   // O(1)
        top = new Transaction{name, bill, coins, top};
    }
    Transaction* pop() {                                    // O(1), caller deletes
        if (!top) return nullptr;
        Transaction* t = top;
        top = top->next;
        return t;
    }
    void display() {
        if (!top) { cout << "No transactions yet.\n"; return; }
        cout << left << setw(24) << "Restaurant" << setw(10) << "Bill" << "Coins\n" << string(42, '-') << "\n";
        for (Transaction* t = top; t; t = t->next)
            cout << left << setw(24) << t->restName << setw(10) << t->bill << "+" << t->coins << "\n";
    }
};

// ================================================================= SYSTEM
class ZaiqaGo {
    RestaurantList list;
    HashTable hashTable;
    BST bst;
    ScanQueue scanQ;
    HistoryStack history;
    int nextId;
    int coins;
    int userArea;
    string userName;

    int chooseArea(bool allowAny) {
        for (int i = 0; i < NA; i++) cout << "  " << i + 1 << ". " << AREAS[i] << "\n";
        if (allowAny) cout << "  0. Any area\n";
        while (true) {
            int a = readInt("Choose area: ");
            if (a >= (allowAny ? 0 : 1) && a <= NA) return a;
            cout << "Invalid choice.\n";
        }
    }
    int chooseOccasion(bool allowAny) {
        for (int i = 0; i < NO; i++) cout << "  " << i + 1 << ". " << OCC[i] << "\n";
        if (allowAny) cout << "  0. Any occasion\n";
        while (true) {
            int o = readInt("Choose occasion: ");
            if (o >= (allowAny ? 0 : 1) && o <= NO) return o;
            cout << "Invalid choice.\n";
        }
    }

public:
    ZaiqaGo() : nextId(1), coins(0), userArea(0), userName("Guest") {}

    void addRestaurant(Restaurant r) {
        r.id = nextId++;
        Restaurant* p = list.add(r);   // one copy lives in the list ...
        hashTable.insert(p);           // ... hash table and BST only keep pointers
        bst.insert(p);
    }

    void seedData() {
        addRestaurant({0, "Lahori Tikka House", 1, "Desi", 0, 1200, 4.5, 15});
        addRestaurant({0, "Burger Hub", 2, "Fast Food", 2, 800, 4.2, 20});
        addRestaurant({0, "Pasta Pearl", 0, "Italian", 1, 2500, 4.7, 10});
        addRestaurant({0, "Chai Wala Cafe", 3, "Cafe", 2, 600, 4.0, 25});
        addRestaurant({0, "BBQ Tonight", 4, "BBQ", 0, 1800, 4.4, 12});
        addRestaurant({0, "Sweet Tooth Bakery", 5, "Bakery", 3, 900, 4.3, 30});
        addRestaurant({0, "Dastarkhwan", 1, "Desi", 3, 1500, 4.6, 18});
        addRestaurant({0, "Sushi Sakura", 0, "Japanese", 1, 3000, 4.8, 8});
        addRestaurant({0, "Karachi Biryani Point", 2, "Desi", 0, 700, 4.1, 22});
        addRestaurant({0, "Pizza Piazza", 3, "Italian", 2, 1100, 4.3, 16});
    }

    void setup() {
        buildCityMap();
        seedData();
        string n = readLine("Enter your name: ");
        if (!n.empty()) userName = n;
        cout << "\nSelect your current area:\n";
        userArea = chooseArea(false) - 1;
    }

    // ---- menu actions
    void menuAdd() {
        Restaurant r;
        r.name = readLine("Restaurant name: ");
        if (r.name.empty()) { cout << "Name cannot be empty.\n"; return; }
        cout << "Area:\n";
        r.areaIdx = chooseArea(false) - 1;
        r.cuisine = readLine("Cuisine: ");
        cout << "Best for:\n";
        r.occIdx = chooseOccasion(false) - 1;
        r.budget = readInt("Budget per person (Rs): ");
        r.rating = readDouble("Rating (0-5): ");
        r.deal = readInt("Deal discount (%): ");
        if (r.budget < 0 || r.rating < 0 || r.rating > 5 || r.deal < 0 || r.deal > 100) {
            cout << "Invalid values, restaurant not added.\n";
            return;
        }
        addRestaurant(r);
        cout << "Added with ID " << nextId - 1 << ".\n";
    }

    void menuRemove() {
        int id = readInt("Restaurant ID to remove: ");
        Restaurant* p = hashTable.search(id);
        if (!p) { cout << "No restaurant with that ID.\n"; return; }
        string name = p->name;
        bst.remove(toLower(name), id);   // order matters: BST uses the pointer first,
        hashTable.remove(id);            // then hash, then the list frees the memory
        list.remove(id);
        cout << name << " removed.\n";
    }

    void menuSearchId() {
        int id = readInt("Restaurant ID: ");
        Restaurant* p = hashTable.search(id);
        if (!p) { cout << "Not found.\n"; return; }
        printHeader();
        printRow(p);
    }

    void menuSearchName() {
        string n = readLine("Restaurant name (exact): ");
        Restaurant* p = bst.search(toLower(n));
        if (!p) { cout << "Not found.\n"; return; }
        printHeader();
        printRow(p);
    }

    void menuSmartFilter() {
        cout << "Area filter:\n";
        int a = chooseArea(true);
        int maxB = readInt("Max budget per person (0 = any): ");
        cout << "Occasion filter:\n";
        int o = chooseOccasion(true);
        int sortBy = readInt("Sort by (1 = Rating [Merge Sort], 2 = Budget [Quick Sort]): ");

        int dist[NA];
        dijkstra(userArea, dist);
        Restaurant** arr = new Restaurant*[list.count];
        int n = 0;
        for (ListNode* t = list.head; t; t = t->next) {
            Restaurant* r = &t->data;
            if (a > 0 && r->areaIdx != a - 1) continue;
            if (maxB > 0 && r->budget > maxB) continue;
            if (o > 0 && r->occIdx != o - 1) continue;
            arr[n++] = r;
        }
        if (n == 0) { cout << "No restaurants match your filters.\n"; delete[] arr; return; }
        if (sortBy == 2) quickSort(arr, 0, n - 1);
        else {
            Restaurant** tmp = new Restaurant*[n];
            mergeSort(arr, tmp, 0, n - 1);
            delete[] tmp;
        }
        cout << "\n" << n << " match(es):\n";
        printHeader(true);
        for (int i = 0; i < n; i++) printRow(arr[i], dist[arr[i]->areaIdx]);
        delete[] arr;
    }

    void menuNearby() {
        int km = readInt("Show restaurants within how many km? ");
        int dist[NA];
        dijkstra(userArea, dist);
        Restaurant** arr = new Restaurant*[list.count];
        int n = 0;
        for (ListNode* t = list.head; t; t = t->next)
            if (dist[t->data.areaIdx] <= km) arr[n++] = &t->data;
        if (n == 0) { cout << "Nothing within " << km << " km of " << AREAS[userArea] << ".\n"; delete[] arr; return; }
        bubbleSortByDist(arr, n, dist);
        cout << "\nNearest to " << AREAS[userArea] << ":\n";
        printHeader(true);
        for (int i = 0; i < n; i++) printRow(arr[i], dist[arr[i]->areaIdx]);
        delete[] arr;
    }

    void menuTopDeals() {
        int cnt = list.count;
        if (cnt == 0) { cout << "No restaurants yet.\n"; return; }
        int k = readInt("How many top deals? ");
        if (k > cnt) k = cnt;
        if (k < 1) { cout << "Nothing to show.\n"; return; }
        Restaurant** h = new Restaurant*[cnt];
        int n = 0;
        for (ListNode* t = list.head; t; t = t->next) h[n++] = &t->data;
        buildMaxHeap(h, n);
        printHeader();
        for (int i = 0; i < k; i++) {                // extract-max k times, O(k log n)
            printRow(h[0]);
            h[0] = h[n - 1];
            n--;
            heapifyDown(h, n, 0);
        }
        delete[] h;
    }

    void menuScanQR() {
        int id = readInt("Scan restaurant QR (enter restaurant ID): ");
        Restaurant* p = hashTable.search(id);
        if (!p) { cout << "Invalid QR / restaurant not a partner.\n"; return; }
        int bill = readInt("Bill amount (Rs): ");
        if (bill <= 0) { cout << "Invalid bill.\n"; return; }
        scanQ.enqueue(new ScanRequest{p->id, p->name, bill, p->deal, nullptr});
        cout << "Scan at " << p->name << " queued (position " << scanQ.size << ").\n";
    }

    void menuProcessScans() {
        if (scanQ.isEmpty()) { cout << "No pending scans.\n"; return; }
        cout << "Rule: 1 coin per Rs 100 + 1 bonus coin per 10% deal\n";
        while (!scanQ.isEmpty()) {
            ScanRequest* s = scanQ.dequeue();
            int earned = s->bill / 100 + s->deal / 10;
            coins += earned;
            history.push(s->restName, s->bill, earned);
            cout << "Processed " << s->restName << ": +" << earned << " coins\n";
            delete s;
        }
        cout << "Total coins: " << coins << "\n";
    }

    void menuHistory() { history.display(); }

    void menuUndo() {
        Transaction* t = history.pop();
        if (!t) { cout << "Nothing to undo.\n"; return; }
        coins -= t->coins;
        cout << "Undid " << t->restName << " (-" << t->coins << " coins). Total coins: " << coins << "\n";
        delete t;
    }

    void menuSetLocation() {
        userArea = chooseArea(false) - 1;
        cout << "Location set to " << AREAS[userArea] << ".\n";
    }

    void run() {
        while (true) {
            cout << "\n========== ZAIQA GO ==========  Dhoondo, khao, kamao!\n"
                 << "User: " << userName << " | Location: " << AREAS[userArea] << " | Coins: " << coins << "\n"
                 << " 1. Add restaurant            8. Nearby restaurants (Dijkstra)\n"
                 << " 2. Remove restaurant         9. Top deals (Max Heap)\n"
                 << " 3. Show all (Linked List)   10. Scan QR (Queue)\n"
                 << " 4. Search by ID (Hash)      11. Process scans -> earn coins\n"
                 << " 5. Search by name (BST)     12. Coin history (Stack)\n"
                 << " 6. A-Z list (BST inorder)   13. Undo last transaction (Stack)\n"
                 << " 7. Smart filter + sort      14. Change my location\n"
                 << " 0. Exit\n";
            int c = readInt("Choice: ");
            cout << "\n";
            switch (c) {
                case 1: menuAdd(); break;
                case 2: menuRemove(); break;
                case 3: list.displayAll(); break;
                case 4: menuSearchId(); break;
                case 5: menuSearchName(); break;
                case 6: bst.inorder(); break;
                case 7: menuSmartFilter(); break;
                case 8: menuNearby(); break;
                case 9: menuTopDeals(); break;
                case 10: menuScanQR(); break;
                case 11: menuProcessScans(); break;
                case 12: menuHistory(); break;
                case 13: menuUndo(); break;
                case 14: menuSetLocation(); break;
                case 0: cout << "Khuda hafiz, " << userName << "! Zaiqa Go se khao, kamao!\n"; return;
                default: cout << "Invalid choice, try again.\n";
            }
        }
    }
};

int main() {
    ZaiqaGo app;
    app.setup();
    app.run();
    return 0;
}
