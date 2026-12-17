#!/usr/bin/env python3
"""Module docstring: should look like a comment.

Second line of the module docstring, with "quotes" and 'apostrophes'.
"""

from __future__ import annotations

import os
import re
import sys
from dataclasses import dataclass, field
from typing import Any, Callable, Generic, Optional, TypeVar

# A normal comment
T = TypeVar("T")
MAX_RETRIES = 3
RATIO = 3.14159
HEX = 0xFF_FF
BIG = 1_000_000
COMPLEX = 2 + 3j
FLAGS = (True, False, None)
PATTERN = re.compile(r"^(?P<name>\w+)\s*=\s*(?P<value>.*)$")


def decorator(func: Callable[..., T]) -> Callable[..., T]:
    """Wrap a function and log each call."""
    def wrapper(*args: Any, **kwargs: Any) -> T:
        print(f"calling {func.__name__} with {args!r} and {kwargs}")
        return func(*args, **kwargs)
    return wrapper


@dataclass
class Point:
    """A point in 2D space."""

    x: float = 0.0
    y: float = 0.0
    tags: list[str] = field(default_factory=list)

    def distance_to(self, other: "Point") -> float:
        """Return the Euclidean distance to another point."""
        return ((self.x - other.x) ** 2 + (self.y - other.y) ** 2) ** 0.5

    @property
    def magnitude(self) -> float:
        return self.distance_to(Point())

    @classmethod
    def origin(cls) -> "Point":
        return cls(0, 0)

    @staticmethod
    def parse(text: str) -> Optional["Point"]:
        match = PATTERN.match(text)
        if not match:
            return None
        return Point(float(match.group("value")))

    def __repr__(self) -> str:
        return f"Point(x={self.x:.2f}, y={self.y:>8.3f}, tags={self.tags})"


class Stack(Generic[T]):
    def __init__(self) -> None:
        self._items: list[T] = []

    def push(self, item: T) -> None:
        self._items.append(item)

    def pop(self) -> T:
        if not self._items:
            raise IndexError("pop from empty stack")
        return self._items.pop()


class CustomError(Exception):
    pass


@decorator
async def fetch(url: str, *, timeout: int = 30) -> bytes:
    import asyncio
    await asyncio.sleep(0.1)
    return b"bytes literal \x00\xff\n"


def main(argv: list[str]) -> int:
    counter = 0
    names = ["alpha", 'beta', """gamma"""]
    squares = {n: n ** 2 for n in range(10) if n % 2 == 0}
    total = sum(x for x in squares.values())
    greet = lambda name, greeting="hello": f"{greeting}, {name}!"
    global MAX_RETRIES

    for index, name in enumerate(names):
        if index == 0 and name is not None:
            continue
        elif name in ("beta", "gamma") or not name:
            counter += 1
        else:
            break

    while counter < MAX_RETRIES:
        counter += 1

    try:
        with open(os.path.join("a", "b.txt"), "r", encoding="utf-8") as handle:
            data = handle.read()
    except (OSError, ValueError) as error:
        print(error, file=sys.stderr)
        raise CustomError("failed") from error
    finally:
        print("done\tdone\\")

    match argv:
        case [_, "run", *rest]:
            print(rest)
        case _:
            pass

    assert total >= 0, "total must be non-negative"
    return 0 if total else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv))
