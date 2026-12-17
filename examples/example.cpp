#include <algorithm>
#include <iostream>
#include <memory>
#include <string>
#include <vector>
#include "local_header.h"

#define MAX_SIZE 100
#define SQUARE(x) ((x) * (x))
#ifdef DEBUG
#  define LOG(msg) std::cerr << msg << std::endl
#else
#  define LOG(msg)
#endif

/**
 * Doxygen comment.
 * @param a first value
 * @return the sum
 */
int add(int a, int b);

// A line comment
namespace demo {

constexpr double kRatio = 3.14159;
constexpr int kHex = 0xFF;
constexpr long long kBig = 1'000'000LL;
const char* const kText = "Hello, \"world\"\n";
const char kLetter = 'x';
const char* kRaw = R"(raw "string" \n)";

enum class Level { Low, Medium, High };

template <typename T, std::size_t N = 4>
class Buffer {
public:
    explicit Buffer(std::size_t size) : size_(size), data_(new T[size]) {}
    Buffer(const Buffer&) = delete;
    Buffer& operator=(const Buffer&) = delete;
    virtual ~Buffer() { delete[] data_; }

    T& operator[](std::size_t i) { return data_[i]; }
    [[nodiscard]] std::size_t size() const noexcept { return size_; }

protected:
    std::size_t size_;

private:
    T* data_;
};

struct Point {
    double x{0.0};
    double y{0.0};
};

class Shape {
public:
    virtual double area() const = 0;
    virtual ~Shape() = default;
};

class Circle final : public Shape {
public:
    explicit Circle(double r) : radius_(r) {}
    double area() const override { return kRatio * radius_ * radius_; }

private:
    double radius_;
};

template <typename T>
T maximum(T a, T b) {
    return a > b ? a : b;
}

}  // namespace demo

int add(int a, int b) { return a + b; }

int main(int argc, char* argv[]) {
    using namespace demo;
    int counter = 0;
    std::vector<int> values = {1, 2, 3, 4, 5};
    std::unique_ptr<Shape> shape = std::make_unique<Circle>(2.0);
    auto lambda = [&counter](int v) -> bool { return v % 2 == 0 && ++counter > 0; };

    for (const auto& v : values) {
        if (lambda(v)) {
            std::cout << "even: " << v << '\n';
        } else if (v == 5) {
            continue;
        } else {
            break;
        }
    }

    switch (Level::Low) {
        case Level::Low:
            break;
        default:
            break;
    }

    try {
        if (argc > 1 && argv[1] != nullptr) throw std::runtime_error("boom");
    } catch (const std::exception& e) {
        std::cerr << e.what() << std::endl;
    }

    std::sort(values.begin(), values.end(), [](int a, int b) { return a > b; });
    LOG("done");
    return 0;
}
