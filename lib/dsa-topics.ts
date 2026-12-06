/**
 * The DSA topics in API Docs (user request 2026-12-06): the core data-structures-and-algorithms roadmap, from
 * complexity to dynamic programming, each with its ideas, what its operations cost, and working code in C++, Java and
 * Python, using each language's standard library (C++ STL, java.util, Python's built-ins and standard modules).
 * Shown by the DSA field guide's "DSA topics" tab (components/landing-dsa-topics.tsx), loaded only when opened.
 */

export type DsaLanguage = "cpp" | "java" | "python";
export const DSA_LANGUAGES: { id: DsaLanguage; label: string; lib: string }[] = [
  { id: "cpp", label: "C++", lib: "C++17 · STL" },
  { id: "java", label: "Java", lib: "Java 17 · java.util" },
  { id: "python", label: "Python", lib: "Python 3 · standard library" },
];
export type DsaSnippet = { title: string; code: string };
export type DsaTopic = {
  id: string; group: string; title: string; summary: string;
  /** What to know, point by point. */
  points: string[];
  /** Operation and its cost. */
  costs: [operation: string, cost: string][];
  /** The standard-library APIs the code relies on, per language. */
  apis: Record<DsaLanguage, string[]>;
  code: Record<DsaLanguage, DsaSnippet[]>;
};
export const DSA_GROUPS = [
  "Foundations & Complexity", "Linear Data Structures", "Core Algorithmic Techniques & Patterns",
  "Non-Linear & Advanced Data Structures", "Optimization Paradigms",
] as const;

