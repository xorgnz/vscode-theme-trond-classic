# Heading level 1

## Heading level 2

### Heading level 3

#### Heading level 4

Setext heading
==============

Plain paragraph with **bold**, *italic*, ***bold italic***, ~~strikethrough~~, and `inline code`. A [link](https://example.com "title") and a reference link [ref][1], plus an autolink <https://example.com> and an image ![alt text](image.png).

[1]: https://example.com/reference

> A blockquote with **bold** text.
>
> > A nested blockquote.

- Unordered item one
- Unordered item two
    - Nested item
        - Deeper item
* Star-style item
+ Plus-style item

1. Ordered item one
2. Ordered item two
    1. Nested ordered item
3. Ordered item three

- [ ] Unchecked task
- [x] Checked task

---

| Column A | Column B | Column C |
| :------- | :------: | -------: |
| left     | center   | right    |
| `code`   | **bold** | [link](#) |

```python
def hello(name: str) -> str:
    """Docstring."""
    return f"Hello, {name}!"  # comment
```

```bash
echo "Hello, $USER" | grep -E '^H'
```

```typescript
const x: number = 42;
```

```
Fenced block with no language
```

    Indented code block

Line with a hard break at the end  
Next line. Footnote reference[^1] and an HTML entity &amp; plus <span class="x">inline HTML</span>.

<!-- An HTML comment -->

<div align="center">
  <b>Block HTML</b>
</div>

[^1]: The footnote text.
