---
title: "A tiny file that could use up all the memory"
published: false
description: "A 1 MB zipped file could make the Grafana Operator use 1 GB of memory. The fix was a size limit."
tags: go, kubernetes, grafana, security
series: "Bugs I fixed in open-source tools"
canonical_url:
---

Zipping a file makes it smaller by squeezing out anything that repeats. If a file is just the same thing over and over, it can shrink a lot: 1 GB of zeros becomes about 1 MB.

That can be used as a trick. You send someone a tiny file, and when their program opens it, it grows until the memory is full.

The Grafana Operator, a free tool that sets up Grafana's charts for you, had this problem. My fix is now part of it: [#3103](https://github.com/grafana/grafana-operator/pull/3103).

## Where it started

I didn't find this one. @theSuess, who looks after the tool, [wrote it down](https://github.com/grafana/grafana-operator/issues/2815) and thanked @apvxlab for finding it.

Before writing any code, I asked two things: how big should the limit be, and should people be able to change it? The answer was 16 MB, and no setting for now. That one question saved me from building something nobody wanted.

## What was going wrong

The tool opened a zipped file and kept reading until it ended. It never asked, "Is this getting too big?"

## The fix

Stop reading once the file grows past 16 MB, and show a clear error.

There is one small trick in it. The tool reads up to the limit plus one tiny piece more. If that extra piece is there, the file is too big. Without it, you can't tell a file that is exactly at the limit from one that was cut off in the middle.

## Big dashboards still work

The tool keeps a zipped copy of pages of charts it has downloaded, so it doesn't have to download them again. If one is too big for the new limit, the tool just downloads it again. It is a little slower, but nothing breaks.

## What I learned

- **Look at how big a file gets, not only how small it starts.**
- **Test right at the limit.** I checked a file of exactly 16 MB, which works, and one that is a tiny bit bigger, which is refused.
- **Ask first.** One short question gave me the size, the reason for it and the answer about the setting.

Thanks to @theSuess for writing down the problem, choosing the limit and checking my work.