export const DSA_TOPICS: DsaTopic[] = [
  // ───────────────────────── 1. Foundations & Complexity ─────────────────────────
  {
    id: "complexity", group: DSA_GROUPS[0], title: "Complexity Analysis",
    summary: "Big O notation measures how the time and memory a solution needs grow with the input size n.",
    points: [
      "Count how often the innermost work runs as n grows; drop constants and lower-order terms.",
      "Common orders, best to worst: O(1), O(log n), O(n), O(n log n), O(n²), O(2ⁿ), O(n!).",
      "Halving the search space each step gives O(log n); a loop inside a loop over n gives O(n²).",
      "Space complexity counts extra memory, including the recursion call stack.",
      "Amortised O(1): an occasional costly step (a dynamic array doubling) averaged over many cheap ones.",
    ],
    costs: [["Index into an array", "O(1)"], ["Binary search a sorted array", "O(log n)"], ["Scan every element", "O(n)"], ["Efficient sort", "O(n log n)"], ["Compare every pair", "O(n²)"], ["Enumerate every subset", "O(2ⁿ)"]],
    apis: { cpp: ["std::vector", "std::sort", "std::binary_search"], java: ["java.util.Arrays.sort", "Arrays.binarySearch"], python: ["sorted()", "bisect.bisect_left"] },
    code: {
      cpp: [{ title: "One problem at three costs: does any pair sum to target?", code: `#include <bits/stdc++.h>
using namespace std;

// O(n^2) time, O(1) space: try every pair.
bool pairSumBrute(const vector<int>& a, int target) {
    for (size_t i = 0; i < a.size(); ++i)
        for (size_t j = i + 1; j < a.size(); ++j)
            if (a[i] + a[j] == target) return true;
    return false;
}

// O(n log n) time: sort once, then binary search each complement.
bool pairSumSorted(vector<int> a, int target) {
    sort(a.begin(), a.end());
    for (size_t i = 0; i < a.size(); ++i) {
        auto it = lower_bound(a.begin() + i + 1, a.end(), target - a[i]);
        if (it != a.end() && *it == target - a[i]) return true;
    }
    return false;
}

// O(n) time, O(n) space: remember what has been seen.
bool pairSumHash(const vector<int>& a, int target) {
    unordered_set<int> seen;
    for (int x : a) {
        if (seen.count(target - x)) return true;
        seen.insert(x);
    }
    return false;
}

int main() {
    vector<int> a = {8, 3, 5, 1, 9};
    cout << pairSumBrute(a, 14) << pairSumSorted(a, 14) << pairSumHash(a, 14) << "\\n"; // 111
}` }],
      java: [{ title: "One problem at three costs: does any pair sum to target?", code: `import java.util.*;

public class Complexity {
    // O(n^2) time, O(1) space: try every pair.
    static boolean pairSumBrute(int[] a, int target) {
        for (int i = 0; i < a.length; i++)
            for (int j = i + 1; j < a.length; j++)
                if (a[i] + a[j] == target) return true;
        return false;
    }

    // O(n log n) time: sort a copy, then binary search each complement.
    static boolean pairSumSorted(int[] input, int target) {
        int[] a = input.clone();
        Arrays.sort(a);
        for (int i = 0; i < a.length; i++)
            if (Arrays.binarySearch(a, i + 1, a.length, target - a[i]) >= 0) return true;
        return false;
    }

    // O(n) time, O(n) space: remember what has been seen.
    static boolean pairSumHash(int[] a, int target) {
        Set<Integer> seen = new HashSet<>();
        for (int x : a) {
            if (seen.contains(target - x)) return true;
            seen.add(x);
        }
        return false;
    }

    public static void main(String[] args) {
        int[] a = {8, 3, 5, 1, 9};
        System.out.println(pairSumBrute(a, 14) + " " + pairSumSorted(a, 14) + " " + pairSumHash(a, 14)); // true true true
    }
}` }],
      python: [{ title: "One problem at three costs: does any pair sum to target?", code: `from bisect import bisect_left

def pair_sum_brute(a, target):          # O(n^2) time, O(1) space
    return any(a[i] + a[j] == target for i in range(len(a)) for j in range(i + 1, len(a)))

def pair_sum_sorted(a, target):         # O(n log n) time
    a = sorted(a)
    for i, x in enumerate(a):
        k = bisect_left(a, target - x, i + 1)
        if k < len(a) and a[k] == target - x:
            return True
    return False

def pair_sum_hash(a, target):           # O(n) time, O(n) space
    seen = set()
    for x in a:
        if target - x in seen:
            return True
        seen.add(x)
    return False

a = [8, 3, 5, 1, 9]
print(pair_sum_brute(a, 14), pair_sum_sorted(a, 14), pair_sum_hash(a, 14))  # True True True` }],
    },
  },
  {
    id: "math", group: DSA_GROUPS[0], title: "Basic Mathematics",
    summary: "Prime numbers, GCD and LCM, modular arithmetic and combinatorics: the number theory behind many problems.",
    points: [
      "Euclid's algorithm: gcd(a, b) = gcd(b, a mod b), in O(log min(a, b)).",
      "lcm(a, b) = a / gcd(a, b) × b; divide first so the product does not overflow.",
      "The Sieve of Eratosthenes lists every prime up to n in O(n log log n).",
      "Keep big results under a modulus (10⁹ + 7) by reducing after every multiplication.",
      "Fast exponentiation squares the base and halves the exponent: O(log e) multiplications.",
      "nCr mod p: precompute factorials and use Fermat's little theorem for the inverse (p prime).",
    ],
    costs: [["gcd / lcm", "O(log min(a, b))"], ["Primality by trial division", "O(√n)"], ["Sieve up to n", "O(n log log n)"], ["Modular power", "O(log e)"], ["nCr after precomputation", "O(1)"]],
    apis: { cpp: ["std::gcd", "std::lcm", "std::vector<bool>"], java: ["BigInteger.gcd", "BigInteger.modPow", "Math.floorMod"], python: ["math.gcd", "math.lcm", "math.comb", "pow(b, e, m)", "math.isqrt"] },
    code: {
      cpp: [{ title: "Sieve, gcd/lcm, fast power and nCr mod p", code: `#include <bits/stdc++.h>
using namespace std;
const long long MOD = 1'000'000'007;

vector<int> sieve(int n) {                         // all primes <= n
    vector<bool> composite(n + 1, false);
    vector<int> primes;
    for (int i = 2; i <= n; ++i) {
        if (composite[i]) continue;
        primes.push_back(i);
        for (long long j = 1LL * i * i; j <= n; j += i) composite[j] = true;
    }
    return primes;
}

long long power(long long b, long long e, long long m) {  // b^e mod m
    long long r = 1; b %= m;
    while (e > 0) {
        if (e & 1) r = r * b % m;
        b = b * b % m; e >>= 1;
    }
    return r;
}

long long nCr(int n, int r) {                      // mod a prime, via Fermat
    if (r < 0 || r > n) return 0;
    vector<long long> f(n + 1, 1);
    for (int i = 1; i <= n; ++i) f[i] = f[i - 1] * i % MOD;
    return f[n] * power(f[r], MOD - 2, MOD) % MOD * power(f[n - r], MOD - 2, MOD) % MOD;
}

int main() {
    cout << gcd(84, 36) << " " << lcm(4, 6) << "\\n";   // 12 12  (C++17 <numeric>)
    for (int p : sieve(30)) cout << p << " ";           // 2 3 5 7 11 13 17 19 23 29
    cout << "\\n" << power(2, 10, MOD) << " " << nCr(10, 3) << "\\n"; // 1024 120
}` }],
      java: [{ title: "Sieve, gcd/lcm, fast power and nCr mod p", code: `import java.util.*;

public class BasicMath {
    static final long MOD = 1_000_000_007L;

    static long gcd(long a, long b) { return b == 0 ? a : gcd(b, a % b); }
    static long lcm(long a, long b) { return a / gcd(a, b) * b; }

    static List<Integer> sieve(int n) {            // all primes <= n
        boolean[] composite = new boolean[n + 1];
        List<Integer> primes = new ArrayList<>();
        for (int i = 2; i <= n; i++) {
            if (composite[i]) continue;
            primes.add(i);
            for (long j = (long) i * i; j <= n; j += i) composite[(int) j] = true;
        }
        return primes;
    }

    static long power(long b, long e, long m) {    // b^e mod m
        long r = 1; b %= m;
        while (e > 0) {
            if ((e & 1) == 1) r = r * b % m;
            b = b * b % m; e >>= 1;
        }
        return r;
    }

    static long nCr(int n, int r) {                // mod a prime, via Fermat
        if (r < 0 || r > n) return 0;
        long[] f = new long[n + 1];
        f[0] = 1;
        for (int i = 1; i <= n; i++) f[i] = f[i - 1] * i % MOD;
        return f[n] * power(f[r], MOD - 2, MOD) % MOD * power(f[n - r], MOD - 2, MOD) % MOD;
    }

    public static void main(String[] args) {
        System.out.println(gcd(84, 36) + " " + lcm(4, 6));        // 12 12
        System.out.println(sieve(30));                            // [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]
        System.out.println(power(2, 10, MOD) + " " + nCr(10, 3)); // 1024 120
    }
}` }],
      python: [{ title: "Sieve, gcd/lcm, fast power and nCr mod p", code: `import math

MOD = 1_000_000_007

def sieve(n):                       # all primes <= n
    composite = [False] * (n + 1)
    primes = []
    for i in range(2, n + 1):
        if not composite[i]:
            primes.append(i)
            for j in range(i * i, n + 1, i):
                composite[j] = True
    return primes

def ncr_mod(n, r, p=MOD):           # factorials + Fermat inverse, p prime
    if r < 0 or r > n:
        return 0
    f = [1] * (n + 1)
    for i in range(1, n + 1):
        f[i] = f[i - 1] * i % p
    return f[n] * pow(f[r], p - 2, p) % p * pow(f[n - r], p - 2, p) % p

print(math.gcd(84, 36), math.lcm(4, 6))       # 12 12
print(sieve(30))                              # [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]
print(pow(2, 10, MOD), ncr_mod(10, 3), math.comb(10, 3))  # 1024 120 120` }],
    },
  },
  {
    id: "bits", group: DSA_GROUPS[0], title: "Bit Manipulation",
    summary: "Bitwise AND, OR, XOR and shifts work on all bits of a number at once: fast tests, toggles and compact sets.",
    points: [
      "x & (1 << i) tests bit i; x | (1 << i) sets it; x & ~(1 << i) clears it; x ^ (1 << i) flips it.",
      "x & (x - 1) clears the lowest set bit: x is a power of two when x > 0 and x & (x - 1) == 0.",
      "a ^ a = 0 and a ^ 0 = a, so XOR-ing every value cancels the pairs and leaves the single one.",
      "x << k multiplies by 2ᵏ and x >> k divides by 2ᵏ (for non-negative x).",
      "A number from 0 to 2ⁿ − 1 can stand for a subset of n items: bit i set means item i is in.",
    ],
    costs: [["Test, set, clear or flip a bit", "O(1)"], ["Count set bits", "O(1) built in / O(bits)"], ["Enumerate all subsets of n items", "O(2ⁿ · n)"]],
    apis: { cpp: ["__builtin_popcount", "std::bitset", "std::popcount (C++20)"], java: ["Integer.bitCount", "Integer.toBinaryString", "Integer.highestOneBit"], python: ["int.bit_count()", "bin()", "int.bit_length()"] },
    code: {
      cpp: [{ title: "Bit tricks, single number and subsets by mask", code: `#include <bits/stdc++.h>
using namespace std;

bool isPowerOfTwo(int x) { return x > 0 && (x & (x - 1)) == 0; }

int singleNumber(const vector<int>& a) {   // every value twice except one
    int r = 0;
    for (int x : a) r ^= x;
    return r;
}

int main() {
    int x = 0b1011;                                   // 11
    cout << ((x >> 2) & 1) << " "                     // bit 2 is 0
         << (x | (1 << 2)) << " "                     // set bit 2  -> 15
         << (x & ~(1 << 0)) << " "                    // clear bit 0 -> 10
         << __builtin_popcount(x) << "\\n";           // 3 set bits
    cout << isPowerOfTwo(64) << " " << singleNumber({4, 1, 2, 1, 2}) << "\\n"; // 1 4

    vector<char> items = {'a', 'b', 'c'};
    int n = items.size();
    for (int mask = 0; mask < (1 << n); ++mask) {     // all 8 subsets
        cout << "{";
        for (int i = 0; i < n; ++i) if (mask & (1 << i)) cout << items[i];
        cout << "} ";
    }
    cout << "\\n" << bitset<8>(x) << "\\n";            // 00001011
}` }],
      java: [{ title: "Bit tricks, single number and subsets by mask", code: `import java.util.*;

public class Bits {
    static boolean isPowerOfTwo(int x) { return x > 0 && (x & (x - 1)) == 0; }

    static int singleNumber(int[] a) {            // every value twice except one
        int r = 0;
        for (int x : a) r ^= x;
        return r;
    }

    public static void main(String[] args) {
        int x = 0b1011;                                       // 11
        System.out.println(((x >> 2) & 1) + " " + (x | (1 << 2)) + " " + (x & ~1) + " " + Integer.bitCount(x)); // 0 15 10 3
        System.out.println(isPowerOfTwo(64) + " " + singleNumber(new int[]{4, 1, 2, 1, 2})); // true 4

        char[] items = {'a', 'b', 'c'};
        List<String> subsets = new ArrayList<>();
        for (int mask = 0; mask < (1 << items.length); mask++) {   // all 8 subsets
            StringBuilder s = new StringBuilder();
            for (int i = 0; i < items.length; i++) if ((mask & (1 << i)) != 0) s.append(items[i]);
            subsets.add("{" + s + "}");
        }
        System.out.println(subsets + " " + Integer.toBinaryString(x)); // [{}, {a}, {b}, {ab}, ...] 1011
    }
}` }],
      python: [{ title: "Bit tricks, single number and subsets by mask", code: `from functools import reduce
from operator import xor

def is_power_of_two(x):
    return x > 0 and x & (x - 1) == 0

def single_number(a):               # every value twice except one
    return reduce(xor, a, 0)

x = 0b1011                          # 11
print((x >> 2) & 1, x | (1 << 2), x & ~1, x.bit_count())   # 0 15 10 3
print(is_power_of_two(64), single_number([4, 1, 2, 1, 2]))  # True 4

items = ["a", "b", "c"]
subsets = [[items[i] for i in range(len(items)) if mask >> i & 1] for mask in range(1 << len(items))]
print(subsets)                      # [[], ['a'], ['b'], ['a', 'b'], ['c'], ...]
print(bin(x), x.bit_length())       # 0b1011 4` }],
    },
  },

  // ───────────────────────── 2. Linear Data Structures ─────────────────────────
  {
    id: "arrays-strings", group: DSA_GROUPS[1], title: "Arrays & Strings",
    summary: "Static and dynamic arrays, 2D matrices and string manipulation: contiguous memory with O(1) indexing.",
    points: [
      "A dynamic array (vector, ArrayList, list) doubles its capacity when full, so appends are amortised O(1).",
      "Inserting or deleting in the middle shifts every later element: O(n).",
      "Prefix sums answer any range-sum query in O(1) after one O(n) pass.",
      "A matrix of R rows and C columns is indexed grid[r][c]; walk it row by row for cache-friendly access.",
      "Strings are immutable in Java and Python: build them with StringBuilder or ''.join(), not += in a loop.",
    ],
    costs: [["Read or write by index", "O(1)"], ["Append (dynamic array)", "O(1) amortised"], ["Insert / delete in the middle", "O(n)"], ["Range sum with prefix sums", "O(1) after O(n)"], ["Transpose an n × n matrix", "O(n²)"]],
    apis: { cpp: ["std::vector", "std::string", "std::reverse", "std::partial_sum"], java: ["ArrayList", "int[][]", "StringBuilder", "String.split"], python: ["list", "str.join", "str.split", "itertools.accumulate", "zip(*grid)"] },
    code: {
      cpp: [{ title: "Prefix sums, matrix transpose and reversing words", code: `#include <bits/stdc++.h>
using namespace std;

int main() {
    vector<int> a = {3, 1, 4, 1, 5, 9};
    vector<int> prefix(a.size() + 1, 0);              // prefix[i] = sum of a[0..i-1]
    for (size_t i = 0; i < a.size(); ++i) prefix[i + 1] = prefix[i] + a[i];
    cout << prefix[5] - prefix[2] << "\\n";           // sum of a[2..4] = 10

    vector<vector<int>> grid = {{1, 2, 3}, {4, 5, 6}};
    vector<vector<int>> t(grid[0].size(), vector<int>(grid.size()));
    for (size_t r = 0; r < grid.size(); ++r)
        for (size_t c = 0; c < grid[0].size(); ++c) t[c][r] = grid[r][c];
    cout << t[2][1] << "\\n";                         // 6

    string s = "the sky is blue";
    stringstream in(s);
    vector<string> words; string w;
    while (in >> w) words.push_back(w);
    reverse(words.begin(), words.end());
    string out;
    for (size_t i = 0; i < words.size(); ++i) out += (i ? " " : "") + words[i];
    cout << out << "\\n";                             // blue is sky the
}` }],
      java: [{ title: "Prefix sums, matrix transpose and reversing words", code: `import java.util.*;

public class ArraysStrings {
    public static void main(String[] args) {
        int[] a = {3, 1, 4, 1, 5, 9};
        int[] prefix = new int[a.length + 1];          // prefix[i] = sum of a[0..i-1]
        for (int i = 0; i < a.length; i++) prefix[i + 1] = prefix[i] + a[i];
        System.out.println(prefix[5] - prefix[2]);     // sum of a[2..4] = 10

        int[][] grid = {{1, 2, 3}, {4, 5, 6}};
        int[][] t = new int[grid[0].length][grid.length];
        for (int r = 0; r < grid.length; r++)
            for (int c = 0; c < grid[0].length; c++) t[c][r] = grid[r][c];
        System.out.println(Arrays.deepToString(t));    // [[1, 4], [2, 5], [3, 6]]

        String[] words = "the sky is blue".trim().split("\\\\s+");
        Collections.reverse(Arrays.asList(words));
        System.out.println(String.join(" ", words));   // blue is sky the

        StringBuilder sb = new StringBuilder();         // build strings without O(n^2) +=
        for (char c = 'a'; c <= 'e'; c++) sb.append(c);
        System.out.println(sb.reverse());               // edcba
    }
}` }],
      python: [{ title: "Prefix sums, matrix transpose and reversing words", code: `from itertools import accumulate

a = [3, 1, 4, 1, 5, 9]
prefix = [0, *accumulate(a)]        # prefix[i] = sum of a[:i]
print(prefix[5] - prefix[2])        # sum of a[2:5] = 10

grid = [[1, 2, 3], [4, 5, 6]]
print([list(row) for row in zip(*grid)])   # [[1, 4], [2, 5], [3, 6]]

print(" ".join(reversed("the sky is blue".split())))   # blue is sky the
print("".join(chr(c) for c in range(ord("a"), ord("f")))[::-1])  # edcba` }],
    },
  },
  {
    id: "linked-lists", group: DSA_GROUPS[1], title: "Linked Lists",
    summary: "Singly, doubly and circular linked lists: nodes joined by pointers, with O(1) insert and delete at a known node.",
    points: [
      "Each node holds a value and a pointer to the next node (and the previous one, in a doubly linked list).",
      "A circular list's last node points back to the head instead of null.",
      "Access by position is O(n): there is no index, you walk from the head.",
      "A dummy head node removes the special case of changing the first node.",
      "Floyd's tortoise and hare: a slow and a fast pointer meet inside a cycle if, and only if, there is one.",
    ],
    costs: [["Insert / delete after a known node", "O(1)"], ["Find by value or index", "O(n)"], ["Reverse in place", "O(n) time, O(1) space"], ["Detect a cycle (Floyd)", "O(n) time, O(1) space"]],
    apis: { cpp: ["std::list (doubly linked)", "std::forward_list (singly linked)"], java: ["java.util.LinkedList (doubly linked)"], python: ["collections.deque (linked blocks)"] },
    code: {
      cpp: [{ title: "Reverse a list and detect a cycle", code: `#include <bits/stdc++.h>
using namespace std;

struct Node {
    int val; Node* next;
    explicit Node(int v) : val(v), next(nullptr) {}
};

Node* reverseList(Node* head) {
    Node* prev = nullptr;
    while (head) {
        Node* next = head->next;
        head->next = prev;
        prev = head; head = next;
    }
    return prev;
}

bool hasCycle(Node* head) {                  // Floyd's tortoise and hare
    Node *slow = head, *fast = head;
    while (fast && fast->next) {
        slow = slow->next; fast = fast->next->next;
        if (slow == fast) return true;
    }
    return false;
}

int main() {
    Node* head = new Node(1); head->next = new Node(2); head->next->next = new Node(3);
    head = reverseList(head);
    for (Node* p = head; p; p = p->next) cout << p->val << " ";   // 3 2 1
    cout << "\\n" << hasCycle(head) << "\\n";                    // 0
    head->next->next->next = head;                                // make it circular
    cout << hasCycle(head) << "\\n";                             // 1

    list<int> dll = {1, 2, 3};                                    // STL doubly linked list
    dll.push_front(0); dll.pop_back();                            // 0 1 2
}` }],
      java: [{ title: "Reverse a list and detect a cycle", code: `import java.util.*;

public class LinkedLists {
    static class Node {
        int val; Node next;
        Node(int val) { this.val = val; }
    }

    static Node reverse(Node head) {
        Node prev = null;
        while (head != null) {
            Node next = head.next;
            head.next = prev;
            prev = head; head = next;
        }
        return prev;
    }

    static boolean hasCycle(Node head) {        // Floyd's tortoise and hare
        Node slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next; fast = fast.next.next;
            if (slow == fast) return true;
        }
        return false;
    }

    public static void main(String[] args) {
        Node head = new Node(1); head.next = new Node(2); head.next.next = new Node(3);
        head = reverse(head);
        for (Node p = head; p != null; p = p.next) System.out.print(p.val + " "); // 3 2 1
        System.out.println(hasCycle(head));                                       // false
        head.next.next.next = head;                                               // make it circular
        System.out.println(hasCycle(head));                                       // true

        LinkedList<Integer> dll = new LinkedList<>(List.of(1, 2, 3));            // doubly linked
        dll.addFirst(0); dll.removeLast();
        System.out.println(dll);                                                  // [0, 1, 2]
    }
}` }],
      python: [{ title: "Reverse a list and detect a cycle", code: `class Node:
    def __init__(self, val, next=None):
        self.val, self.next = val, next

def reverse(head):
    prev = None
    while head:
        head.next, prev, head = prev, head, head.next
    return prev

def has_cycle(head):                # Floyd's tortoise and hare
    slow = fast = head
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
        if slow is fast:
            return True
    return False

def to_list(head):
    out = []
    while head:
        out.append(head.val)
        head = head.next
    return out

head = reverse(Node(1, Node(2, Node(3))))
print(to_list(head), has_cycle(head))   # [3, 2, 1] False
head.next.next.next = head              # make it circular
print(has_cycle(head))                  # True` }],
    },
  },
  {
    id: "stacks-queues", group: DSA_GROUPS[1], title: "Stacks & Queues",
    summary: "LIFO stacks and FIFO queues, monotonic stacks, circular queues and double-ended queues (deques).",
    points: [
      "Stack: last in, first out. Use it for matching brackets, undo, and depth-first traversal.",
      "Queue: first in, first out. Use it for breadth-first traversal and scheduling.",
      "A monotonic stack keeps its items increasing or decreasing and answers 'next greater element' in O(n).",
      "A circular queue reuses a fixed array: head and tail wrap around with (i + 1) % capacity.",
      "A deque adds and removes at both ends in O(1); a monotonic deque gives the sliding-window maximum.",
    ],
    costs: [["Push / pop (stack)", "O(1)"], ["Enqueue / dequeue (queue, deque)", "O(1)"], ["Next greater element for all items", "O(n)"], ["Sliding-window maximum", "O(n)"]],
    apis: { cpp: ["std::stack", "std::queue", "std::deque"], java: ["ArrayDeque (stack and queue)", "Deque.push / pop", "Queue.offer / poll"], python: ["list.append / pop (stack)", "collections.deque"] },
    code: {
      cpp: [{ title: "Balanced brackets, next greater element, sliding-window max", code: `#include <bits/stdc++.h>
using namespace std;

bool balanced(const string& s) {
    stack<char> st;
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') st.push(c);
        else {
            if (st.empty()) return false;
            char open = st.top(); st.pop();
            if ((c == ')' && open != '(') || (c == ']' && open != '[') || (c == '}' && open != '{')) return false;
        }
    }
    return st.empty();
}

vector<int> nextGreater(const vector<int>& a) {      // monotonic decreasing stack
    vector<int> res(a.size(), -1);
    stack<int> idx;
    for (int i = 0; i < (int)a.size(); ++i) {
        while (!idx.empty() && a[idx.top()] < a[i]) { res[idx.top()] = a[i]; idx.pop(); }
        idx.push(i);
    }
    return res;
}

vector<int> windowMax(const vector<int>& a, int k) {  // monotonic deque of indices
    deque<int> dq; vector<int> res;
    for (int i = 0; i < (int)a.size(); ++i) {
        if (!dq.empty() && dq.front() <= i - k) dq.pop_front();
        while (!dq.empty() && a[dq.back()] <= a[i]) dq.pop_back();
        dq.push_back(i);
        if (i >= k - 1) res.push_back(a[dq.front()]);
    }
    return res;
}

int main() {
    cout << balanced("{[()]}") << balanced("(]") << "\\n";              // 10
    for (int x : nextGreater({2, 1, 2, 4, 3})) cout << x << " ";      // 4 2 4 -1 -1
    cout << "\\n";
    for (int x : windowMax({1, 3, -1, -3, 5, 3, 6, 7}, 3)) cout << x << " "; // 3 3 5 5 6 7
    queue<int> q; q.push(1); q.push(2); q.pop();                      // FIFO: front is now 2
}` }],
      java: [{ title: "Balanced brackets, next greater element, sliding-window max", code: `import java.util.*;

public class StacksQueues {
    static boolean balanced(String s) {
        Deque<Character> st = new ArrayDeque<>();       // use ArrayDeque, not the legacy Stack class
        for (char c : s.toCharArray()) {
            if ("([{".indexOf(c) >= 0) st.push(c);
            else {
                if (st.isEmpty()) return false;
                char open = st.pop();
                if ("([{".indexOf(open) != ")]}".indexOf(c)) return false;
            }
        }
        return st.isEmpty();
    }

    static int[] nextGreater(int[] a) {                  // monotonic decreasing stack
        int[] res = new int[a.length];
        Arrays.fill(res, -1);
        Deque<Integer> idx = new ArrayDeque<>();
        for (int i = 0; i < a.length; i++) {
            while (!idx.isEmpty() && a[idx.peek()] < a[i]) res[idx.pop()] = a[i];
            idx.push(i);
        }
        return res;
    }

    static List<Integer> windowMax(int[] a, int k) {     // monotonic deque of indices
        Deque<Integer> dq = new ArrayDeque<>();
        List<Integer> res = new ArrayList<>();
        for (int i = 0; i < a.length; i++) {
            if (!dq.isEmpty() && dq.peekFirst() <= i - k) dq.pollFirst();
            while (!dq.isEmpty() && a[dq.peekLast()] <= a[i]) dq.pollLast();
            dq.offerLast(i);
            if (i >= k - 1) res.add(a[dq.peekFirst()]);
        }
        return res;
    }

    public static void main(String[] args) {
        System.out.println(balanced("{[()]}") + " " + balanced("(]"));              // true false
        System.out.println(Arrays.toString(nextGreater(new int[]{2, 1, 2, 4, 3})));  // [4, 2, 4, -1, -1]
        System.out.println(windowMax(new int[]{1, 3, -1, -3, 5, 3, 6, 7}, 3));      // [3, 3, 5, 5, 6, 7]
        Queue<Integer> q = new ArrayDeque<>(); q.offer(1); q.offer(2); q.poll();     // FIFO: 2 remains
    }
}` }],
      python: [{ title: "Balanced brackets, next greater element, sliding-window max", code: `from collections import deque

def balanced(s):
    pairs, stack = {")": "(", "]": "[", "}": "{"}, []
    for c in s:
        if c in "([{":
            stack.append(c)
        elif not stack or stack.pop() != pairs[c]:
            return False
    return not stack

def next_greater(a):                # monotonic decreasing stack of indices
    res, stack = [-1] * len(a), []
    for i, x in enumerate(a):
        while stack and a[stack[-1]] < x:
            res[stack.pop()] = x
        stack.append(i)
    return res

def window_max(a, k):               # monotonic deque of indices
    dq, res = deque(), []
    for i, x in enumerate(a):
        if dq and dq[0] <= i - k:
            dq.popleft()
        while dq and a[dq[-1]] <= x:
            dq.pop()
        dq.append(i)
        if i >= k - 1:
            res.append(a[dq[0]])
    return res

print(balanced("{[()]}"), balanced("(]"))           # True False
print(next_greater([2, 1, 2, 4, 3]))                # [4, 2, 4, -1, -1]
print(window_max([1, 3, -1, -3, 5, 3, 6, 7], 3))    # [3, 3, 5, 5, 6, 7]
q = deque([1, 2]); q.popleft(); print(q)            # deque([2])  (FIFO, O(1) at both ends)` }],
    },
  },
  {
    id: "hashing", group: DSA_GROUPS[1], title: "Hashing",
    summary: "Hash tables, hash maps and hash sets: average O(1) insert, delete and lookup by key, and how collisions are handled.",
    points: [
      "A hash function maps a key to a bucket; a map stores key → value, a set stores keys only.",
      "Collisions (two keys, one bucket) are resolved by chaining (a list per bucket) or open addressing (probe the next slot).",
      "The table grows and rehashes when its load factor passes a threshold, keeping operations O(1) on average.",
      "The worst case is O(n) when many keys collide; Java 8+ turns long chains into balanced trees (O(log n)).",
      "Keys must be immutable and define equality and hashing consistently.",
    ],
    costs: [["Insert / delete / lookup (average)", "O(1)"], ["Worst case (all keys collide)", "O(n)"], ["Count frequencies of n items", "O(n)"]],
    apis: { cpp: ["std::unordered_map", "std::unordered_set", "std::map (ordered, O(log n))"], java: ["HashMap", "HashSet", "Map.getOrDefault", "Map.merge"], python: ["dict", "set", "collections.Counter", "collections.defaultdict"] },
    code: {
      cpp: [{ title: "Two sum, frequency count and group anagrams", code: `#include <bits/stdc++.h>
using namespace std;

pair<int, int> twoSum(const vector<int>& a, int target) {
    unordered_map<int, int> index;                 // value -> position
    for (int i = 0; i < (int)a.size(); ++i) {
        auto it = index.find(target - a[i]);
        if (it != index.end()) return {it->second, i};
        index[a[i]] = i;
    }
    return {-1, -1};
}

int main() {
    auto [i, j] = twoSum({2, 7, 11, 15}, 9);
    cout << i << " " << j << "\\n";                 // 0 1

    unordered_map<char, int> freq;
    for (char c : string("banana")) ++freq[c];
    cout << freq['a'] << "\\n";                     // 3

    unordered_map<string, vector<string>> groups;
    for (string w : {"eat", "tea", "tan", "ate", "nat"}) {
        string key = w; sort(key.begin(), key.end());
        groups[key].push_back(w);
    }
    cout << groups["aet"].size() << "\\n";          // 3 (eat, tea, ate)

    unordered_set<int> seen = {1, 2, 3};
    cout << seen.count(2) << "\\n";                 // 1
}` }],
      java: [{ title: "Two sum, frequency count and group anagrams", code: `import java.util.*;

public class Hashing {
    static int[] twoSum(int[] a, int target) {
        Map<Integer, Integer> index = new HashMap<>();   // value -> position
        for (int i = 0; i < a.length; i++) {
            Integer j = index.get(target - a[i]);
            if (j != null) return new int[]{j, i};
            index.put(a[i], i);
        }
        return new int[]{-1, -1};
    }

    public static void main(String[] args) {
        System.out.println(Arrays.toString(twoSum(new int[]{2, 7, 11, 15}, 9)));  // [0, 1]

        Map<Character, Integer> freq = new HashMap<>();
        for (char c : "banana".toCharArray()) freq.merge(c, 1, Integer::sum);
        System.out.println(freq.getOrDefault('a', 0));                           // 3

        Map<String, List<String>> groups = new HashMap<>();
        for (String w : new String[]{"eat", "tea", "tan", "ate", "nat"}) {
            char[] k = w.toCharArray(); Arrays.sort(k);
            groups.computeIfAbsent(new String(k), key -> new ArrayList<>()).add(w);
        }
        System.out.println(groups.get("aet"));                                    // [eat, tea, ate]

        Set<Integer> seen = new HashSet<>(List.of(1, 2, 3));
        System.out.println(seen.contains(2));                                     // true
    }
}` }],
      python: [{ title: "Two sum, frequency count and group anagrams", code: `from collections import Counter, defaultdict

def two_sum(a, target):
    index = {}                      # value -> position
    for i, x in enumerate(a):
        if target - x in index:
            return index[target - x], i
        index[x] = i
    return -1, -1

print(two_sum([2, 7, 11, 15], 9))           # (0, 1)
print(Counter("banana")["a"])               # 3

groups = defaultdict(list)
for w in ["eat", "tea", "tan", "ate", "nat"]:
    groups["".join(sorted(w))].append(w)
print(groups["aet"])                        # ['eat', 'tea', 'ate']
print(2 in {1, 2, 3})                       # True  (set membership is O(1) on average)` }],
    },
  },

  // ─────────────────── 3. Core Algorithmic Techniques & Patterns ───────────────────
  {
    id: "searching-sorting", group: DSA_GROUPS[2], title: "Searching & Sorting",
    summary: "Binary search (including binary search on the answer), Merge Sort, Quick Sort and Counting Sort.",
    points: [
      "Binary search halves a sorted range each step: O(log n). Lower bound = first index with a[i] >= x.",
      "Binary search on the answer: if 'can we do it with value v?' is monotonic in v, search v directly.",
      "Merge Sort splits, sorts both halves and merges: O(n log n) always, stable, O(n) extra space.",
      "Quick Sort partitions around a pivot: O(n log n) on average, O(n²) worst case, in place.",
      "Counting Sort counts each value: O(n + k) for integers in a small range 0..k.",
    ],
    costs: [["Binary search", "O(log n)"], ["Merge Sort", "O(n log n), stable"], ["Quick Sort", "O(n log n) average, O(n²) worst"], ["Counting Sort", "O(n + k)"], ["Library sort", "O(n log n)"]],
    apis: { cpp: ["std::sort", "std::stable_sort", "std::lower_bound", "std::upper_bound"], java: ["Arrays.sort", "Collections.sort", "Arrays.binarySearch"], python: ["sorted()", "list.sort()", "bisect.bisect_left", "bisect.bisect_right"] },
    code: {
      cpp: [
        { title: "Binary search and binary search on the answer", code: `#include <bits/stdc++.h>
using namespace std;

int lowerBound(const vector<int>& a, int x) {      // first index with a[i] >= x
    int lo = 0, hi = a.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < x) lo = mid + 1; else hi = mid;
    }
    return lo;
}

// Smallest ship capacity that delivers all weights within 'days' (answer is monotonic).
int shipWithinDays(const vector<int>& w, int days) {
    int lo = *max_element(w.begin(), w.end()), hi = accumulate(w.begin(), w.end(), 0);
    auto fits = [&](int cap) {
        int need = 1, load = 0;
        for (int x : w) { if (load + x > cap) { ++need; load = 0; } load += x; }
        return need <= days;
    };
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (fits(mid)) hi = mid; else lo = mid + 1;
    }
    return lo;
}

int main() {
    vector<int> a = {1, 3, 3, 5, 8};
    cout << lowerBound(a, 3) << " " << (lower_bound(a.begin(), a.end(), 4) - a.begin()) << "\\n"; // 1 3
    cout << shipWithinDays({1, 2, 3, 4, 5, 6, 7, 8, 9, 10}, 5) << "\\n";                        // 15
}` },
        { title: "Merge Sort, Quick Sort and Counting Sort", code: `#include <bits/stdc++.h>
using namespace std;

void mergeSort(vector<int>& a, int lo, int hi) {      // sorts a[lo, hi)
    if (hi - lo < 2) return;
    int mid = (lo + hi) / 2;
    mergeSort(a, lo, mid); mergeSort(a, mid, hi);
    vector<int> merged;
    int i = lo, j = mid;
    while (i < mid || j < hi)
        merged.push_back(j == hi || (i < mid && a[i] <= a[j]) ? a[i++] : a[j++]);
    copy(merged.begin(), merged.end(), a.begin() + lo);
}

void quickSort(vector<int>& a, int lo, int hi) {      // sorts a[lo..hi], Lomuto partition
    if (lo >= hi) return;
    int pivot = a[hi], p = lo;
    for (int i = lo; i < hi; ++i) if (a[i] < pivot) swap(a[i], a[p++]);
    swap(a[p], a[hi]);
    quickSort(a, lo, p - 1); quickSort(a, p + 1, hi);
}

vector<int> countingSort(const vector<int>& a, int maxValue) {
    vector<int> count(maxValue + 1, 0), out;
    for (int x : a) ++count[x];
    for (int v = 0; v <= maxValue; ++v) out.insert(out.end(), count[v], v);
    return out;
}

int main() {
    vector<int> a = {5, 2, 9, 1, 5, 6}, b = a;
    mergeSort(a, 0, a.size());
    quickSort(b, 0, b.size() - 1);
    for (int x : a) cout << x << " ";                          // 1 2 5 5 6 9
    cout << "\\n";
    for (int x : countingSort({3, 0, 2, 3, 1}, 3)) cout << x << " "; // 0 1 2 3 3
}` },
      ],
      java: [
        { title: "Binary search and binary search on the answer", code: `import java.util.*;

public class Searching {
    static int lowerBound(int[] a, int x) {           // first index with a[i] >= x
        int lo = 0, hi = a.length;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (a[mid] < x) lo = mid + 1; else hi = mid;
        }
        return lo;
    }

    // Smallest ship capacity that delivers all weights within 'days' (answer is monotonic).
    static int shipWithinDays(int[] w, int days) {
        int lo = Arrays.stream(w).max().getAsInt(), hi = Arrays.stream(w).sum();
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2, need = 1, load = 0;
            for (int x : w) { if (load + x > mid) { need++; load = 0; } load += x; }
            if (need <= days) hi = mid; else lo = mid + 1;
        }
        return lo;
    }

    public static void main(String[] args) {
        int[] a = {1, 3, 3, 5, 8};
        System.out.println(lowerBound(a, 3) + " " + Arrays.binarySearch(a, 5));     // 1 3
        System.out.println(shipWithinDays(new int[]{1, 2, 3, 4, 5, 6, 7, 8, 9, 10}, 5)); // 15
    }
}` },
        { title: "Merge Sort, Quick Sort and Counting Sort", code: `import java.util.*;

public class Sorting {
    static void mergeSort(int[] a, int lo, int hi) {   // sorts a[lo, hi)
        if (hi - lo < 2) return;
        int mid = (lo + hi) >>> 1;
        mergeSort(a, lo, mid); mergeSort(a, mid, hi);
        int[] merged = new int[hi - lo];
        int i = lo, j = mid, k = 0;
        while (i < mid || j < hi)
            merged[k++] = (j == hi || (i < mid && a[i] <= a[j])) ? a[i++] : a[j++];
        System.arraycopy(merged, 0, a, lo, merged.length);
    }

    static void quickSort(int[] a, int lo, int hi) {   // sorts a[lo..hi], Lomuto partition
        if (lo >= hi) return;
        int pivot = a[hi], p = lo;
        for (int i = lo; i < hi; i++)
            if (a[i] < pivot) { int t = a[i]; a[i] = a[p]; a[p++] = t; }
        int t = a[p]; a[p] = a[hi]; a[hi] = t;
        quickSort(a, lo, p - 1); quickSort(a, p + 1, hi);
    }

    static int[] countingSort(int[] a, int maxValue) {
        int[] count = new int[maxValue + 1], out = new int[a.length];
        for (int x : a) count[x]++;
        for (int v = 0, k = 0; v <= maxValue; v++) while (count[v]-- > 0) out[k++] = v;
        return out;
    }

    public static void main(String[] args) {
        int[] a = {5, 2, 9, 1, 5, 6}, b = a.clone();
        mergeSort(a, 0, a.length);
        quickSort(b, 0, b.length - 1);
        System.out.println(Arrays.toString(a) + " " + Arrays.toString(b));     // [1, 2, 5, 5, 6, 9] twice
        System.out.println(Arrays.toString(countingSort(new int[]{3, 0, 2, 3, 1}, 3))); // [0, 1, 2, 3, 3]
    }
}` },
      ],
      python: [
        { title: "Binary search and binary search on the answer", code: `from bisect import bisect_left

def lower_bound(a, x):              # first index with a[i] >= x
    lo, hi = 0, len(a)
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] < x:
            lo = mid + 1
        else:
            hi = mid
    return lo

def ship_within_days(w, days):      # smallest capacity: the answer is monotonic
    def fits(cap):
        need, load = 1, 0
        for x in w:
            if load + x > cap:
                need, load = need + 1, 0
            load += x
        return need <= days
    lo, hi = max(w), sum(w)
    while lo < hi:
        mid = (lo + hi) // 2
        if fits(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo

a = [1, 3, 3, 5, 8]
print(lower_bound(a, 3), bisect_left(a, 4))           # 1 3
print(ship_within_days(list(range(1, 11)), 5))        # 15` },
        { title: "Merge Sort, Quick Sort and Counting Sort", code: `def merge_sort(a):
    if len(a) < 2:
        return a
    mid = len(a) // 2
    left, right = merge_sort(a[:mid]), merge_sort(a[mid:])
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
    return out + left[i:] + right[j:]

def quick_sort(a, lo=0, hi=None):   # in place, Lomuto partition
    if hi is None:
        hi = len(a) - 1
    if lo >= hi:
        return a
    pivot, p = a[hi], lo
    for i in range(lo, hi):
        if a[i] < pivot:
            a[i], a[p] = a[p], a[i]
            p += 1
    a[p], a[hi] = a[hi], a[p]
    quick_sort(a, lo, p - 1)
    quick_sort(a, p + 1, hi)
    return a

def counting_sort(a, max_value):
    count = [0] * (max_value + 1)
    for x in a:
        count[x] += 1
    return [v for v in range(max_value + 1) for _ in range(count[v])]

print(merge_sort([5, 2, 9, 1, 5, 6]), quick_sort([5, 2, 9, 1, 5, 6]))  # [1, 2, 5, 5, 6, 9] twice
print(counting_sort([3, 0, 2, 3, 1], 3))                              # [0, 1, 2, 3, 3]` },
      ],
    },
  },
  {
    id: "two-pointers", group: DSA_GROUPS[2], title: "Two Pointers & Sliding Window",
    summary: "Move two indices through the data instead of nesting loops: pair-finding, subarray and substring problems in O(n).",
    points: [
      "Opposite ends: on a sorted array, move the left pointer up for a bigger sum and the right one down for a smaller one.",
      "Fast and slow pointers: remove duplicates in place, or find a linked list's middle.",
      "Sliding window: grow the right edge, shrink the left edge while the window breaks the rule.",
      "Fixed-size window: add the item entering and subtract the item leaving, O(1) per step.",
      "Each pointer only moves forward, so the total work is O(n) even with a loop inside.",
    ],
    costs: [["Pair with target sum (sorted)", "O(n)"], ["Longest substring without repeats", "O(n)"], ["Max sum of a window of size k", "O(n)"], ["Brute force over all subarrays", "O(n²)"]],
    apis: { cpp: ["std::vector", "std::unordered_map", "std::max"], java: ["HashMap", "Math.max"], python: ["dict", "enumerate", "max()"] },
    code: {
      cpp: [{ title: "Pair sum, longest unique substring, best window of size k", code: `#include <bits/stdc++.h>
using namespace std;

pair<int, int> pairSum(const vector<int>& a, int target) {   // a is sorted
    int l = 0, r = a.size() - 1;
    while (l < r) {
        int s = a[l] + a[r];
        if (s == target) return {l, r};
        s < target ? ++l : --r;
    }
    return {-1, -1};
}

int longestUnique(const string& s) {                   // variable sliding window
    unordered_map<char, int> last;
    int best = 0;
    for (int l = 0, r = 0; r < (int)s.size(); ++r) {
        if (last.count(s[r]) && last[s[r]] >= l) l = last[s[r]] + 1;
        last[s[r]] = r;
        best = max(best, r - l + 1);
    }
    return best;
}

int maxWindowSum(const vector<int>& a, int k) {        // fixed-size window
    int sum = accumulate(a.begin(), a.begin() + k, 0), best = sum;
    for (int i = k; i < (int)a.size(); ++i) {
        sum += a[i] - a[i - k];
        best = max(best, sum);
    }
    return best;
}

int main() {
    auto [l, r] = pairSum({1, 2, 4, 7, 11, 15}, 15);
    cout << l << " " << r << "\\n";                                  // 2 4
    cout << longestUnique("abcabcbb") << " " << maxWindowSum({2, 1, 5, 1, 3, 2}, 3) << "\\n"; // 3 9
}` }],
      java: [{ title: "Pair sum, longest unique substring, best window of size k", code: `import java.util.*;

public class TwoPointers {
    static int[] pairSum(int[] a, int target) {          // a is sorted
        int l = 0, r = a.length - 1;
        while (l < r) {
            int s = a[l] + a[r];
            if (s == target) return new int[]{l, r};
            if (s < target) l++; else r--;
        }
        return new int[]{-1, -1};
    }

    static int longestUnique(String s) {                  // variable sliding window
        Map<Character, Integer> last = new HashMap<>();
        int best = 0;
        for (int l = 0, r = 0; r < s.length(); r++) {
            Integer seen = last.get(s.charAt(r));
            if (seen != null && seen >= l) l = seen + 1;
            last.put(s.charAt(r), r);
            best = Math.max(best, r - l + 1);
        }
        return best;
    }

    static int maxWindowSum(int[] a, int k) {             // fixed-size window
        int sum = 0;
        for (int i = 0; i < k; i++) sum += a[i];
        int best = sum;
        for (int i = k; i < a.length; i++) {
            sum += a[i] - a[i - k];
            best = Math.max(best, sum);
        }
        return best;
    }

    public static void main(String[] args) {
        System.out.println(Arrays.toString(pairSum(new int[]{1, 2, 4, 7, 11, 15}, 15)));   // [2, 4]
        System.out.println(longestUnique("abcabcbb") + " " + maxWindowSum(new int[]{2, 1, 5, 1, 3, 2}, 3)); // 3 9
    }
}` }],
      python: [{ title: "Pair sum, longest unique substring, best window of size k", code: `def pair_sum(a, target):            # a is sorted
    l, r = 0, len(a) - 1
    while l < r:
        s = a[l] + a[r]
        if s == target:
            return l, r
        if s < target:
            l += 1
        else:
            r -= 1
    return -1, -1

def longest_unique(s):              # variable sliding window
    last, best, l = {}, 0, 0
    for r, c in enumerate(s):
        if last.get(c, -1) >= l:
            l = last[c] + 1
        last[c] = r
        best = max(best, r - l + 1)
    return best

def max_window_sum(a, k):           # fixed-size window
    total = best = sum(a[:k])
    for i in range(k, len(a)):
        total += a[i] - a[i - k]
        best = max(best, total)
    return best

print(pair_sum([1, 2, 4, 7, 11, 15], 15))                          # (2, 4)
print(longest_unique("abcabcbb"), max_window_sum([2, 1, 5, 1, 3, 2], 3))  # 3 9` }],
    },
  },
  {
    id: "recursion-backtracking", group: DSA_GROUPS[2], title: "Recursion & Backtracking",
    summary: "Base cases and the call stack, then backtracking: build a choice, explore it, undo it. Subsets, permutations and N-Queens.",
    points: [
      "Every recursive function needs a base case that stops it, and each call must move toward it.",
      "Each call waits on the call stack: recursion depth n costs O(n) memory (and can overflow).",
      "Backtracking template: choose, recurse, un-choose. It explores a tree of partial solutions.",
      "Prune early: stop exploring a branch as soon as it cannot lead to a valid answer.",
      "n items have 2ⁿ subsets and n! permutations, so these searches are exponential by nature.",
    ],
    costs: [["All subsets", "O(2ⁿ · n)"], ["All permutations", "O(n! · n)"], ["N-Queens (with pruning)", "O(n!) worst case"], ["Recursion depth d", "O(d) stack space"]],
    apis: { cpp: ["std::vector (as the path)", "std::next_permutation"], java: ["ArrayList", "List.copyOf"], python: ["list (as the path)", "itertools.permutations", "itertools.combinations"] },
    code: {
      cpp: [{ title: "Subsets, permutations and N-Queens", code: `#include <bits/stdc++.h>
using namespace std;

void subsets(const vector<int>& a, int i, vector<int>& path, vector<vector<int>>& out) {
    if (i == (int)a.size()) { out.push_back(path); return; }   // base case
    subsets(a, i + 1, path, out);                               // skip a[i]
    path.push_back(a[i]);                                       // choose
    subsets(a, i + 1, path, out);                               // explore
    path.pop_back();                                            // un-choose
}

void permute(vector<int>& a, int start, vector<vector<int>>& out) {
    if (start == (int)a.size()) { out.push_back(a); return; }
    for (int i = start; i < (int)a.size(); ++i) {
        swap(a[start], a[i]);
        permute(a, start + 1, out);
        swap(a[start], a[i]);                                   // undo
    }
}

int queens(int n, int row, vector<bool>& col, vector<bool>& d1, vector<bool>& d2) {
    if (row == n) return 1;
    int count = 0;
    for (int c = 0; c < n; ++c) {
        if (col[c] || d1[row + c] || d2[row - c + n - 1]) continue;   // prune
        col[c] = d1[row + c] = d2[row - c + n - 1] = true;
        count += queens(n, row + 1, col, d1, d2);
        col[c] = d1[row + c] = d2[row - c + n - 1] = false;
    }
    return count;
}

int main() {
    vector<int> a = {1, 2, 3}, path; vector<vector<int>> subs, perms;
    subsets(a, 0, path, subs);
    permute(a, 0, perms);
    int n = 8; vector<bool> col(n), d1(2 * n), d2(2 * n);
    cout << subs.size() << " " << perms.size() << " " << queens(n, 0, col, d1, d2) << "\\n"; // 8 6 92
}` }],
      java: [{ title: "Subsets, permutations and N-Queens", code: `import java.util.*;

public class Backtracking {
    static void subsets(int[] a, int i, Deque<Integer> path, List<List<Integer>> out) {
        if (i == a.length) { out.add(new ArrayList<>(path)); return; }   // base case
        subsets(a, i + 1, path, out);                                     // skip a[i]
        path.addLast(a[i]);                                               // choose
        subsets(a, i + 1, path, out);                                     // explore
        path.removeLast();                                                // un-choose
    }

    static void permute(List<Integer> path, boolean[] used, int[] a, List<List<Integer>> out) {
        if (path.size() == a.length) { out.add(new ArrayList<>(path)); return; }
        for (int i = 0; i < a.length; i++) {
            if (used[i]) continue;
            used[i] = true; path.add(a[i]);
            permute(path, used, a, out);
            path.remove(path.size() - 1); used[i] = false;                // undo
        }
    }

    static int queens(int n, int row, boolean[] col, boolean[] d1, boolean[] d2) {
        if (row == n) return 1;
        int count = 0;
        for (int c = 0; c < n; c++) {
            if (col[c] || d1[row + c] || d2[row - c + n - 1]) continue;  // prune
            col[c] = d1[row + c] = d2[row - c + n - 1] = true;
            count += queens(n, row + 1, col, d1, d2);
            col[c] = d1[row + c] = d2[row - c + n - 1] = false;
        }
        return count;
    }

    public static void main(String[] args) {
        int[] a = {1, 2, 3};
        List<List<Integer>> subs = new ArrayList<>(), perms = new ArrayList<>();
        subsets(a, 0, new ArrayDeque<>(), subs);
        permute(new ArrayList<>(), new boolean[a.length], a, perms);
        int n = 8;
        System.out.println(subs.size() + " " + perms.size() + " " + queens(n, 0, new boolean[n], new boolean[2 * n], new boolean[2 * n])); // 8 6 92
    }
}` }],
      python: [{ title: "Subsets, permutations and N-Queens", code: `def subsets(a):
    out, path = [], []
    def go(i):
        if i == len(a):             # base case
            out.append(path[:])
            return
        go(i + 1)                   # skip a[i]
        path.append(a[i])           # choose
        go(i + 1)                   # explore
        path.pop()                  # un-choose
    go(0)
    return out

def permutations(a):
    out, path, used = [], [], [False] * len(a)
    def go():
        if len(path) == len(a):
            out.append(path[:])
            return
        for i, x in enumerate(a):
            if not used[i]:
                used[i] = True; path.append(x)
                go()
                path.pop(); used[i] = False
    go()
    return out

def n_queens(n):
    cols, d1, d2 = set(), set(), set()
    def go(row):
        if row == n:
            return 1
        count = 0
        for c in range(n):
            if c in cols or row + c in d1 or row - c in d2:
                continue            # prune
            cols.add(c); d1.add(row + c); d2.add(row - c)
            count += go(row + 1)
            cols.remove(c); d1.remove(row + c); d2.remove(row - c)
        return count
    return go(0)

print(len(subsets([1, 2, 3])), len(permutations([1, 2, 3])), n_queens(8))   # 8 6 92` }],
    },
  },
  {
    id: "greedy", group: DSA_GROUPS[2], title: "Greedy Algorithms",
    summary: "Make the locally best choice at each step and never undo it; correct when that choice provably leads to the global optimum.",
    points: [
      "Greedy works when a problem has the greedy-choice property and optimal substructure.",
      "Usually: sort by the right key, then take items one by one.",
      "Interval scheduling: sort by end time and always take the meeting that ends first.",
      "Prove it with an exchange argument: swapping any optimal choice for the greedy one is never worse.",
      "When greedy fails (coin change with coins 1, 3, 4 for 6), use dynamic programming instead.",
    ],
    costs: [["Sort, then one pass", "O(n log n)"], ["Jump game (farthest reach)", "O(n)"], ["Fractional knapsack", "O(n log n)"]],
    apis: { cpp: ["std::sort with a comparator", "std::priority_queue"], java: ["Arrays.sort with Comparator", "PriorityQueue"], python: ["sorted(key=...)", "heapq"] },
    code: {
      cpp: [{ title: "Interval scheduling, jump game and fractional knapsack", code: `#include <bits/stdc++.h>
using namespace std;

int maxMeetings(vector<pair<int, int>> meetings) {      // {start, end}
    sort(meetings.begin(), meetings.end(), [](auto& a, auto& b) { return a.second < b.second; });
    int count = 0, freeAt = INT_MIN;
    for (auto& [s, e] : meetings)
        if (s >= freeAt) { ++count; freeAt = e; }         // take the one ending first
    return count;
}

bool canJump(const vector<int>& a) {                    // keep the farthest reachable index
    int reach = 0;
    for (int i = 0; i < (int)a.size(); ++i) {
        if (i > reach) return false;
        reach = max(reach, i + a[i]);
    }
    return true;
}

double fractionalKnapsack(vector<pair<double, double>> items, double cap) {  // {value, weight}
    sort(items.begin(), items.end(), [](auto& a, auto& b) { return a.first / a.second > b.first / b.second; });
    double total = 0;
    for (auto& [v, w] : items) {
        double take = min(w, cap);
        total += v * take / w; cap -= take;
        if (cap == 0) break;
    }
    return total;
}

int main() {
    cout << maxMeetings({{1, 3}, {2, 4}, {3, 5}, {0, 7}, {5, 9}}) << "\\n";   // 3
    cout << canJump({2, 3, 1, 1, 4}) << canJump({3, 2, 1, 0, 4}) << "\\n";   // 10
    cout << fractionalKnapsack({{60, 10}, {100, 20}, {120, 30}}, 50) << "\\n"; // 240
}` }],
      java: [{ title: "Interval scheduling, jump game and fractional knapsack", code: `import java.util.*;

public class Greedy {
    static int maxMeetings(int[][] meetings) {            // {start, end}
        Arrays.sort(meetings, Comparator.comparingInt(m -> m[1]));
        int count = 0, freeAt = Integer.MIN_VALUE;
        for (int[] m : meetings)
            if (m[0] >= freeAt) { count++; freeAt = m[1]; }   // take the one ending first
        return count;
    }

    static boolean canJump(int[] a) {                     // keep the farthest reachable index
        int reach = 0;
        for (int i = 0; i < a.length; i++) {
            if (i > reach) return false;
            reach = Math.max(reach, i + a[i]);
        }
        return true;
    }

    static double fractionalKnapsack(double[][] items, double cap) {   // {value, weight}
        Arrays.sort(items, (a, b) -> Double.compare(b[0] / b[1], a[0] / a[1]));
        double total = 0;
        for (double[] it : items) {
            double take = Math.min(it[1], cap);
            total += it[0] * take / it[1]; cap -= take;
            if (cap == 0) break;
        }
        return total;
    }

    public static void main(String[] args) {
        System.out.println(maxMeetings(new int[][]{{1, 3}, {2, 4}, {3, 5}, {0, 7}, {5, 9}}));   // 3
        System.out.println(canJump(new int[]{2, 3, 1, 1, 4}) + " " + canJump(new int[]{3, 2, 1, 0, 4})); // true false
        System.out.println(fractionalKnapsack(new double[][]{{60, 10}, {100, 20}, {120, 30}}, 50)); // 240.0
    }
}` }],
      python: [{ title: "Interval scheduling, jump game and fractional knapsack", code: `def max_meetings(meetings):          # [(start, end)]
    count, free_at = 0, float("-inf")
    for s, e in sorted(meetings, key=lambda m: m[1]):
        if s >= free_at:            # take the one ending first
            count, free_at = count + 1, e
    return count

def can_jump(a):                    # keep the farthest reachable index
    reach = 0
    for i, step in enumerate(a):
        if i > reach:
            return False
        reach = max(reach, i + step)
    return True

def fractional_knapsack(items, cap):   # [(value, weight)]
    total = 0.0
    for v, w in sorted(items, key=lambda it: it[0] / it[1], reverse=True):
        take = min(w, cap)
        total += v * take / w
        cap -= take
        if cap == 0:
            break
    return total

print(max_meetings([(1, 3), (2, 4), (3, 5), (0, 7), (5, 9)]))          # 3
print(can_jump([2, 3, 1, 1, 4]), can_jump([3, 2, 1, 0, 4]))            # True False
print(fractional_knapsack([(60, 10), (100, 20), (120, 30)], 50))       # 240.0` }],
    },
  },

  // ─────────────────── 4. Non-Linear & Advanced Data Structures ───────────────────
  {
    id: "trees", group: DSA_GROUPS[3], title: "Trees",
    summary: "Binary trees, Binary Search Trees (BST), depth-first and breadth-first traversals, and the Lowest Common Ancestor (LCA).",
    points: [
      "A binary tree node has at most two children. Height h: O(log n) when balanced, O(n) when skewed.",
      "DFS orders: preorder (node, left, right), inorder (left, node, right), postorder (left, right, node).",
      "BFS (level order) uses a queue and visits the tree one level at a time.",
      "BST rule: left subtree < node < right subtree, so an inorder walk is sorted and search is O(h).",
      "LCA in a binary tree: the first node where p and q are found in different subtrees (or the node is p or q).",
    ],
    costs: [["Traversal (any order)", "O(n)"], ["BST search / insert", "O(h): O(log n) balanced, O(n) skewed"], ["Lowest common ancestor", "O(n)"], ["Balanced BST (library)", "O(log n) per operation"]],
    apis: { cpp: ["std::set / std::map (red-black tree)", "std::queue (for BFS)"], java: ["TreeMap", "TreeSet", "ArrayDeque (for BFS)"], python: ["collections.deque (for BFS)", "bisect on a sorted list"] },
    code: {
      cpp: [{ title: "BST insert, DFS and BFS traversals, LCA", code: `#include <bits/stdc++.h>
using namespace std;

struct TreeNode {
    int val; TreeNode *left = nullptr, *right = nullptr;
    explicit TreeNode(int v) : val(v) {}
};

TreeNode* insert(TreeNode* root, int v) {                 // BST insert, O(h)
    if (!root) return new TreeNode(v);
    if (v < root->val) root->left = insert(root->left, v);
    else root->right = insert(root->right, v);
    return root;
}

void inorder(TreeNode* n, vector<int>& out) {             // DFS: left, node, right
    if (!n) return;
    inorder(n->left, out); out.push_back(n->val); inorder(n->right, out);
}

vector<vector<int>> levels(TreeNode* root) {              // BFS, level by level
    vector<vector<int>> out;
    queue<TreeNode*> q;
    if (root) q.push(root);
    while (!q.empty()) {
        out.emplace_back();
        for (int k = q.size(); k > 0; --k) {
            TreeNode* n = q.front(); q.pop();
            out.back().push_back(n->val);
            if (n->left) q.push(n->left);
            if (n->right) q.push(n->right);
        }
    }
    return out;
}

TreeNode* lca(TreeNode* root, int p, int q) {             // any binary tree
    if (!root || root->val == p || root->val == q) return root;
    TreeNode* l = lca(root->left, p, q);
    TreeNode* r = lca(root->right, p, q);
    return l && r ? root : (l ? l : r);
}

int main() {
    TreeNode* root = nullptr;
    for (int v : {8, 3, 10, 1, 6, 14, 4, 7}) root = insert(root, v);
    vector<int> sorted; inorder(root, sorted);
    for (int v : sorted) cout << v << " ";                           // 1 3 4 6 7 8 10 14
    cout << "\\n" << levels(root).size() << " " << lca(root, 4, 7)->val << "\\n"; // 4 6
}` }],
      java: [{ title: "BST insert, DFS and BFS traversals, LCA", code: `import java.util.*;

public class Trees {
    static class TreeNode {
        int val; TreeNode left, right;
        TreeNode(int val) { this.val = val; }
    }

    static TreeNode insert(TreeNode root, int v) {          // BST insert, O(h)
        if (root == null) return new TreeNode(v);
        if (v < root.val) root.left = insert(root.left, v);
        else root.right = insert(root.right, v);
        return root;
    }

    static void inorder(TreeNode n, List<Integer> out) {    // DFS: left, node, right
        if (n == null) return;
        inorder(n.left, out); out.add(n.val); inorder(n.right, out);
    }

    static List<List<Integer>> levels(TreeNode root) {      // BFS, level by level
        List<List<Integer>> out = new ArrayList<>();
        Queue<TreeNode> q = new ArrayDeque<>();
        if (root != null) q.offer(root);
        while (!q.isEmpty()) {
            List<Integer> level = new ArrayList<>();
            for (int k = q.size(); k > 0; k--) {
                TreeNode n = q.poll();
                level.add(n.val);
                if (n.left != null) q.offer(n.left);
                if (n.right != null) q.offer(n.right);
            }
            out.add(level);
        }
        return out;
    }

    static TreeNode lca(TreeNode root, int p, int q) {      // any binary tree
        if (root == null || root.val == p || root.val == q) return root;
        TreeNode l = lca(root.left, p, q), r = lca(root.right, p, q);
        return l != null && r != null ? root : (l != null ? l : r);
    }

    public static void main(String[] args) {
        TreeNode root = null;
        for (int v : new int[]{8, 3, 10, 1, 6, 14, 4, 7}) root = insert(root, v);
        List<Integer> sorted = new ArrayList<>(); inorder(root, sorted);
        System.out.println(sorted);                                   // [1, 3, 4, 6, 7, 8, 10, 14]
        System.out.println(levels(root) + " " + lca(root, 4, 7).val); // [[8], [3, 10], [1, 6, 14], [4, 7]] 6
        TreeMap<Integer, String> bst = new TreeMap<>(Map.of(5, "e", 1, "a")); // library balanced BST
        System.out.println(bst.firstKey() + " " + bst.ceilingKey(2));         // 1 5
    }
}` }],
      python: [{ title: "BST insert, DFS and BFS traversals, LCA", code: `from collections import deque

class TreeNode:
    def __init__(self, val):
        self.val, self.left, self.right = val, None, None

def insert(root, v):                # BST insert, O(h)
    if not root:
        return TreeNode(v)
    if v < root.val:
        root.left = insert(root.left, v)
    else:
        root.right = insert(root.right, v)
    return root

def inorder(n):                     # DFS: left, node, right
    return inorder(n.left) + [n.val] + inorder(n.right) if n else []

def levels(root):                   # BFS, level by level
    out, q = [], deque([root] if root else [])
    while q:
        level = []
        for _ in range(len(q)):
            n = q.popleft()
            level.append(n.val)
            q.extend(child for child in (n.left, n.right) if child)
        out.append(level)
    return out

def lca(root, p, q):                # any binary tree
    if not root or root.val in (p, q):
        return root
    l, r = lca(root.left, p, q), lca(root.right, p, q)
    return root if l and r else l or r

root = None
for v in [8, 3, 10, 1, 6, 14, 4, 7]:
    root = insert(root, v)
print(inorder(root))                # [1, 3, 4, 6, 7, 8, 10, 14]
print(levels(root), lca(root, 4, 7).val)   # [[8], [3, 10], [1, 6, 14], [4, 7]] 6` }],
    },
  },
  {
    id: "heaps", group: DSA_GROUPS[3], title: "Heaps & Priority Queues",
    summary: "Min-heaps and max-heaps keep the smallest (or largest) item at the top: priority queues and top-K problems.",
    points: [
      "A binary heap is a complete tree stored in an array: children of i are 2i + 1 and 2i + 2.",
      "Push and pop are O(log n); peeking at the top is O(1); building a heap from n items is O(n).",
      "C++ priority_queue is a max-heap by default; Java PriorityQueue and Python heapq are min-heaps.",
      "Top-K largest: keep a min-heap of size k and pop whenever it grows past k. O(n log k).",
      "Merging k sorted lists: push each list's head and repeatedly pop the smallest.",
    ],
    costs: [["Push / pop", "O(log n)"], ["Peek at the top", "O(1)"], ["Heapify n items", "O(n)"], ["Top-K of n items", "O(n log k)"]],
    apis: { cpp: ["std::priority_queue", "std::greater<> (min-heap)", "std::make_heap"], java: ["PriorityQueue", "Comparator.reverseOrder()"], python: ["heapq.heappush", "heapq.heappop", "heapq.heapify", "heapq.nlargest"] },
    code: {
      cpp: [{ title: "Min-heap, max-heap, top-K and top-K frequent", code: `#include <bits/stdc++.h>
using namespace std;

vector<int> topK(const vector<int>& a, int k) {            // k largest, min-heap of size k
    priority_queue<int, vector<int>, greater<int>> heap;
    for (int x : a) {
        heap.push(x);
        if ((int)heap.size() > k) heap.pop();
    }
    vector<int> out;
    while (!heap.empty()) { out.push_back(heap.top()); heap.pop(); }
    return out;                                            // ascending
}

vector<int> topKFrequent(const vector<int>& a, int k) {
    unordered_map<int, int> freq;
    for (int x : a) ++freq[x];
    priority_queue<pair<int, int>> heap;                   // max-heap by count
    for (auto& [v, c] : freq) heap.push({c, v});
    vector<int> out;
    while (k-- > 0) { out.push_back(heap.top().second); heap.pop(); }
    return out;
}

int main() {
    priority_queue<int> maxHeap;                           // max-heap by default
    priority_queue<int, vector<int>, greater<int>> minHeap;
    for (int x : {5, 1, 8, 3}) { maxHeap.push(x); minHeap.push(x); }
    cout << maxHeap.top() << " " << minHeap.top() << "\\n";                // 8 1
    for (int x : topK({3, 2, 1, 5, 6, 4}, 2)) cout << x << " ";            // 5 6
    cout << "\\n";
    for (int x : topKFrequent({1, 1, 1, 2, 2, 3}, 2)) cout << x << " ";    // 1 2
}` }],
      java: [{ title: "Min-heap, max-heap, top-K and top-K frequent", code: `import java.util.*;

public class Heaps {
    static List<Integer> topK(int[] a, int k) {             // k largest, min-heap of size k
        PriorityQueue<Integer> heap = new PriorityQueue<>();
        for (int x : a) {
            heap.offer(x);
            if (heap.size() > k) heap.poll();
        }
        List<Integer> out = new ArrayList<>();
        while (!heap.isEmpty()) out.add(heap.poll());
        return out;                                         // ascending
    }

    static List<Integer> topKFrequent(int[] a, int k) {
        Map<Integer, Integer> freq = new HashMap<>();
        for (int x : a) freq.merge(x, 1, Integer::sum);
        PriorityQueue<Map.Entry<Integer, Integer>> heap = new PriorityQueue<>((x, y) -> y.getValue() - x.getValue());
        heap.addAll(freq.entrySet());
        List<Integer> out = new ArrayList<>();
        while (k-- > 0) out.add(heap.poll().getKey());
        return out;
    }

    public static void main(String[] args) {
        PriorityQueue<Integer> minHeap = new PriorityQueue<>();                     // min-heap by default
        PriorityQueue<Integer> maxHeap = new PriorityQueue<>(Comparator.reverseOrder());
        for (int x : new int[]{5, 1, 8, 3}) { minHeap.offer(x); maxHeap.offer(x); }
        System.out.println(maxHeap.peek() + " " + minHeap.peek());                    // 8 1
        System.out.println(topK(new int[]{3, 2, 1, 5, 6, 4}, 2));                     // [5, 6]
        System.out.println(topKFrequent(new int[]{1, 1, 1, 2, 2, 3}, 2));             // [1, 2]
    }
}` }],
      python: [{ title: "Min-heap, max-heap, top-K and top-K frequent", code: `import heapq
from collections import Counter

def top_k(a, k):                    # k largest, min-heap of size k
    heap = []
    for x in a:
        heapq.heappush(heap, x)
        if len(heap) > k:
            heapq.heappop(heap)
    return sorted(heap)

def top_k_frequent(a, k):
    return [v for v, _ in Counter(a).most_common(k)]

nums = [5, 1, 8, 3]
min_heap = nums[:]
heapq.heapify(min_heap)             # O(n)
max_heap = [-x for x in nums]       # max-heap: push negated values
heapq.heapify(max_heap)
print(-max_heap[0], min_heap[0])                      # 8 1
print(top_k([3, 2, 1, 5, 6, 4], 2), heapq.nlargest(2, [3, 2, 1, 5, 6, 4]))   # [5, 6] [6, 5]
print(top_k_frequent([1, 1, 1, 2, 2, 3], 2))          # [1, 2]` }],
    },
  },
  {
    id: "graphs", group: DSA_GROUPS[3], title: "Graphs",
    summary: "Adjacency lists and matrices, BFS and DFS, shortest paths (Dijkstra, Bellman-Ford), topological sort and Disjoint Set Union.",
    points: [
      "Adjacency list: O(V + E) memory, best for sparse graphs. Adjacency matrix: O(V²), O(1) edge lookup.",
      "BFS finds shortest paths in unweighted graphs; DFS explores deep first (cycles, components).",
      "Dijkstra: shortest paths with non-negative weights, using a min-heap. O((V + E) log V).",
      "Bellman-Ford: relax every edge V − 1 times; handles negative weights and detects negative cycles. O(V · E).",
      "Topological sort (Kahn): repeatedly take nodes with no incoming edges; only for DAGs.",
      "Union-Find with path compression and union by size: near O(1) per operation (inverse Ackermann).",
    ],
    costs: [["BFS / DFS", "O(V + E)"], ["Dijkstra (binary heap)", "O((V + E) log V)"], ["Bellman-Ford", "O(V · E)"], ["Topological sort", "O(V + E)"], ["Union-Find per operation", "≈ O(1) amortised"]],
    apis: { cpp: ["std::vector<vector<int>> (adjacency list)", "std::queue", "std::priority_queue"], java: ["List<List<int[]>>", "ArrayDeque", "PriorityQueue"], python: ["collections.defaultdict(list)", "collections.deque", "heapq", "graphlib.TopologicalSorter"] },
    code: {
      cpp: [
        { title: "BFS, DFS and topological sort", code: `#include <bits/stdc++.h>
using namespace std;

vector<int> bfsDistances(const vector<vector<int>>& g, int src) {   // unweighted shortest paths
    vector<int> dist(g.size(), -1);
    queue<int> q; q.push(src); dist[src] = 0;
    while (!q.empty()) {
        int u = q.front(); q.pop();
        for (int v : g[u]) if (dist[v] == -1) { dist[v] = dist[u] + 1; q.push(v); }
    }
    return dist;
}

void dfs(const vector<vector<int>>& g, int u, vector<bool>& seen, vector<int>& order) {
    seen[u] = true; order.push_back(u);
    for (int v : g[u]) if (!seen[v]) dfs(g, v, seen, order);
}

vector<int> topoSort(int n, const vector<pair<int, int>>& edges) {  // Kahn's algorithm
    vector<vector<int>> g(n); vector<int> indeg(n, 0), order;
    for (auto [u, v] : edges) { g[u].push_back(v); ++indeg[v]; }
    queue<int> q;
    for (int i = 0; i < n; ++i) if (indeg[i] == 0) q.push(i);
    while (!q.empty()) {
        int u = q.front(); q.pop(); order.push_back(u);
        for (int v : g[u]) if (--indeg[v] == 0) q.push(v);
    }
    return order;                       // size < n means the graph has a cycle
}

int main() {
    vector<vector<int>> g = {{1, 2}, {3}, {3}, {4}, {}};      // adjacency list
    for (int d : bfsDistances(g, 0)) cout << d << " ";      // 0 1 1 2 3
    vector<bool> seen(g.size()); vector<int> order; dfs(g, 0, seen, order);
    cout << "\\n" << order.size() << "\\n";                  // 5
    for (int u : topoSort(4, {{0, 1}, {0, 2}, {1, 3}, {2, 3}})) cout << u << " "; // 0 1 2 3
}` },
        { title: "Dijkstra, Bellman-Ford and Union-Find", code: `#include <bits/stdc++.h>
using namespace std;
const long long INF = LLONG_MAX / 4;

vector<long long> dijkstra(const vector<vector<pair<int, int>>>& g, int src) {  // {to, weight}
    vector<long long> dist(g.size(), INF);
    priority_queue<pair<long long, int>, vector<pair<long long, int>>, greater<>> pq;
    dist[src] = 0; pq.push({0, src});
    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();
        if (d > dist[u]) continue;                      // stale entry
        for (auto [v, w] : g[u])
            if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; pq.push({dist[v], v}); }
    }
    return dist;
}

// Returns false when a negative cycle is reachable.
bool bellmanFord(int n, const vector<array<int, 3>>& edges, int src, vector<long long>& dist) {
    dist.assign(n, INF); dist[src] = 0;
    for (int i = 0; i < n - 1; ++i)
        for (auto [u, v, w] : edges)
            if (dist[u] != INF && dist[u] + w < dist[v]) dist[v] = dist[u] + w;
    for (auto [u, v, w] : edges)
        if (dist[u] != INF && dist[u] + w < dist[v]) return false;
    return true;
}

struct DSU {
    vector<int> parent, size;
    explicit DSU(int n) : parent(n), size(n, 1) { iota(parent.begin(), parent.end(), 0); }
    int find(int x) { return parent[x] == x ? x : parent[x] = find(parent[x]); }   // path compression
    bool unite(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return false;
        if (size[a] < size[b]) swap(a, b);                                         // union by size
        parent[b] = a; size[a] += size[b];
        return true;
    }
};

int main() {
    vector<vector<pair<int, int>>> g(4);
    g[0] = {{1, 4}, {2, 1}}; g[2] = {{1, 2}, {3, 5}}; g[1] = {{3, 1}};
    for (long long d : dijkstra(g, 0)) cout << d << " ";                        // 0 3 1 4
    vector<long long> dist;
    cout << "\\n" << bellmanFord(3, {{0, 1, 4}, {0, 2, 5}, {1, 2, -2}}, 0, dist) << " " << dist[2] << "\\n"; // 1 2
    DSU dsu(5); dsu.unite(0, 1); dsu.unite(3, 4);
    cout << (dsu.find(0) == dsu.find(1)) << (dsu.find(1) == dsu.find(3)) << "\\n";   // 10
}` },
      ],
      java: [
        { title: "BFS, DFS and topological sort", code: `import java.util.*;

public class GraphTraversal {
    static int[] bfsDistances(List<List<Integer>> g, int src) {   // unweighted shortest paths
        int[] dist = new int[g.size()];
        Arrays.fill(dist, -1);
        Deque<Integer> q = new ArrayDeque<>(List.of(src));
        dist[src] = 0;
        while (!q.isEmpty()) {
            int u = q.poll();
            for (int v : g.get(u)) if (dist[v] == -1) { dist[v] = dist[u] + 1; q.offer(v); }
        }
        return dist;
    }

    static void dfs(List<List<Integer>> g, int u, boolean[] seen, List<Integer> order) {
        seen[u] = true; order.add(u);
        for (int v : g.get(u)) if (!seen[v]) dfs(g, v, seen, order);
    }

    static List<Integer> topoSort(int n, int[][] edges) {          // Kahn's algorithm
        List<List<Integer>> g = new ArrayList<>();
        for (int i = 0; i < n; i++) g.add(new ArrayList<>());
        int[] indeg = new int[n];
        for (int[] e : edges) { g.get(e[0]).add(e[1]); indeg[e[1]]++; }
        Deque<Integer> q = new ArrayDeque<>();
        for (int i = 0; i < n; i++) if (indeg[i] == 0) q.offer(i);
        List<Integer> order = new ArrayList<>();
        while (!q.isEmpty()) {
            int u = q.poll(); order.add(u);
            for (int v : g.get(u)) if (--indeg[v] == 0) q.offer(v);
        }
        return order;                       // size < n means the graph has a cycle
    }

    public static void main(String[] args) {
        List<List<Integer>> g = List.of(List.of(1, 2), List.of(3), List.of(3), List.of(4), List.of());
        System.out.println(Arrays.toString(bfsDistances(g, 0)));             // [0, 1, 1, 2, 3]
        List<Integer> order = new ArrayList<>(); dfs(g, 0, new boolean[g.size()], order);
        System.out.println(order);                                           // [0, 1, 3, 4, 2]
        System.out.println(topoSort(4, new int[][]{{0, 1}, {0, 2}, {1, 3}, {2, 3}})); // [0, 1, 2, 3]
    }
}` },
        { title: "Dijkstra, Bellman-Ford and Union-Find", code: `import java.util.*;

public class ShortestPaths {
    static long[] dijkstra(List<List<int[]>> g, int src) {             // edges {to, weight}
        long[] dist = new long[g.size()];
        Arrays.fill(dist, Long.MAX_VALUE);
        PriorityQueue<long[]> pq = new PriorityQueue<>(Comparator.comparingLong(x -> x[0]));
        dist[src] = 0; pq.offer(new long[]{0, src});
        while (!pq.isEmpty()) {
            long[] top = pq.poll();
            int u = (int) top[1];
            if (top[0] > dist[u]) continue;                               // stale entry
            for (int[] e : g.get(u))
                if (dist[u] + e[1] < dist[e[0]]) { dist[e[0]] = dist[u] + e[1]; pq.offer(new long[]{dist[e[0]], e[0]}); }
        }
        return dist;
    }

    // Returns null when a negative cycle is reachable.
    static long[] bellmanFord(int n, int[][] edges, int src) {          // edges {u, v, w}
        long inf = Long.MAX_VALUE / 4;
        long[] dist = new long[n];
        Arrays.fill(dist, inf); dist[src] = 0;
        for (int i = 0; i < n - 1; i++)
            for (int[] e : edges)
                if (dist[e[0]] != inf && dist[e[0]] + e[2] < dist[e[1]]) dist[e[1]] = dist[e[0]] + e[2];
        for (int[] e : edges)
            if (dist[e[0]] != inf && dist[e[0]] + e[2] < dist[e[1]]) return null;
        return dist;
    }

    static class DSU {
        int[] parent, size;
        DSU(int n) { parent = new int[n]; size = new int[n]; for (int i = 0; i < n; i++) { parent[i] = i; size[i] = 1; } }
        int find(int x) { return parent[x] == x ? x : (parent[x] = find(parent[x])); }   // path compression
        boolean union(int a, int b) {
            a = find(a); b = find(b);
            if (a == b) return false;
            if (size[a] < size[b]) { int t = a; a = b; b = t; }                     // union by size
            parent[b] = a; size[a] += size[b];
            return true;
        }
    }

    public static void main(String[] args) {
        List<List<int[]>> g = new ArrayList<>();
        for (int i = 0; i < 4; i++) g.add(new ArrayList<>());
        g.get(0).add(new int[]{1, 4}); g.get(0).add(new int[]{2, 1});
        g.get(2).add(new int[]{1, 2}); g.get(2).add(new int[]{3, 5}); g.get(1).add(new int[]{3, 1});
        System.out.println(Arrays.toString(dijkstra(g, 0)));                                 // [0, 3, 1, 4]
        System.out.println(Arrays.toString(bellmanFord(3, new int[][]{{0, 1, 4}, {0, 2, 5}, {1, 2, -2}}, 0))); // [0, 4, 2]
        DSU dsu = new DSU(5); dsu.union(0, 1); dsu.union(3, 4);
        System.out.println((dsu.find(0) == dsu.find(1)) + " " + (dsu.find(1) == dsu.find(3)));  // true false
    }
}` },
      ],
      python: [
        { title: "BFS, DFS and topological sort", code: `from collections import deque
from graphlib import TopologicalSorter

def bfs_distances(g, src):          # unweighted shortest paths
    dist = {src: 0}
    q = deque([src])
    while q:
        u = q.popleft()
        for v in g[u]:
            if v not in dist:
                dist[v] = dist[u] + 1
                q.append(v)
    return dist

def dfs(g, u, seen=None):
    seen = seen if seen is not None else []
    seen.append(u)
    for v in g[u]:
        if v not in seen:
            dfs(g, v, seen)
    return seen

def topo_sort(n, edges):            # Kahn's algorithm
    g, indeg = [[] for _ in range(n)], [0] * n
    for u, v in edges:
        g[u].append(v)
        indeg[v] += 1
    q = deque(i for i in range(n) if indeg[i] == 0)
    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in g[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return order                    # shorter than n means a cycle

g = {0: [1, 2], 1: [3], 2: [3], 3: [4], 4: []}
print(bfs_distances(g, 0))          # {0: 0, 1: 1, 2: 1, 3: 2, 4: 3}
print(dfs(g, 0))                    # [0, 1, 3, 4, 2]
print(topo_sort(4, [(0, 1), (0, 2), (1, 3), (2, 3)]))                  # [0, 1, 2, 3]
print(list(TopologicalSorter({1: {0}, 2: {0}, 3: {1, 2}}).static_order()))   # [0, 1, 2, 3]` },
        { title: "Dijkstra, Bellman-Ford and Union-Find", code: `import heapq

def dijkstra(g, src):               # g[u] = [(v, weight)], weights >= 0
    dist = {u: float("inf") for u in g}
    dist[src] = 0
    pq = [(0, src)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]:
            continue                # stale entry
        for v, w in g[u]:
            if d + w < dist[v]:
                dist[v] = d + w
                heapq.heappush(pq, (dist[v], v))
    return dist

def bellman_ford(n, edges, src):    # None when a negative cycle is reachable
    dist = [float("inf")] * n
    dist[src] = 0
    for _ in range(n - 1):
        for u, v, w in edges:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
    if any(dist[u] + w < dist[v] for u, v, w in edges):
        return None
    return dist

class DSU:
    def __init__(self, n):
        self.parent, self.size = list(range(n)), [1] * n
    def find(self, x):
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]   # path halving
            x = self.parent[x]
        return x
    def union(self, a, b):
        a, b = self.find(a), self.find(b)
        if a == b:
            return False
        if self.size[a] < self.size[b]:
            a, b = b, a                                     # union by size
        self.parent[b] = a
        self.size[a] += self.size[b]
        return True

g = {0: [(1, 4), (2, 1)], 1: [(3, 1)], 2: [(1, 2), (3, 5)], 3: []}
print(dijkstra(g, 0))                                        # {0: 0, 1: 3, 2: 1, 3: 4}
print(bellman_ford(3, [(0, 1, 4), (0, 2, 5), (1, 2, -2)], 0))   # [0, 4, 2]
dsu = DSU(5); dsu.union(0, 1); dsu.union(3, 4)
print(dsu.find(0) == dsu.find(1), dsu.find(1) == dsu.find(3))   # True False` },
      ],
    },
  },
  {
    id: "advanced-trees", group: DSA_GROUPS[3], title: "Advanced Trees",
    summary: "Tries (prefix trees) for words and prefixes, Segment Trees and Fenwick Trees (Binary Indexed Trees) for range queries with updates.",
    points: [
      "A trie stores one character per edge: insert and search a word of length L in O(L), shared prefixes stored once.",
      "A segment tree stores each range's aggregate (sum, min, max): point update and range query in O(log n).",
      "A Fenwick tree stores prefix sums in a compact array using the lowest set bit (i & -i): O(log n), less code.",
      "Use a Fenwick tree for prefix sums with updates; a segment tree for min, max or any associative operation.",
      "Both beat recomputing a range (O(n)) or rebuilding prefix sums after every update (O(n)).",
    ],
    costs: [["Trie insert / search (length L)", "O(L)"], ["Segment tree update / query", "O(log n)"], ["Fenwick update / prefix sum", "O(log n)"], ["Build a segment tree", "O(n)"]],
    apis: { cpp: ["std::array<Node*, 26>", "std::vector"], java: ["Node[] children", "int[] tree"], python: ["dict children", "list"] },
    code: {
      cpp: [{ title: "Trie, segment tree and Fenwick tree", code: `#include <bits/stdc++.h>
using namespace std;

struct Trie {
    struct Node { array<Node*, 26> next{}; bool end = false; };
    Node* root = new Node();
    void insert(const string& w) {
        Node* n = root;
        for (char c : w) { if (!n->next[c - 'a']) n->next[c - 'a'] = new Node(); n = n->next[c - 'a']; }
        n->end = true;
    }
    Node* walk(const string& s) {
        Node* n = root;
        for (char c : s) { n = n->next[c - 'a']; if (!n) return nullptr; }
        return n;
    }
    bool search(const string& w) { Node* n = walk(w); return n && n->end; }
    bool startsWith(const string& p) { return walk(p) != nullptr; }
};

struct SegmentTree {                                  // range sum, iterative
    int n; vector<long long> t;
    explicit SegmentTree(const vector<int>& a) : n(a.size()), t(2 * a.size()) {
        for (int i = 0; i < n; ++i) t[n + i] = a[i];
        for (int i = n - 1; i > 0; --i) t[i] = t[2 * i] + t[2 * i + 1];
    }
    void update(int i, int v) { for (t[i += n] = v; i > 1; i >>= 1) t[i >> 1] = t[i] + t[i ^ 1]; }
    long long query(int l, int r) {                   // sum of [l, r)
        long long s = 0;
        for (l += n, r += n; l < r; l >>= 1, r >>= 1) {
            if (l & 1) s += t[l++];
            if (r & 1) s += t[--r];
        }
        return s;
    }
};

struct Fenwick {                                      // 1-indexed prefix sums
    vector<long long> bit;
    explicit Fenwick(int n) : bit(n + 1, 0) {}
    void add(int i, long long d) { for (; i < (int)bit.size(); i += i & -i) bit[i] += d; }
    long long prefix(int i) { long long s = 0; for (; i > 0; i -= i & -i) s += bit[i]; return s; }
};

int main() {
    Trie trie; trie.insert("apple");
    cout << trie.search("apple") << trie.search("app") << trie.startsWith("app") << "\\n"; // 101
    SegmentTree st({1, 3, 5, 7, 9});
    cout << st.query(1, 4) << " "; st.update(2, 10); cout << st.query(1, 4) << "\\n";      // 15 20
    Fenwick fw(5);
    for (int i = 1; i <= 5; ++i) fw.add(i, 2 * i - 1);                                     // 1 3 5 7 9
    cout << fw.prefix(4) - fw.prefix(1) << "\\n";                                          // 15
}` }],
      java: [{ title: "Trie, segment tree and Fenwick tree", code: `public class AdvancedTrees {
    static class Trie {
        static class Node { Node[] next = new Node[26]; boolean end; }
        final Node root = new Node();
        void insert(String w) {
            Node n = root;
            for (char c : w.toCharArray()) {
                if (n.next[c - 'a'] == null) n.next[c - 'a'] = new Node();
                n = n.next[c - 'a'];
            }
            n.end = true;
        }
        Node walk(String s) {
            Node n = root;
            for (char c : s.toCharArray()) { n = n.next[c - 'a']; if (n == null) return null; }
            return n;
        }
        boolean search(String w) { Node n = walk(w); return n != null && n.end; }
        boolean startsWith(String p) { return walk(p) != null; }
    }

    static class SegmentTree {                       // range sum, iterative
        final int n; final long[] t;
        SegmentTree(int[] a) {
            n = a.length; t = new long[2 * n];
            for (int i = 0; i < n; i++) t[n + i] = a[i];
            for (int i = n - 1; i > 0; i--) t[i] = t[2 * i] + t[2 * i + 1];
        }
        void update(int i, int v) { for (t[i += n] = v; i > 1; i >>= 1) t[i >> 1] = t[i] + t[i ^ 1]; }
        long query(int l, int r) {                   // sum of [l, r)
            long s = 0;
            for (l += n, r += n; l < r; l >>= 1, r >>= 1) {
                if ((l & 1) == 1) s += t[l++];
                if ((r & 1) == 1) s += t[--r];
            }
            return s;
        }
    }

    static class Fenwick {                           // 1-indexed prefix sums
        final long[] bit;
        Fenwick(int n) { bit = new long[n + 1]; }
        void add(int i, long d) { for (; i < bit.length; i += i & -i) bit[i] += d; }
        long prefix(int i) { long s = 0; for (; i > 0; i -= i & -i) s += bit[i]; return s; }
    }

    public static void main(String[] args) {
        Trie trie = new Trie(); trie.insert("apple");
        System.out.println(trie.search("apple") + " " + trie.search("app") + " " + trie.startsWith("app")); // true false true
        SegmentTree st = new SegmentTree(new int[]{1, 3, 5, 7, 9});
        long before = st.query(1, 4); st.update(2, 10);
        System.out.println(before + " " + st.query(1, 4));                                                 // 15 20
        Fenwick fw = new Fenwick(5);
        for (int i = 1; i <= 5; i++) fw.add(i, 2 * i - 1);                                                 // 1 3 5 7 9
        System.out.println(fw.prefix(4) - fw.prefix(1));                                                   // 15
    }
}` }],
      python: [{ title: "Trie, segment tree and Fenwick tree", code: `class Trie:
    def __init__(self):
        self.root = {}
    def insert(self, word):
        node = self.root
        for c in word:
            node = node.setdefault(c, {})
        node["$"] = True            # end of a word
    def _walk(self, s):
        node = self.root
        for c in s:
            if c not in node:
                return None
            node = node[c]
        return node
    def search(self, word):
        node = self._walk(word)
        return node is not None and "$" in node
    def starts_with(self, prefix):
        return self._walk(prefix) is not None

class SegmentTree:                  # range sum, iterative
    def __init__(self, a):
        self.n = len(a)
        self.t = [0] * self.n + list(a)
        for i in range(self.n - 1, 0, -1):
            self.t[i] = self.t[2 * i] + self.t[2 * i + 1]
    def update(self, i, v):
        i += self.n
        self.t[i] = v
        while i > 1:
            i //= 2
            self.t[i] = self.t[2 * i] + self.t[2 * i + 1]
    def query(self, l, r):          # sum of [l, r)
        s, l, r = 0, l + self.n, r + self.n
        while l < r:
            if l & 1:
                s += self.t[l]; l += 1
            if r & 1:
                r -= 1; s += self.t[r]
            l //= 2; r //= 2
        return s

class Fenwick:                      # 1-indexed prefix sums
    def __init__(self, n):
        self.bit = [0] * (n + 1)
    def add(self, i, d):
        while i < len(self.bit):
            self.bit[i] += d
            i += i & -i
    def prefix(self, i):
        s = 0
        while i > 0:
            s += self.bit[i]
            i -= i & -i
        return s

trie = Trie(); trie.insert("apple")
print(trie.search("apple"), trie.search("app"), trie.starts_with("app"))   # True False True
st = SegmentTree([1, 3, 5, 7, 9])
before = st.query(1, 4); st.update(2, 10)
print(before, st.query(1, 4))                                              # 15 20
fw = Fenwick(5)
for i in range(1, 6):
    fw.add(i, 2 * i - 1)            # 1 3 5 7 9
print(fw.prefix(4) - fw.prefix(1))                                         # 15` }],
    },
  },

  // ───────────────────────── 5. Optimization Paradigms ─────────────────────────
  {
    id: "dp", group: DSA_GROUPS[4], title: "Dynamic Programming (DP)",
    summary: "Memoization (top-down) and tabulation (bottom-up), 1D and 2D DP, knapsack problems and subsequence patterns.",
    points: [
      "DP fits when a problem has overlapping subproblems and optimal substructure.",
      "Define the state (what dp[i] or dp[i][j] means), the transition, the base cases and the answer.",
      "Top-down: plain recursion plus a memo table. Bottom-up: fill a table in an order where inputs are ready.",
      "0/1 knapsack: dp[w] = max(dp[w], dp[w − weight] + value), looping w downward so each item is used once.",
      "Subsequences (LCS, LIS): dp over prefixes of the strings or arrays. Roll rows to cut memory to O(n).",
    ],
    costs: [["Fibonacci / climbing stairs", "O(n) time, O(1) space"], ["0/1 knapsack (n items, capacity W)", "O(n · W)"], ["Longest common subsequence", "O(n · m)"], ["Longest increasing subsequence", "O(n log n) with binary search"]],
    apis: { cpp: ["std::vector (tables)", "std::lower_bound (LIS)"], java: ["int[] / int[][] tables", "Arrays.fill", "HashMap (memo)"], python: ["functools.cache", "list tables", "bisect.bisect_left (LIS)"] },
    code: {
      cpp: [{ title: "Memoization, tabulation, 0/1 knapsack, LCS and LIS", code: `#include <bits/stdc++.h>
using namespace std;

long long ways(int n, vector<long long>& memo) {           // top-down: climbing 1 or 2 steps
    if (n <= 1) return 1;
    if (memo[n] != -1) return memo[n];
    return memo[n] = ways(n - 1, memo) + ways(n - 2, memo);
}

int knapsack(const vector<int>& wt, const vector<int>& val, int cap) {   // bottom-up, 1D
    vector<int> dp(cap + 1, 0);
    for (size_t i = 0; i < wt.size(); ++i)
        for (int w = cap; w >= wt[i]; --w)                  // downward: each item once
            dp[w] = max(dp[w], dp[w - wt[i]] + val[i]);
    return dp[cap];
}

int lcs(const string& a, const string& b) {                // 2D table over prefixes
    vector<vector<int>> dp(a.size() + 1, vector<int>(b.size() + 1, 0));
    for (size_t i = 1; i <= a.size(); ++i)
        for (size_t j = 1; j <= b.size(); ++j)
            dp[i][j] = a[i - 1] == b[j - 1] ? dp[i - 1][j - 1] + 1 : max(dp[i - 1][j], dp[i][j - 1]);
    return dp[a.size()][b.size()];
}

int lis(const vector<int>& a) {                            // patience sorting, O(n log n)
    vector<int> tails;
    for (int x : a) {
        auto it = lower_bound(tails.begin(), tails.end(), x);
        if (it == tails.end()) tails.push_back(x); else *it = x;
    }
    return tails.size();
}

int main() {
    vector<long long> memo(51, -1);
    cout << ways(10, memo) << " " << knapsack({1, 3, 4, 5}, {1, 4, 5, 7}, 7) << "\\n";   // 89 9
    cout << lcs("abcde", "ace") << " " << lis({10, 9, 2, 5, 3, 7, 101, 18}) << "\\n";     // 3 4
}` }],
      java: [{ title: "Memoization, tabulation, 0/1 knapsack, LCS and LIS", code: `import java.util.*;

public class DynamicProgramming {
    static long ways(int n, long[] memo) {                  // top-down: climbing 1 or 2 steps
        if (n <= 1) return 1;
        if (memo[n] != 0) return memo[n];
        return memo[n] = ways(n - 1, memo) + ways(n - 2, memo);
    }

    static int knapsack(int[] wt, int[] val, int cap) {     // bottom-up, 1D
        int[] dp = new int[cap + 1];
        for (int i = 0; i < wt.length; i++)
            for (int w = cap; w >= wt[i]; w--)              // downward: each item once
                dp[w] = Math.max(dp[w], dp[w - wt[i]] + val[i]);
        return dp[cap];
    }

    static int lcs(String a, String b) {                    // 2D table over prefixes
        int[][] dp = new int[a.length() + 1][b.length() + 1];
        for (int i = 1; i <= a.length(); i++)
            for (int j = 1; j <= b.length(); j++)
                dp[i][j] = a.charAt(i - 1) == b.charAt(j - 1) ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
        return dp[a.length()][b.length()];
    }

    static int lis(int[] a) {                               // patience sorting, O(n log n)
        int[] tails = new int[a.length];
        int size = 0;
        for (int x : a) {
            int lo = 0, hi = size;
            while (lo < hi) { int mid = (lo + hi) >>> 1; if (tails[mid] < x) lo = mid + 1; else hi = mid; }
            tails[lo] = x;
            if (lo == size) size++;
        }
        return size;
    }

    public static void main(String[] args) {
        System.out.println(ways(10, new long[51]) + " " + knapsack(new int[]{1, 3, 4, 5}, new int[]{1, 4, 5, 7}, 7)); // 89 9
        System.out.println(lcs("abcde", "ace") + " " + lis(new int[]{10, 9, 2, 5, 3, 7, 101, 18}));                // 3 4
    }
}` }],
      python: [{ title: "Memoization, tabulation, 0/1 knapsack, LCS and LIS", code: `from functools import cache
from bisect import bisect_left

@cache                              # top-down: climbing 1 or 2 steps
def ways(n):
    return 1 if n <= 1 else ways(n - 1) + ways(n - 2)

def knapsack(wt, val, cap):         # bottom-up, 1D
    dp = [0] * (cap + 1)
    for w_i, v_i in zip(wt, val):
        for w in range(cap, w_i - 1, -1):      # downward: each item once
            dp[w] = max(dp[w], dp[w - w_i] + v_i)
    return dp[cap]

def lcs(a, b):                      # 2D table over prefixes
    dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            dp[i][j] = dp[i - 1][j - 1] + 1 if a[i - 1] == b[j - 1] else max(dp[i - 1][j], dp[i][j - 1])
    return dp[-1][-1]

def lis(a):                         # patience sorting, O(n log n)
    tails = []
    for x in a:
        i = bisect_left(tails, x)
        if i == len(tails):
            tails.append(x)
        else:
            tails[i] = x
    return len(tails)

print(ways(10), knapsack([1, 3, 4, 5], [1, 4, 5, 7], 7))     # 89 9
print(lcs("abcde", "ace"), lis([10, 9, 2, 5, 3, 7, 101, 18]))  # 3 4` }],
    },
  },
];
