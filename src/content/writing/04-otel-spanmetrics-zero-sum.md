---
title: "Everything said success, but data was missing"
published: false
description: "OpenTelemetry reported that all was fine while some numbers were thrown away. The fix was one line."
tags: opentelemetry, go, observability, sre
series: "Bugs I fixed in open-source tools"
canonical_url:
---

OpenTelemetry is a free tool that many companies use to keep an eye on their apps. It collects numbers, like how many people used a page and how long it took, and sends them somewhere you can see them.

I found that some of those numbers were being thrown away without any warning. The fix was one line, and it is now part of the tool: [#53969](https://github.com/open-telemetry/opentelemetry-collector-contrib/pull/53969).

## The clue

I was running a small test setup. Everything said "success". But one counter in the background kept going up, and it should have stayed at zero. It was counting numbers that could not be passed on.

## What was going wrong

When OpenTelemetry starts counting something new, it first sends a zero. That is a good idea, because it gives you a clear starting point.

There are two ways to send that zero. One of them filled in every field. The other left one field empty: the total.

The next tool in line needs that total. When it was empty, it threw the whole thing away. The error was only counted in that one quiet counter, so everything else still said "success".

## The fix

Fill in the empty field with a zero. One line.

## Why nobody noticed

There was already a test for this. It asked, "Is the total zero?" The trouble is that an empty field also answers "zero", so the test passed even when the field was missing.

My new test asks a better question: "Is the total filled in at all?" It fails without the fix and passes with it.

## What I learned

- **Empty and zero are not the same.** If they look the same in your test, the test cannot help you.
- **"Sent" does not mean "arrived".** Keep an eye on the quiet counters too, not only the error messages.
- **When two things should match, put them side by side.** That is how I saw the missing line.

Thanks to @iblancasa for checking it and @songy23 for adding it.
