---
title: "The tool that quietly edited my text"
published: false
description: "Cleaning up a Grafana Alloy file could change the text inside it. Here is why, and the tiny fix."
tags: go, grafana, opensource, testing
series: "Bugs I fixed in CNCF projects"
canonical_url:
---

Grafana Alloy has its own config language, and `alloy fmt` formats it the way `gofmt` formats Go. Like `gofmt`, it uses Go's `text/tabwriter` to line up `=` signs in a block:

```alloy
prometheus.scrape "default" {
  targets         = [...]
  scrape_interval = "15s"
}
```

I found that the formatter could also change the **contents** of string literals. The fix is merged as [grafana/alloy#7947](https://github.com/grafana/alloy/pull/7947).

## The bug

Put a tab, a trailing space, a vertical tab (`\v`) or a form feed (`\f`) inside a string literal, quoted or raw, and run `alloy fmt`. You could get:

- tabs turned into spaces,
- trailing whitespace inside a multi-line raw string removed,
- a form feed splitting the string across lines, which in some cases left the file unparseable.

These characters are rare in config files, but they do appear: a regex with a literal tab, a log format, a template. A formatter that rewrites them is changing your config.

## Why it happened

`text/tabwriter` does not just copy bytes. It reads some of them as instructions:

| Byte | What tabwriter does with it |
|---|---|
| `\t` | ends a cell (used for alignment) |
| `\v` | ends a cell, no line break |
| `\f` | ends the line and flushes the alignment block |
| `\n` | ends the line |

On top of that, Alloy's printer trims trailing whitespace from each line.

All of this is right for the code *around* a string and wrong for the bytes *inside* it. tabwriter has a way out: any text between two `tabwriter.Escape` bytes (`0xff`) is passed through untouched. Alloy's printer already used it for comments. String literals just weren't getting the same treatment.

## The first fix was wrong

My first idea was a one-liner: send literals down the same escaped path as comments (`isLit = true`). Unit tests passed.

Then I compared the new formatter against the old one over every input I could find, and a review pass flagged two regressions:

1. A multi-line raw string became one big escaped block, so tabwriter could no longer see the newlines inside it. Comments on the lines next to it lost their alignment.
2. The printer counts lines to place comments. With `\f` escaped, its line count drifted.

So "escape everything" broke the layout around the string.

## The fix that shipped

A new `writeLiteral` escapes each line of the literal on its own and leaves the real `\n` bytes outside the escape:

```go
lines := strings.Split(s, "\n")
for i, line := range lines {
    if i > 0 {
        p.output = append(p.output, '\n')
    }
    p.output = append(p.output, tabwriter.Escape)
    p.output = append(p.output, line...)
    p.output = append(p.output, tabwriter.Escape)
}
```

tabwriter still sees where each line ends, so alignment works as before. Everything else inside the string is protected. Only `\n` moves the line counter, so a `\f` in a string is just a byte.

## How I checked it

- New golden test files with real tab, `\v`, `\f` and trailing-space bytes. (A note for reviewers: don't open them in an editor that strips whitespace.)
- 1,656 existing inputs (golden files, parser test data, fuzz corpus) format byte-for-byte the same as before, except where the old formatter changed a string.
- 27.8 million fuzz inputs through format-then-parse. The evaluated values never changed, and the six form-feed cases that the old formatter turned into invalid files now parse.

## What I took away

- `text/tabwriter` is a layout engine, not a pass-through writer. Any user data you send through it needs `tabwriter.Escape`.
- The fix that passes unit tests is not always the fix. Comparing old and new output over a large corpus caught what the tests didn't.
- A fix should change only the broken cases. "Byte-identical on everything else" made the review easy.

Thanks to @dehaansa for reviewing and merging.
