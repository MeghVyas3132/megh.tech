---
title: "Correct searches that failed, and a one-line fix"
published: false
description: "Some correct searches in Grafana Tempo were rejected because it forgot to reset one small thing."
tags: go, grafana, observability, opensource
series: "Bugs I fixed in open-source tools"
canonical_url:
---

Grafana Tempo is a free tool that shows the path a request takes through an app, so you can find the slow part. You find things in it by typing a search.

Some searches that were written correctly gave an error. The fix was one small line, and it is now part of the tool: [#8610](https://github.com/grafana/tempo/pull/8610).

## The bug

In a search, you can ask about a step, or about the step before it, which is called the parent. You can also ask for two things at once.

Each half of my search worked when I tried it alone. Together, they failed:

```
{ parent.a = 1 && .span.x = 2 }
```

If I took out the part about the parent, the rest worked again. So the first half was somehow breaking the second half.

## Why it happened

Tempo reads a search from left to right. When it sees the word "parent", it makes a small note to itself: "we are talking about the parent now".

It never crossed out that note. When it reached the second half, it still thought we were talking about the parent, got confused and gave an error.

## The fix

Cross out the note when that part of the search ends. That is the one line.

## How I knew it was safe

A small change in the wrong place can still break a lot. So I made 200,000 searches and ran them through the old and new versions.

The only difference was that correct searches which used to fail now work. Every search that worked before still gives the same result.

## What I learned

- **If you make a note, decide when to cross it out.** Many bugs come from something old that was never cleared.
- **Small fixes still need big checks.** I trusted this one because of the 200,000 searches, not because it was short.
- **One bug often leads to another.** While working on this I found a second one and [reported it](https://github.com/grafana/tempo/issues/8611).

Thanks to @stoewer for checking it and adding it.
