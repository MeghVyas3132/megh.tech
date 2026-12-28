---
title: "The tool that couldn’t read its own writing"
published: false
description: "Open Policy Agent could save hidden characters in a way it could not read back. Now it can."
tags: go, opa, opensource, testing
series: "Bugs I fixed in open-source tools"
canonical_url:
---

Open Policy Agent (OPA) is a free tool that companies use to write rules, like who is allowed to see what. I had already fixed two bugs in the part that tidies up those rules. This is the third, and it goes a little deeper. The fix is now part of the tool: [#9817](https://github.com/open-policy-agent/opa/pull/9817).

## Characters you can't see

Not every character shows up on your screen. Some are hidden. One of the oldest just means "ring the bell". They sometimes slip into text when you copy and paste it from somewhere else.

You can't type a hidden character neatly into a file, so you write a short code for it. OPA has one set of codes. Go, the language OPA is built with, has its own set. Most of them are the same, but not all.

## The bug

When OPA wrote text back out, it used Go's codes. So the bell character, which I had written the way OPA wants:

```
\u0007
```

came back like this:

```
\a
```

Go understands that. OPA does not. So OPA was writing rules that OPA itself could not read.

The tidy-up command noticed this and refused to save the file. But other programs use the same part of OPA, and they could save the broken version.

A normal quote mark inside a name could cause the same kind of trouble, and you don't need any hidden characters for that.

## Someone else was fixing it too

After I [reported the bug](https://github.com/open-policy-agent/opa/issues/9758), another person sent a fix for the tidy-up command. It was a good fix, but the same problem was still there deeper inside, in the part that everything else uses.

I explained this and asked if I should fix that part as well. @sspaink, who looks after OPA, said yes, and asked for one shared fix that both places could use. The other fix went in first, and mine went in about an hour later.

## The fix

OPA now has its own way to write text, and it only uses codes that OPA can read. Everything goes through that one place.

Some broken text can't be written in OPA at all. The tidy-up command now stops and tells you, instead of quietly saving something different.

## How I checked it

For each kind of tricky character, the test does three things:

1. Write it out.
2. Read it back in.
3. Check that it is still exactly the same.

All the new tests fail on the old version and pass on the new one.

## What I learned

- **Two things that look the same may not be the same.** Go's codes and OPA's codes match almost everywhere. The bug was in the "almost".
- **Fix it where it starts.** One fix deep inside is better than a small patch in every place that uses it.
- **Talk before you build.** Two people were working on the same problem. A few messages turned that into two fixes that fit together.

Thanks to @sspaink for the clear advice and for adding it, and to @liangzaihuanyv for the fix that came first.
