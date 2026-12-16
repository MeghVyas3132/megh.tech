---
title: "A tiny file that could use up all the memory"
published: false
description: "A 1 MB zipped file could make the Grafana Operator take 1 GB of memory. The fix was a size limit."
tags: go, kubernetes, grafana, security
series: "Bugs I fixed in CNCF projects"
canonical_url:
---

Zip tools are very good at squeezing repeated data. One gigabyte of zeros shrinks to about one megabyte. If a program unzips whatever it is given without checking the size, a small file can make it use gigabytes of memory. This trick is called a zip bomb.

The Grafana Operator, which sets up Grafana dashboards on Kubernetes, had this problem. My fix is merged as [grafana/grafana-operator#3103](https://github.com/grafana/grafana-operator/pull/3103).

## Where it started

I didn't find this one. Maintainer @theSuess filed [#2815](https://github.com/grafana/grafana-operator/issues/2815) and credited @apvxlab with finding it. The repro was one line:

```sh
dd if=/dev/zero bs=1G count=1 | gzip > 1gb.gz
```

If you use that file as a dashboard, the operator takes 1 GB of memory.

Before I wrote any code, I asked on the issue whether the limit should be a setting and what the default should be. The answer was 16 MiB, not configurable for now. That question saved me from building a config option nobody wanted.

## Where the unzipping happens

You can give a `GrafanaDashboard` (or a library panel) its JSON in a few ways. One is `gzipJson`, which is compressed JSON inside the custom resource. Another is `url`, and for that the operator keeps a gzipped copy of the downloaded content in the resource's status, so it doesn't have to download it every time.

Both paths go through one helper, `cache.Gunzip`, which ended like this:

```go
return io.ReadAll(gz)
```

`io.ReadAll` keeps reading until the data runs out. A gzip file doesn't record its real size in a way you can trust, so nothing stopped it.

## The fix

The fix stops reading as soon as the content goes past 16 MiB:

```go
// The 16Mi limit was chosen as it is the default message size accepted by Grafana.
// 16Mi should be enough for extremely complex dashboards as well but if people
// complain, we can expose this as a config setting
const maxUncompressedSize = 16 * 1024 * 1024

data, err := io.ReadAll(io.LimitReader(gz, maxUncompressedSize+1))
if err != nil {
	return nil, err
}

if len(data) > maxUncompressedSize {
	return nil, fmt.Errorf("decompressed content exceeds %d bytes", maxUncompressedSize)
}
```

The comment was the maintainer's suggestion in review, and I think it's the most useful part of the diff. A magic number with its reason written next to it is easy to change later.

## Why read one byte extra

`io.LimitReader(r, n)` stops after `n` bytes and reports end of file. It doesn't say whether it stopped because the data ended or because it hit the limit.

If you read exactly 16 MiB, there are two possibilities: the content was exactly 16 MiB, which is fine, or it was bigger and got cut off. Reading one extra byte tells them apart. If you get `max + 1` bytes back, the content was too big, and you return an error.

Without the `+1` you have two bad choices. You can reject content that is exactly at the limit, or you can accept content that has been cut off. Cut-off JSON would fail to parse later with an error that points to the wrong place.

So the tests sit on the boundary:

- exactly 16 MiB unzips fine
- 16 MiB + 1 byte returns an error

## Big dashboards still work

For `url` dashboards, the zipped copy in the status is still saved. If that copy unzips to more than 16 MiB, `Gunzip` refuses it, the operator treats it as an empty cache, and downloads the content again. Big dashboards still work. They just don't get the cache.

## What I took away

- **Every decompression needs an output limit.** Check the input size too, but the output size is the one that runs you out of memory.
- **`LimitReader` with `+1` is the standard pattern.** It's the only way to know whether you hit the limit or the data really ended there.
- **Test both sides of the limit.** "At the limit" and "one byte over" are the two cases where off-by-one bugs live.
- **Ask about the design on the issue first.** One question got me the limit, an answer on whether it should be configurable, and the reason for 16 MiB.
- **Read the contributing guide.** grafana-operator asks that your first three contributions be mostly human-written. The maintainer also asked me not to request Copilot reviews on the PR, because bot reviews make it harder for maintainers to talk to contributors. Using an LLM to review your own code before you open the PR is fine.

Thanks to @theSuess for filing the issue, picking the limit, and reviewing.
