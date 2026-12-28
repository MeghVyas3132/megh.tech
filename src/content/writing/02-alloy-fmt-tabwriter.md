---
title: "The tool that quietly edited my text"
published: false
description: "Cleaning up a Grafana Alloy file could change the text inside it. Here is why, and the tiny fix."
tags: go, grafana, opensource, testing
series: "Bugs I fixed in open-source tools"
canonical_url:
---

Grafana Alloy is a free tool that collects information about how your apps are doing. You tell it what to collect in a settings file, and it has a command that tidies that file and lines everything up.

I found that the tidy-up could also change the text **inside** your settings. The fix is now part of the tool: [#7947](https://github.com/grafana/alloy/pull/7947).

## The bug

Anything you write between quotes is your own text. A tidy-up tool should never touch it. But if that text had a tab or an extra space at the end of a line, this could happen:

- tabs turned into spaces
- spaces at the end of a line disappeared
- in a few rare cases, the file was broken and could not be opened again

You don't see these characters often, but when they are there, they are usually there for a reason.

## Why it happened

To line things up, Alloy uses a helper that reads a tab as "start a new column here". That is right for the space around your text. It is wrong for a tab inside your text, because the helper cannot tell the two apart.

There is a way to tell the helper "leave this part alone". Alloy already did that for notes in the file. It just didn't do it for text in quotes.

## My first fix was wrong

My first idea was to mark the whole text as "leave this alone". All the tests passed.

Then I compared the old and new versions on every file I could find. Text that covered several lines now confused the helper, and the notes next to it were no longer lined up.

## The fix that worked

Mark each line of the text by itself, not the whole block. The helper can still see where each line ends, so everything lines up, and nothing inside the text changes.

## How I checked it

- I ran 1,656 existing files through the old and new versions. They came out the same, except where the old one had changed someone's text.
- I also tried 27.8 million random files made by a computer. The meaning never changed.

## What I learned

- **Passing tests does not always mean it works.** Comparing old and new on lots of real files showed me what the tests missed.
- **A good fix changes only what is broken.** Because everything else stayed the same, the fix was easy to accept.

Thanks to @dehaansa for checking it and adding it.
