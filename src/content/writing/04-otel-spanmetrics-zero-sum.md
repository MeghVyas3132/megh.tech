---
title: "Everything said success, but data was missing"
published: false
description: "OpenTelemetry reported that all was fine while some numbers were thrown away. The fix was one line."
tags: opentelemetry, go, observability, sre
series: "Bugs I fixed in CNCF projects"
canonical_url:
---

This one started with a metric that shouldn't have been moving. In a test cluster, `otelcol_exporter_prometheusremotewrite_failed_translations` kept going up while every export reported success. The fix is merged in OpenTelemetry Collector Contrib as [#53969](https://github.com/open-telemetry/opentelemetry-collector-contrib/pull/53969).

## Background: the initial zero point

The `spanmetrics` connector turns spans into metrics: request counts and duration histograms per service and operation.

A recent change ([#52443](https://github.com/open-telemetry/opentelemetry-collector-contrib/pull/52443)) made it send a zero point when a new series appears, before the first real value. That gives Prometheus a starting point, so `rate()` and `increase()` count the first requests instead of missing them. A good idea.

## The bug

For explicit-bucket histograms, the zero point sets both count and sum to zero. For **exponential** histograms, it set the timestamp and scale but never called `SetSum`.

In OTLP, a histogram's sum is optional. The Prometheus Remote Write exporter needs it, so it rejects these points with `sum is not set`. The rejection is counted as a failed translation, not as a failed export, which is why every export still said success.

The fix is one line:

```go
dp.SetStartTimestamp(startTimestamp)
dp.SetTimestamp(timestamp)
dp.SetScale(e.histogram.Scale())
dp.SetSum(0)
```

## Why the test didn't catch it

The existing test checked:

```go
assert.Equal(t, 0.0, dp.Sum())
```

That passes with or without the fix. In pdata, `Sum()` returns `0` when the sum isn't set, so "sum is zero" and "sum is missing" look the same through that getter. The test I added checks the thing that actually matters:

```go
assert.True(t, dp.HasSum())
```

It fails on main and passes with the fix. I also ran the connector's output through the Prometheus Remote Write translation for both v1 and v2: main returns `sum is not set`, the fix doesn't.

## What I took away

- **Optional fields need presence checks.** When a getter returns a zero value for "not set", asserting on the value proves nothing. Test `HasX()`.
- **"Export succeeded" is not "data arrived".** Translation failures, dropped points and partial successes each have their own metric. Watch the failure counters of every exporter, not only the error logs.
- **When two code paths should match, diff them.** The explicit and exponential histogram paths were written side by side. Reading them next to each other is how the missing line showed up.

Thanks to @iblancasa for the review and @songy23 for merging.
