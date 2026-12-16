---
title: "Correct searches that failed, and a one-line fix"
published: false
description: "Some correct searches in Grafana Tempo were rejected because it forgot to reset one small thing."
tags: go, grafana, observability, opensource
series: "Bugs I fixed in CNCF projects"
canonical_url:
---

TraceQL is the query language of Grafana Tempo. This post is about a bug where valid queries failed to parse, and a fix that was three lines including a comment: [grafana/tempo#8610](https://github.com/grafana/tempo/pull/8610).

## Scopes in TraceQL

Attributes in TraceQL have a scope:

- `span.http.method` is a span attribute
- `resource.service.name` is a resource attribute
- `parent.span.foo` is an attribute on the parent span

You can also write an attribute with a leading dot and no scope, like `.http.method`, and Tempo looks in both span and resource. That means `.span.x` is an **unscoped** attribute whose name is `span.x`. The `span.` there is part of the name, not a scope.

## The bug

These queries are valid, but they failed to parse:

```traceql
{ parent.a = 1 && .resource.x = 2 }
{ parent.a = 1 && .span.x = 2 }
{ parent.a = 1 } && { .span.x = 2 }
{ parent.a = 1 } | select(.span.x)
```

Remove `parent.a = 1` and each of them works. So something about `parent.` was affecting the rest of the query.

## Why it happened

The lexer keeps a little state while it reads an attribute. When it sees `parent.`, it sets `currentScope` to `PARENT_DOT`, so that a following `span.` or `resource.` is read as a scope (`parent.span.foo`).

When the attribute ended, the lexer cleared `parsingAttribute` but never cleared `currentScope`. So the parent state stayed set for the rest of the query. When the lexer later reached `.span.x`, it still thought it was inside a `parent.` attribute, read `span.` as a scope token, and the parser got a token it didn't expect.

## The fix

Reset the scope when the attribute ends:

```go
if l.parsingAttribute && !isAttributeRune(l.Peek()) {
    l.parsingAttribute = false
    // reset the scope so a finished parent. attribute doesn't make a later
    // .span.x or .resource.x read as a scoped attribute
    l.currentScope = 0
    return END_ATTRIBUTE
}
```

The tests cover span and resource attributes after a parent attribute, a later spanset, and `select()`. All four fail on main and pass with the fix. The existing parent forms (`parent.span.foo`, `parent.resource.foo.bar`, `parent."span.foo"`) still work.

The automated Copilot review asked for one more thing: the same cases through `ParseLenient`, the lenient parser Tempo uses for autocomplete, since it shares the lexer. I added two cases there. @stoewer reviewed and merged it.

## How I knew it was safe

A three-line change in a lexer can still break a lot, so I ran a differential test: 200,000 generated queries through the old and new parser. The only difference was that queries the old parser wrongly rejected now parse. Every query that parsed before parses to the same thing. The TraceQL package and its 18 dependent packages pass.

## What I took away

- **Lexer state needs a clear owner and a clear end.** `currentScope` was set in one place and never reset, so it leaked into the next attribute. When you add a state flag, write down where it gets cleared.
- **Small fixes still deserve big checks.** The diff was tiny; the confidence came from the differential test, not the diff size.
- While working on this I found a second, separate bug: `parent."span.foo"` was printed back without quotes, so it re-parsed as something else. I reported that one as [grafana/tempo#8611](https://github.com/grafana/tempo/issues/8611), since it touches code another open PR was changing.
