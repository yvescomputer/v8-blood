#define V8_USE_DEFAULT_HASHER_SECRET 0
#include "third_party/rapidhash-v8/secret.h"
#include <cstdio>
#include <cstdint>
#include <string>
#include <vector>
#include <iostream>
// hash<TAB>hexbytes<TAB>seed(hex): prints rapidhash with derived secrets of seed, low 30 bits usable
int main() {
  std::string op; std::string hexs; std::string seed;
  std::string line;
  while (std::getline(std::cin, line)) {
    size_t t1 = line.find('\t'), t2 = line.find('\t', t1 + 1);
    std::string h = line.substr(t1 + 1, t2 - t1 - 1);
    uint64_t s = std::stoull(line.substr(t2 + 1), nullptr, 16);
    std::vector<uint8_t> b;
    for (size_t i = 0; i + 1 < h.size(); i += 2) b.push_back(std::stoi(h.substr(i, 2), nullptr, 16));
    size_t n = b.size(); b.push_back(0);
    uint64_t sec[3];
    if (s % 16 == 0) rapidhash_make_secret(s, sec); else for (int i = 0; i < 3; i++) sec[i] = RAPIDHASH_DEFAULT_SECRET[i];
    printf("%016lx %016lx\n", (unsigned long)sec[0], (unsigned long)rapidhash(b.data(), n, s, sec));
  }
}
