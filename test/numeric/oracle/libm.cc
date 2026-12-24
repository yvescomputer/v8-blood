#define LIBC_MATH (LIBC_MATH_NO_ERRNO | LIBC_MATH_NO_EXCEPT | LIBC_MATH_ASSUME_ROUND_NEAREST_ONLY)
#include "shared/math.h"
#include <cstdio>
#include <cstdint>
#include <cstring>
#include <string>
#include <iostream>
namespace S = LIBC_NAMESPACE::shared;
namespace v8::base::ieee754 {
double acosh(double);
double asinh(double);
double atanh(double);
}
static double D(uint64_t b) { double d; memcpy(&d, &b, 8); return d; }
static uint64_t B(double d) { uint64_t b; memcpy(&b, &d, 8); return b; }
int main() {
  std::string op; std::string a, b;
  std::string line;
  while (std::getline(std::cin, line)) {
    size_t t1 = line.find('\t'), t2 = line.find('\t', t1 + 1);
    op = line.substr(0, t1);
    double x = D(std::stoull(line.substr(t1 + 1, 16), nullptr, 16)), y = 0, r = 0;
    if (t2 != std::string::npos) y = D(std::stoull(line.substr(t2 + 1), nullptr, 16));
#define F(n) else if (op == #n) r = S::n(x);
    if (op == "pow") r = S::pow(x, y);
    else if (op == "atan2") r = S::atan2(x, y);
    F(acos) F(asin) F(atan) F(cos) F(exp) F(log) F(log1p) F(log2) F(log10) F(expm1) F(cbrt) F(sin) F(tan) F(cosh) F(sinh) F(tanh) F(exp2) F(exp10)
#define G(n) else if (op == #n) r = v8::base::ieee754::n(x);
    G(acosh) G(asinh) G(atanh)
    if (r != r) puts("nan"); else printf("%016lx\n", (unsigned long)B(r));
  }
}
