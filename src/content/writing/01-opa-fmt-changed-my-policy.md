---
title: "When a tidy-up tool changed what the code did"
published: false
description: "A tool that cleans up code should never change what the code does. I found two cases where it did."
tags: go, opa, opensource, testing
series: "Bugs I fixed in CNCF projects"
canonical_url:
---

A code formatter makes one promise: it changes how your code looks, never what it does. `gofmt`, `prettier` and `opa fmt` all run in pre-commit hooks and CI, and nobody reads the diff they make. If a formatter breaks that promise, the change goes into production without anyone seeing it.

In late 2026 I found two cases where `opa fmt` broke it. Both fixes are now merged into Open Policy Agent:

- [open-policy-agent/opa#9716](https://github.com/open-policy-agent/opa/pull/9716): template strings could lose a backslash
- [open-policy-agent/opa#9752](https://github.com/open-policy-agent/opa/pull/9752): nested arithmetic could lose its parentheses

## Bug 1: a disappearing backslash

Rego has template strings, like `$"hello {name}"`. A `{` starts an interpolation, so a literal brace is written `\{`.

Here is the repro from [the issue I filed](https://github.com/open-policy-agent/opa/issues/9710):

```rego
package test

x := "v"

msg := $`C:\\{x}`
```

`opa eval` gives `C:\{x}`. After `opa fmt -w`, the last line becomes:

```rego
msg := $`C:\{x}`
```

and `opa eval` now gives `C:{x}`. The backslash is gone, and `opa fmt` exited with 0. For single-line template strings the same input made the formatter print invalid Rego, which the CLI at least refused to write.

### Why it happened

The AST stores the text parts of a template string **unescaped**. When the formatter writes them back, it has to escape every `{`. The old escaper had a shortcut:

```go
if s[i] == '{' && s[i-1] != '\\' {
    buf = append(buf, '\\', s[i])
}
```

It skipped any `{` that already had a backslash before it, assuming it was escaped already. But in unescaped text, a backslash before `{` is just a backslash. So `\` + `{` in the value was written as `\{`, which the parser then reads as an escaped brace, and the backslash was lost.

### The fix

Escape every `{`, no exceptions:

```go
for i := range len(s) {
    if s[i] == '{' {
        buf = append(buf, '\\')
    }
    buf = append(buf, s[i])
}
```

`StringLength()` had the same wrong assumption, so it had to change too, or the formatter would compute the wrong line length.

Multi-line template strings had one more problem. In them, a backslash directly before an interpolation always escapes the brace, so there is no way to write a literal backslash there. The formatter now writes those trailing backslashes as an interpolated string instead: `{"\\"}`.

During review, @anderseknert pointed out that a helper function no longer made sense after the change, so I inlined it. While testing again I found two more cases the first version missed: runs of several backslashes, and backslashes split across two parts of the template. Both are in the merged version as extra golden test cases.

## Bug 2: `(1 + 2) * 3` became `1 + 2 * 3`

The second bug was simpler to show ([issue #9728](https://github.com/open-policy-agent/opa/issues/9728)):

```rego
package test

a := 3
result := $"{(1 + 2) * 3}"
negative := $"{2 * -a}"
```

Before formatting: `result = "9"`, `negative = "-6"`. After `opa fmt`:

```rego
result := $"{1 + 2 * 3}"
negative := $"{2 * 0 - a}"
```

Now `result = "7"` and `negative = "-3"`. (The second one shows that Rego stores `-a` as the call `0 - a`, so it is a nested call too.)

### Why it happened

In OPA's AST, `(1 + 2) * 3` is a call to `mul` whose first argument is a call to `plus`. The parentheses are not stored anywhere. The formatter decides when to add them back.

For expression-level infix calls, the formatter used `writeRelationOperand` for both sides. That function only adds parentheses around comparisons like `==` or `<`, because it was written for relations. For arithmetic and set operators it added nothing.

### The fix

I added `infixOperandWriter`, which picks the operand writer by operator. Comparisons keep the old behavior. Arithmetic and set operators always parenthesize a nested call:

```go
func (w *writer) infixOperandWriter(bi *ast.Builtin) func(*ast.Term, []*ast.Comment) ([]*ast.Comment, error) {
    if bi.Infix == ast.Equality.Infix || isRelationInfix(bi.Infix) {
        return w.writeRelationOperand
    }
    return w.writeCallOperand
}
```

The trade-off: `1 + 2 * 3` may now be printed as `1 + (2 * 3)`. That is more parentheses than needed, but the meaning is always the same. There was another open PR for the same issue that used precedence checks to add only the needed parentheses. Mine also covered `%`, `|`, `&`, and the right-hand side at the same precedence (`a - (b - c)` is not `a - b - c`), which is where precedence-based logic is easy to get wrong. I checked that all 205 formattable `.rego` files in the repo format exactly as before.

## What I took away

1. **Test round trips, not just output.** Neither bug shows up if you only compare the formatter's output with an expected file. Both show up if you check that `eval(format(x)) == eval(x)`.
2. **Know what your AST stores.** Bug 1 came from treating unescaped data as if it were escaped. Bug 2 came from the AST not storing parentheses at all. In both, the printer had to rebuild information the AST doesn't keep.
3. **Simple and always correct beats clever and nearly correct.** Escaping every `{` and parenthesizing every nested call give slightly noisier output, and they have no edge cases.

Thanks to the OPA maintainers, @anderseknert and @sspaink, for the reviews and merges.
