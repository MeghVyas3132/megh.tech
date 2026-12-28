---
title: "My fix had a bug, and the reviewer found it"
published: false
description: "A test tool was sending data minutes late. Fixing that was easy. Fixing it properly took a second try."
tags: opentelemetry, go, concurrency, opensource
series: "Bugs I fixed in open-source tools"
canonical_url:
---

OpenTelemetry is a free tool that many companies use to keep an eye on their apps. It comes with a small helper that sends made-up data, so you can test that your setup works.

That helper was sending some data minutes late. I fixed it, but my first fix had a bug of its own. The final version is now part of the tool: [#54021](https://github.com/open-telemetry/opentelemetry-collector-contrib/pull/54021).

## The problem

I started the helper and waited. One kind of data showed up right away. The other kind didn't show up at all. I spent a while sure that I had set something up wrong. I hadn't.

The helper was waiting to fill a box before sending it. A box holds 100 items. If you make one item every second, you wait about 100 seconds. If you make them more slowly, you wait even longer.

## The idea

Send the box when it is full, or when one second has passed, whichever comes first. You can also choose your own waiting time.

Before writing any code, I asked the people who look after the tool how they would like it to work. @bogdan-st suggested one simple setting for every kind of data, so that is what I built.

## The bug in my fix

Picture an alarm clock that says "one second is up, send the box".

Sometimes the box filled up at the very moment the alarm rang. The full box went out, and a new empty one took its place. But the alarm had already rung, so the new, almost empty box was sent as well.

I was resetting the alarm each time. That doesn't help if it has already rung. An automatic check on my code spotted this before anyone used it.

## The better fix

Now the alarm only means "go and look". Before sending, the helper checks the time: has a full second really passed since the last box? If not, it waits a little longer.

## How I checked it

- I made the alarm and the full box happen together on purpose, again and again. Nothing was lost and nothing was sent twice.
- I ran the old and new versions for 6 seconds. The old one sent everything at the very end. The new one sent its first data after 1 second.

## What I learned

- **You can't take back an alarm that already rang.** Look at the clock before you act on it.
- **Test the bad timing, not only the normal case.** My first test passed even with the bug in it.
- **Ask first, then build.** Agreeing on the idea early saved everyone time.

Thanks to @bogdan-st for helping shape the idea and @mx-psi for checking it and adding it.
