---
title: "When a tidy-up tool changed what the code did"
published: false
description: "A tool that cleans up code should never change what the code does. I found two cases where it did."
tags: go, opa, opensource, testing
series: "Bugs I fixed in open-source tools"
canonical_url:
---

Open Policy Agent (OPA) is a free tool that companies use to write rules, like who is allowed to see what. It comes with a tidy-up command that makes the rules neat and easy to read.

A tidy-up tool makes one promise: it changes how your code looks, never what it does. People trust it so much that they let it run by itself, and nobody checks what it changed.

I found two cases where it broke that promise. Both fixes are now part of the tool: [#9716](https://github.com/open-policy-agent/opa/pull/9716) and [#9752](https://github.com/open-policy-agent/opa/pull/9752).

## Bug 1: a character went missing

Some characters have a special meaning in code. To use one as plain text, you put a backslash (`\`) in front of it.

I had a rule that should give this text:

```
C:\{x}
```

After the tidy-up, the same rule gave this:

```
C:{x}
```

The backslash was gone. There was no error, and the tool said everything went fine.

**Why it happened.** When the tool saves your text, it has to add those backslashes back. It had a shortcut: if a backslash was already there, it skipped that spot. But sometimes that backslash was part of the text itself, so it got lost.

**The fix.** No more shortcut. The tool now adds the backslash every time.

While testing again, I found two more cases that my first version missed. Both are fixed too.

## Bug 2: the sums came out wrong

This one is easy to show. I wrote:

```
(1 + 2) * 3
```

The answer is 9. After the tidy-up, it became:

```
1 + 2 * 3
```

Now the answer is 7. The brackets were gone.

**Why it happened.** The tool does not remember brackets. It works out where they should go when it saves the file. For sums, that step was missing.

**The fix.** When one sum sits inside another, the tool now always keeps it in brackets. You may see a few more brackets than you need, but the answer never changes.

I also checked 205 existing rule files. All of them came out exactly as before.

## What I learned

- **Check what it does, not only how it looks.** Both bugs are easy to see if you run the rule before and after the tidy-up and compare the answers.
- **Simple and always right beats clever and nearly right.** A few extra brackets are better than one wrong answer.

Thanks to @anderseknert and @sspaink, who look after OPA, for checking and accepting both fixes.
