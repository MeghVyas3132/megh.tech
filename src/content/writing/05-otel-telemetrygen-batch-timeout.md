---
title: "My fix had a bug, and the reviewer found it"
published: false
description: "A test tool was sending data minutes late. Fixing that was easy. Fixing it properly took a second try."
tags: opentelemetry, go, concurrency, opensource
series: "Bugs I fixed in CNCF projects"
canonical_url:
---

`telemetrygen` is the load generator that ships with OpenTelemetry Collector Contrib. You point it at a collector and it sends traces, metrics or logs at a rate you pick. My change, [#54021](https://github.com/open-telemetry/opentelemetry-collector-contrib/pull/54021), adds a `--batch-timeout` flag. It's merged and will be in a coming release.

## The problem

I was running telemetrygen in a kind cluster as a long-running generator (`--duration=inf`, low `--rate`). Traces showed up right away. Metrics didn't show up at all. I spent a while sure my collector config was wrong. It wasn't.

With batching on (the default), metrics and logs were sent only when:

- the batch reached `--batch-size` (default 100), or
- the run ended.

At `--rate=1` that's about 100 seconds before anything is sent. At `--rate=0.2`, over 8 minutes. With `--duration=inf` the run never ends. Traces didn't have the problem because they go through the SDK's `BatchSpanProcessor`, which has a hard-coded one-second timeout.

I opened [issue #53903](https://github.com/open-telemetry/opentelemetry-collector-contrib/issues/53903). @bogdan-st suggested one `--batch-timeout` flag for all three signals and leaving the old `--interval` flag alone for now. That's what I built.

## The design

- **Traces:** the flag replaces the hard-coded `time.Second` passed to `BatchSpanProcessor`.
- **Metrics and logs:** each worker gets a `time.Timer`. When it fires, a partial batch is sent. Every send, full or timed out, restarts the timer.
- Default `1s`. A `Config` built in Go code without the new field keeps working, because `0` means "use the default". Negative values are rejected.

The timer goroutine is short:

```go
for {
    select {
    case <-done:
        return
    case <-w.flushTimer.C:
        w.bufferMutex.Lock()
        w.flushOnTimeout(exporter)
        w.bufferMutex.Unlock()
    }
}
```

## The race

The automated Copilot review on the PR found a real problem with my first version. Here is the order of events:

1. The timer fires. The goroutine receives the tick and waits for `bufferMutex`.
2. Meanwhile the batch fills up. The worker sends it and calls `Reset` on the timer.
3. The goroutine gets the lock and flushes, sending a nearly empty batch right after the full one.

`Reset` can't take back a tick that was already received. So "reset the timer on every send" was not enough.

## The fix: a deadline, checked under the lock

Each send now records when the next timeout send is allowed. The timer handler checks that deadline while holding the lock:

```go
func (w *worker) flushOnTimeout(exporter sdkmetric.Exporter) {
    // A size-triggered send can happen after the timer fired but before this
    // call got bufferMutex. Resetting the timer in that send can't take back a
    // tick that was already received, so check the deadline instead.
    if wait := time.Until(w.flushDeadline); wait > 0 {
        w.flushTimer.Reset(wait)
        return
    }
    if len(w.metricBuffer) == 0 {
        w.restartFlushTimer()
        return
    }
    w.flushBuffer(exporter)
}
```

The timer is now only a wake-up call. The deadline, which is protected by the same mutex as the buffer, decides whether to send. I added `TestBatchTimeoutTickAfterSizeSend` to both the metrics and logs workers to reproduce that exact order.

## Testing

- A test at 20 records/s with batch size 1000 and a 100 ms timeout: batches go out during the run and none of them are full. On main, the only send is at the end.
- Stress tests with 4 workers, batch size 7, a 1 µs timeout and 20,000 records each, so timeout, size and end-of-run sends all collide. Metrics: every value sent exactly once. Logs: every log exported. 100 runs in a row with `-race`.
- Six integration tests counted an exact number of batches. They now pass `--batch-timeout 1h`, so the timer can't add batches on slow CI machines.
- Against a real OTLP receiver at `--rate=1` for 6 seconds: main sent 1 request after 6 to 7 seconds; the branch sent the first data after 1 second, 6 requests in total.

## What I took away

- **A timer tick is a message that is already in flight.** `Stop` and `Reset` affect future ticks, not one that a goroutine already took. If correctness depends on "no tick after X", keep the real state behind a lock and treat the tick as a hint.
- **Write the test for the interleaving, not just the feature.** The feature test passed with the race in it.
- **Agree on the design in the issue first.** Settling the flag name and scope with a maintainer before writing code meant the review was about correctness, not direction.

Thanks to @bogdan-st for shaping the design and @mx-psi for the review and merge.
