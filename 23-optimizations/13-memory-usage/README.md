# Memory Usage in Next.js

## 1. Introduction

Every software application requires memory to execute its operations.

Memory is used to store application state, objects, function execution contexts, cached information, network responses and many other resources required during execution.

As applications become larger and more complex, their memory requirements generally increase.

Consider a financial application developed with Next.js.

The application may need to:

- Retrieve thousands of financial transactions.
- Generate reports.
- Maintain cached account information.
- Render complex dashboards.
- Process multiple concurrent requests.
- Integrate external libraries.

Each operation consumes memory.

If memory is not managed appropriately, the application may experience:

- Reduced responsiveness.
- Increased garbage collection activity.
- Slow compilation.
- Failed production builds.
- Server instability.
- Unexpected process termination.

Memory optimisation involves understanding how resources are allocated, retained and released throughout the application's lifecycle.

The objective is not necessarily to minimise memory consumption at all costs.

An application may legitimately use additional memory to improve performance through caching or preloading.

The objective is to maintain predictable and sustainable memory consumption according to the application's requirements and available infrastructure.

## 2. Memory Usage in Different Environments

A Next.js application operates across several execution environments.

Each environment has different memory characteristics.

### Development Environment

During development, Next.js requires memory for activities such as:

- Processing source files.
- Building module dependency graphs.
- Detecting file changes.
- Incremental compilation.
- Fast Refresh.
- Maintaining development caches.

Development memory consumption may be different from production memory consumption because the environment performs additional developer-oriented operations.

### Build Environment

During a production build, Next.js performs operations such as:

- Compiling JavaScript and TypeScript.
- Processing stylesheets.
- Resolving dependencies.
- Generating application bundles.
- Performing type checking.
- Prerendering eligible routes.
- Generating build artefacts.

These operations may temporarily require substantial amounts of memory.

### Server Runtime

During production execution, a Next.js server requires memory for activities such as:

- Processing incoming requests.
- Executing Server Components.
- Running Route Handlers.
- Executing Server Actions.
- Processing data.
- Maintaining caches.
- Communicating with external services.

### Browser Runtime

The browser requires memory for activities such as:

- Executing client-side JavaScript.
- Maintaining React component state.
- Creating DOM elements.
- Holding downloaded resources.
- Running third-party integrations.
- Maintaining event listeners and subscriptions.

Each environment must be investigated independently.

A memory problem during compilation is not necessarily related to a memory problem during browser execution.

## 3. Stack and Heap

JavaScript engines such as V8 manage several memory regions.

Two commonly discussed regions are the stack and the heap.

These concepts help explain how application execution and dynamically allocated information consume memory.

### Stack

The stack is closely associated with function execution.

When a function is invoked, its execution requires information about its current operation.

For example:

```text
Function A
    |
    v
Function B
    |
    v
Function C
```

The corresponding call stack may be represented as:

```text
+------------------+
| Function C       |
+------------------+
| Function B       |
+------------------+
| Function A       |
+------------------+
```

When Function C completes, its execution frame is removed.

Function B can then continue its execution.

The stack follows a Last In, First Out (LIFO) execution model.

Excessively deep recursion can exhaust the available call stack and produce a stack overflow.

This is different from exhausting the JavaScript heap.

### Heap

The heap is an area used for dynamically allocated information.

Objects, arrays, functions and other managed values may occupy heap memory.

For example, when an application retrieves a collection of financial transactions, the resulting objects require memory.

```text
Application Variable
         |
         v
Heap-Allocated Collection
         |
         +-- Transaction 1
         |
         +-- Transaction 2
         |
         +-- Transaction 3
```

The collection remains relevant while the application retains references to it.

Modern JavaScript engines apply various memory optimisations, so the exact storage location of a particular value is an implementation detail.

The stack and heap distinction should therefore be understood as a conceptual execution model rather than an absolute rule describing where every JavaScript value is stored.

## 4. Garbage Collection

JavaScript provides automatic memory management through garbage collection.

Developers do not normally need to manually allocate and release JavaScript object memory.

Instead, the JavaScript engine determines which allocated objects are no longer reachable.

Consider a function that creates a temporary transaction summary.

While the function is executing, the summary may be referenced by local variables.

After the function completes, if nothing else retains the summary, it becomes eligible for garbage collection.

```text
Object Created
      |
      v
Object Referenced
      |
      v
Reference No Longer Reachable
      |
      v
Object Eligible for Garbage Collection
      |
      v
Memory May Be Reclaimed
```

The important concept is reachability.

An object is not automatically released simply because the developer no longer needs it.

The JavaScript engine must be able to determine that the object is no longer reachable through active references.

Garbage collection is also not necessarily executed immediately when an object becomes unreachable.

The engine determines when collection should occur according to its internal memory management strategy.

## 5. Memory Generations in V8

V8 uses generational garbage collection strategies.

A simplified model distinguishes between relatively short-lived allocations and longer-lived allocations.

### Young Generation

Newly created ordinary objects commonly begin their lifecycle in the young generation.

Many application objects have short lifetimes.

Examples include:

- Temporary calculation results.
- Intermediate transformation objects.
- Request-specific data.
- Short-lived arrays.

Because many of these objects become unreachable quickly, the garbage collector can reclaim them relatively efficiently.

### Old Generation

Objects that survive garbage collection may be promoted to older memory regions.

Examples of potentially longer-lived objects include:

- Application configuration.
- Long-lived caches.
- Persistent service instances.
- Shared application state.

Long-lived objects generally require different garbage collection strategies.

An application that retains large amounts of unnecessary data may increase pressure on older memory regions.

This can lead to more expensive garbage collection activity.

The exact allocation and promotion behaviour depends on V8's implementation.

The architectural implication is that object lifetime matters.

Allocating temporary objects is not necessarily a memory leak.

Retaining objects indefinitely when they are no longer needed is a more significant concern.

## 6. Understanding Memory Leaks

A memory leak occurs when memory continues to be retained unnecessarily because associated objects or resources remain reachable.

JavaScript's garbage collector cannot determine whether an object is still useful from a business perspective.

It can only determine whether the object remains reachable.

Consider a financial application that stores every processed transaction in a module-level collection for diagnostic purposes.

```text
Server Instance
      |
      v
Persistent Collection
      |
      +-- Transaction 1
      +-- Transaction 2
      +-- Transaction 3
      +-- ...
      +-- Transaction N
```

If processed transactions are never removed, the collection can continue growing.

Even after the corresponding requests have completed, their transaction objects remain reachable through the collection.

The garbage collector cannot reclaim these objects.

Over time, memory consumption may increase until application performance deteriorates or the process exceeds its available memory.

Possible sources of memory leaks include:

- Unbounded caches.
- Persistent global collections.
- Event listeners that are never removed.
- Timers that are never cancelled.
- Unreleased subscriptions.
- Detached DOM elements.
- Retained closures.
- External resources that are never disposed of.

Not every increase in memory consumption represents a memory leak.

An application may allocate more memory during periods of increased traffic and subsequently stabilise.

The important distinction is whether memory retention remains justified and sustainable.

## 7. Memory Leaks vs High Memory Usage

High memory usage and memory leaks are related but distinct problems.

Consider two applications.

### Application A

The application loads a large dataset, processes it and releases references to the dataset when the operation completes.

Memory consumption temporarily increases but eventually stabilises or decreases.

### Application B

The application processes the same dataset but stores every processed result in a persistent collection that is never cleared.

Memory consumption continues increasing after repeated operations.

```text
Application A:

Memory
  ^
  |        /\        /\        /\
  |_______/  \______/  \______/  \____
  +-----------------------------------> Time


Application B:

Memory
  ^
  |                         ______
  |                  ______/
  |           ______/
  |    ______/
  |___/
  +-----------------------------------> Time
```

These diagrams represent conceptual memory patterns.

Real memory graphs may contain fluctuations caused by garbage collection, caching, concurrent operations and infrastructure behaviour.

| Characteristic | High Memory Usage | Potential Memory Leak |
|---|---|---|
| Memory consumption | May be substantial | May increase progressively |
| Expected behaviour | Related to workload | Retention exceeds its useful lifetime |
| Recovery | May stabilise after work completes | May fail to stabilise |
| Investigation | Resource requirements | Retained references and resources |

High memory usage can still cause operational problems even when no memory leak exists.

An application may simply require more memory than its deployment environment provides.

## 8. Out of Memory Errors

An Out of Memory (OOM) condition occurs when an application cannot obtain sufficient memory to continue an operation.

In Node.js, an application may encounter a JavaScript heap exhaustion error.

For example:

```text
FATAL ERROR: Reached heap limit
Allocation failed - JavaScript heap out of memory
```

This indicates that V8 could not allocate the required heap memory within its current constraints.

However, not every OOM condition originates from the JavaScript heap.

A process may also be terminated by the operating system or container infrastructure when its total memory consumption exceeds an imposed limit.

Common causes include:

- Processing excessively large datasets.
- Unbounded memory retention.
- Compiling large dependency graphs.
- High levels of concurrent processing.
- Insufficient container memory.
- Large native memory allocations.

The first step should be identifying which memory limit is being reached.

Increasing the JavaScript heap limit does not resolve an operating-system memory limit or a native-memory problem.

It also does not fix the underlying cause of a memory leak.

## 9. Measuring Memory Usage in Node.js

Node.js provides a built-in API for obtaining memory information:

`process.memoryUsage()`

This method returns several measurements expressed in bytes.

The principal properties are:

- `rss`.
- `heapTotal`.
- `heapUsed`.
- `external`.
- `arrayBuffers`.

These values describe different aspects of process memory consumption.

Understanding their differences is essential because JavaScript heap usage does not represent the entire memory footprint of a Node.js process.

The API is specific to Node.js execution.

It should not be imported into browser code or assumed to be available in the Edge Runtime.

## 10. Resident Set Size (RSS)

RSS represents memory associated with the process that is currently resident in physical memory.

It includes more than the JavaScript heap.

It may reflect memory associated with:

- JavaScript objects.
- Native allocations.
- Executable code.
- Runtime structures.
- Other resident process resources.

Consider a Node.js process with the following hypothetical measurements:

```text
RSS:        480 MiB
Heap Used:  210 MiB
```

Although the JavaScript objects occupy approximately 210 MiB of used heap space, the process has a considerably larger resident memory footprint.

This difference is expected because process memory includes resources beyond JavaScript objects.

RSS is particularly relevant when investigating container memory limits and infrastructure-level memory consumption.

Node.js also provides:

`process.memoryUsage.rss()`

This allows the application to retrieve RSS directly without collecting every memory measurement.

An increasing RSS does not necessarily prove that JavaScript objects are leaking.

Native allocations, allocator fragmentation and other runtime behaviour can also influence it.

## 11. Heap Total and Heap Used

### heapTotal

The `heapTotal` measurement represents the heap space currently allocated by V8.

It describes the managed heap capacity available within its current allocation.

### heapUsed

The `heapUsed` measurement represents how much of that managed heap is currently being used.

Consider the following hypothetical values:

```text
Heap Total: 256 MiB
Heap Used:  180 MiB
```

The JavaScript heap currently contains approximately 180 MiB of used space within its allocated capacity.

The difference does not represent the application's complete available memory.

V8 may expand or reduce its heap allocation depending on runtime behaviour and configured limits.

Additionally, `heapTotal` is not the maximum heap size that V8 is permitted to allocate.

The maximum heap limit can be inspected separately through the Node.js V8 API.

## 12. External Memory and Array Buffers

Not all resources associated with JavaScript objects are allocated directly within the ordinary managed heap.

### external

The `external` measurement describes memory associated with native objects connected to JavaScript objects.

This can include memory managed by native components of the runtime.

### arrayBuffers

The `arrayBuffers` measurement describes memory associated with ArrayBuffer and SharedArrayBuffer allocations, including Node.js Buffers.

This measurement is already included within the external memory value.

The measurements should therefore not simply be added together as if they represented unrelated memory categories.

For example, a healthcare application processing large medical documents may allocate substantial memory through binary buffers.

In that case, heapUsed might remain relatively stable while external memory and RSS increase.

Investigating only JavaScript heap usage would provide an incomplete understanding of the problem.

### Memory Metrics Summary

| Metric | Meaning |
|---|---|
| `rss` | Resident memory associated with the process. |
| `heapTotal` | Heap space currently allocated by V8. |
| `heapUsed` | Currently used V8 heap space. |
| `external` | Native memory associated with JavaScript objects. |
| `arrayBuffers` | Memory associated with array buffers, included in external memory. |

These measurements should be interpreted together according to the application's actual workload.

## 13. Monitoring Memory Over Time

An isolated memory measurement provides only a snapshot of the application's current state.

Memory behaviour becomes more meaningful when observed over time.

Consider the following hypothetical measurements from a reservation service.

| Measurement | RSS | Heap Used |
|---|---:|---:|
| Application startup | 180 MiB | 85 MiB |
| During traffic | 290 MiB | 160 MiB |
| After traffic stabilises | 240 MiB | 100 MiB |
| During additional traffic | 310 MiB | 175 MiB |
| After traffic stabilises again | 245 MiB | 105 MiB |

The application allocates additional memory while processing requests.

However, its memory usage subsequently stabilises near a comparable level.

This behaviour does not necessarily indicate a leak.

When investigating memory growth, developers should consider:

- Request volume.
- Concurrent operations.
- Garbage collection activity.
- Cached resources.
- Warm-up behaviour.
- Application deployment changes.
- Process restarts.

A useful investigation compares memory measurements under comparable workload conditions.

Memory telemetry can also be integrated with the observability mechanisms studied in previous collections.

For example, a Node.js application may periodically publish heap and RSS measurements to an appropriately configured monitoring system.

Collecting such measurements introduces its own overhead, so monitoring frequency should remain reasonable.

## 14. Unbounded Caches

Caching is an important performance optimisation strategy.

However, a cache can become a source of excessive memory retention when its growth is not controlled.

Consider an e-commerce application that caches product details in memory.

If every requested product is added to the cache without an eviction policy, the cache may eventually contain a very large number of objects.

```text
Product Cache
      |
      +-- Product A
      +-- Product B
      +-- Product C
      +-- ...
      +-- Product N
```

The cache improves repeated access but continuously increases memory consumption.

Appropriate cache management strategies include:

- Maximum entry limits.
- Time-to-live policies.
- Eviction algorithms.
- Periodic expiration.
- External cache infrastructure.

These mechanisms introduce boundaries around resource retention.

### Maximum Capacity

A maximum capacity limits the number of entries that a cache can retain.

When the cache reaches its capacity, existing entries must be replaced or removed before additional entries can be stored.

### Time to Live

A Time to Live (TTL) policy associates an expiration period with a cache entry.

After that period, the application should no longer consider the cached value valid.

Expiration does not automatically release the entry unless the cache implementation removes it.

A cache can support lazy expiration, where expired entries are removed when accessed.

Alternatively, it can use an appropriate cleanup mechanism.

### Least Recently Used

Least Recently Used, commonly abbreviated as LRU, is an eviction strategy that prioritises retaining recently accessed entries.

Consider a cache with capacity for three products.

```text
Initial Cache:

Product A -> Product B -> Product C

Product A is accessed:

Product B -> Product C -> Product A

Product D is added:

Product C -> Product A -> Product D
```

Product B is removed because it is the least recently used entry.

This approach helps retain information that is likely to be useful while controlling cache growth.

An entry-count limit does not guarantee a fixed memory footprint because individual values can have different sizes.

Systems that require stricter resource control may also need byte-based limits or external cache services.

## 15. Application Caches vs Next.js Caches

Application-managed memory caches should not be confused with the caching mechanisms provided by Next.js.

A custom module-level Map, for example, belongs to the application's process memory.

Its lifecycle depends on that process.

Next.js caching mechanisms may involve framework-managed memory, persistent storage or deployment-specific cache infrastructure.

Their behaviour depends on the framework feature and hosting architecture.

Consider an application deployed across three server instances.

```text
Load Balancer
      |
      +-- Server A -> Local Memory Cache
      |
      +-- Server B -> Local Memory Cache
      |
      +-- Server C -> Local Memory Cache
```

Each server may maintain an independent local cache.

Adding an entry to Server A does not automatically make that entry available on Server B.

Local memory consumption also increases independently across these instances.

External cache infrastructure can provide a shared storage mechanism when the architecture requires it.

```text
Load Balancer
      |
      +-- Server A ---+
      +-- Server B ---+--> Shared Cache
      +-- Server C ---+
```

This changes the operational characteristics of the application.

It can reduce duplicated process-local data but introduces network communication and an additional infrastructure dependency.

Cache architecture should be selected according to consistency, latency, availability and resource requirements.

## 16. Processing Large Datasets

Applications may require processing substantial amounts of information.

For example, a banking platform may generate a report containing hundreds of thousands of financial transactions.

Loading the complete dataset into memory before processing can create unnecessary memory pressure.

A more sustainable approach may process information incrementally.

```text
Complete Dataset
       |
       v
Read Batch 1
       |
       v
Process Batch 1
       |
       v
Release Unnecessary References
       |
       v
Read Batch 2
       |
       v
Process Batch 2
```

Processing data in batches limits how much information needs to be retained simultaneously.

Streaming can provide another mechanism for processing information incrementally.

### Potential Benefits

- Lower peak memory usage.
- More predictable resource consumption.
- Reduced pressure on garbage collection.
- Improved ability to process large datasets.

Batch processing only reduces peak memory effectively when the data source also supports incremental retrieval.

Dividing an already fully loaded collection into smaller arrays does not release the memory required to hold the original collection.

Similarly, processing batches provides limited benefits if the application stores every processed result indefinitely.

The entire processing pipeline must be designed to avoid unnecessary retention.

## 17. Concurrency and Memory Consumption

Concurrency allows applications to perform multiple operations during overlapping periods.

For example, a reservation service may retrieve availability from several independent providers.

Running all operations simultaneously may reduce total execution time.

However, each active operation requires resources.

These can include:

- Request objects.
- Response buffers.
- Intermediate data.
- Promise state.
- Temporary processing structures.

When too many operations execute concurrently, peak memory consumption can increase significantly.

Consider an application processing one thousand documents.

```text
Unbounded Concurrency:

1,000 Active Operations
          |
          v
High Resource Pressure


Controlled Concurrency:

Limited Active Operations
          |
          v
Remaining Work Waits
```

Limiting concurrency can provide more predictable resource consumption.

The appropriate limit depends on:

- Available memory.
- Operation complexity.
- Response size.
- Infrastructure capacity.
- Required processing throughput.

There is a trade-off between execution throughput and resource consumption.

Running every operation concurrently is not automatically the most efficient architecture.

## 18. Resource Cleanup

Garbage collection is responsible for reclaiming unreachable JavaScript objects.

However, applications must still manage the lifecycle of resources that retain references or represent active operations.

Examples include:

- Timers.
- Event listeners.
- Subscriptions.
- WebSocket connections.
- Database connections.
- Streams.
- External widgets.

Consider an application that starts a periodic inventory refresh operation.

If the corresponding timer is never cancelled after the feature is no longer needed, the operation may continue executing.

The timer can also retain references to objects captured by its callback.

Resource cleanup ensures that these responsibilities end when their associated lifecycle completes.

Common cleanup mechanisms include:

- `clearInterval()`.
- `clearTimeout()`.
- `removeEventListener()`.
- Unsubscribe functions.
- Connection close methods.
- AbortController.

The correct cleanup strategy depends on the resource and its ownership.

For example, a shared database connection pool should not necessarily be destroyed after every request, while a feature-specific browser subscription should normally be released when its consuming component unmounts.

## 19. Memory Management in React Components

Client Components can retain resources through their lifecycle.

A common example involves external subscriptions registered inside a React effect.

Consider a financial dashboard that listens for browser resize events.

When the component mounts, it registers an event listener.

When the component unmounts, the listener should be removed.

```text
Component Mount
      |
      v
Register Event Listener
      |
      v
Component Active
      |
      v
Component Unmount
      |
      v
Remove Event Listener
```

React's effect cleanup mechanism supports this responsibility.

The cleanup function can execute before an effect is recreated with changed dependencies and when the component unmounts.

This helps avoid resource retention across component lifecycle changes.

Other examples include:

- Cancelling pending requests where cancellation is supported.
- Unsubscribing from real-time channels.
- Destroying third-party widget instances.
- Cancelling periodic timers.

React Strict Mode may perform additional effect setup and cleanup cycles during development.

Correct cleanup should make these lifecycle operations safe to repeat.

A cleanup function is not required for every effect.

It is necessary when the effect creates resources that need explicit lifecycle management.

## 20. Memory Usage During Next.js Builds

Production builds may require substantial memory even when the resulting application performs efficiently.

The compilation process may need to maintain information about:

- Source code.
- Module dependencies.
- Generated JavaScript.
- Stylesheets.
- Source maps.
- Static analysis results.
- Prerendered route data.

Large applications may contain thousands of modules.

The build process must analyse and transform these modules into application artefacts.

A build-related memory problem should first be associated with the stage where it occurs.

For example:

| Build Stage | Potential Memory Pressure |
|---|---|
| Compilation | Large module graphs and transformations |
| Type Checking | Large TypeScript projects |
| Prerendering | Excessive generated routes or data |
| Source Map Generation | Large source mapping structures |
| Asset Processing | Large resource transformations |

Identifying the affected stage allows engineers to select a more targeted optimisation.

## 21. Dependency Optimisation

The number and complexity of application dependencies can contribute to memory consumption.

A large dependency may introduce:

- Additional modules.
- Transitive dependencies.
- Compilation work.
- Runtime initialization.
- Larger client bundles.

Removing unnecessary dependencies can reduce both build complexity and application resource consumption.

However, not every dependency contributes equally.

A small package with a large dependency graph may affect compilation differently from a self-contained package.

Similarly, a library that remains entirely on the server has different browser-memory implications from a library included in a Client Component bundle.

Useful strategies include:

- Removing unused dependencies.
- Reviewing large dependency graphs.
- Importing only required functionality.
- Keeping server-only dependencies outside client boundaries.
- Applying appropriate code splitting.

Bundle analysis can help identify large application dependencies.

However, bundle transfer size and runtime memory consumption are different measurements.

A small script may still allocate considerable runtime memory.

The appropriate analysis should consider the actual problem being investigated.

No dependencies are removed or installed as part of this collection.

## 22. Turbopack and Webpack in Next.js 16

Next.js uses a bundler to analyse, transform and prepare application modules.

Next.js 16 uses Turbopack by default for development and production builds.

Webpack remains available when explicitly selected.

This distinction is important because memory optimisation mechanisms may be specific to a particular bundler.

### Turbopack

Turbopack is an incremental bundler implemented in Rust.

It uses mechanisms designed to improve compilation performance and reuse previous computational work.

Because parts of its implementation operate outside the ordinary V8 JavaScript heap, Node.js heap measurements may not describe its complete memory consumption.

Process-level and infrastructure-level measurements can therefore be important when investigating Turbopack memory behaviour.

Filesystem caching and incremental compilation can improve build performance, but they also involve resource-management trade-offs.

Available configuration options and their defaults should be checked against the installed Next.js version.

### Webpack

Webpack performs bundling through a different implementation and plugin architecture.

Next.js provides several Webpack-specific mechanisms for managing build memory.

These options should not be assumed to affect Turbopack.

| Aspect | Turbopack | Webpack |
|---|---|---|
| Next.js 16 default | Yes | No |
| Primary implementation | Rust | JavaScript |
| Next.js configuration | Turbopack-specific options | Webpack-specific options |
| Memory mechanisms | Bundler-specific | Bundler-specific |

Changing bundlers solely to address a memory problem should be supported by appropriate investigation and compatibility analysis.

## 23. Webpack Memory Optimisation

Next.js provides the experimental configuration option:

`experimental.webpackMemoryOptimizations`

This option was introduced in Next.js 15.

It changes aspects of Webpack's behaviour to reduce peak memory consumption during compilation.

The trade-off is that compilation may take longer.

An illustrative configuration is:

```typescript
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    webpackMemoryOptimizations: true,
  },
};

export default nextConfig;
```

This configuration applies to Webpack.

It is not a general-purpose memory optimisation for Next.js applications using Turbopack.

Next.js also supports Webpack build workers, which can execute compilation work in a separate Node.js worker.

This can help manage build-related memory pressure, although the total memory consumption of the complete build process must still be considered.

Worker compatibility may depend on custom Webpack configuration and plugins.

No bundler configuration is changed in this collection.

## 24. Source Maps and Static Analysis

Source maps associate generated code with its original source code.

They are valuable for debugging and production error investigation.

Generating source maps can also consume memory during compilation.

When memory problems are consistently associated with source map generation, engineers may investigate whether the current source map configuration is appropriate.

However, disabling source maps can reduce debugging and observability capabilities.

The benefits and limitations must be considered together.

Type checking can also require substantial memory in large TypeScript applications.

Next.js provides mechanisms for separating certain validation responsibilities from the build process.

However, allowing a production build to complete without detecting TypeScript errors introduces significant risks.

A separate mandatory validation stage must exist before such an architecture can be considered appropriate.

Disabling type checking merely to make a failing build complete is not a reliable optimisation strategy.

This collection does not modify source map or TypeScript configuration.

## 25. Server Module Preloading

Next.js can preload page-related JavaScript modules when a production server starts.

This helps reduce the latency of initial requests by making the corresponding modules available in memory.

However, preloading increases the initial server memory footprint.

The framework documents an experimental option:

`experimental.preloadEntriesOnStart`

Disabling this behaviour can defer module loading until routes are requested.

This creates a trade-off:

- Lower initial memory consumption.
- Potentially slower first access to particular routes.

It does not guarantee a permanently smaller memory footprint.

As more routes are requested, their modules may become loaded and remain in memory.

If all routes are eventually used, the resulting memory footprint may approach that of the preloaded application.

This option illustrates the relationship between memory consumption and response latency.

Reducing memory allocation at startup can shift work to later execution phases rather than eliminating it.

## 26. Diagnosing Build Memory Usage

Next.js provides an experimental diagnostic mode for investigating memory consumption during builds.

The documented command is:

```bash
node node_modules/next/dist/bin/next build --experimental-debug-memory-usage
```

This mode can report diagnostic information such as:

- Heap usage.
- Garbage collection statistics.
- Memory usage throughout compilation.

It can also generate heap snapshots when memory approaches configured limits.

The documented feature has compatibility restrictions involving Webpack build workers.

Its precise behaviour should be verified against the installed Next.js version and selected bundler.

JavaScript heap diagnostics also cannot provide a complete analysis of all native allocations.

For example, Turbopack's native memory usage may require complementary process-level measurements.

This command is included for educational reference only.

It is not executed as part of this learning collection.

## 27. Heap Snapshots

A heap snapshot is a representation of managed heap memory at a particular moment.

It provides information about allocated objects and the references that retain them.

Heap snapshots are useful for investigating questions such as:

- Which objects occupy significant memory?
- Which references prevent objects from being released?
- Are particular object categories increasing over time?
- Are resources retained after their expected lifecycle ends?

### Shallow Size

Shallow size describes memory directly associated with an individual object.

### Retained Size

Retained size describes the memory that could become reclaimable if an object and the objects exclusively retained through it became unreachable.

For example, a small cache object may have a relatively small shallow size but retain a large collection of application data.

Its retained size may therefore be significantly larger.

This distinction helps identify objects that are responsible for keeping large amounts of information reachable.

### Comparing Heap Snapshots

A typical investigation may involve:

1. Capturing an initial snapshot.
2. Executing a representative application operation.
3. Allowing the application to become stable.
4. Capturing another snapshot.
5. Comparing object counts and retained memory.
6. Investigating unexpected retaining references.

Heap snapshots must be collected carefully.

Creating a snapshot can temporarily stop execution and require substantial additional memory.

Collecting a snapshot from an already memory-constrained production process can cause service disruption or process termination.

Snapshots may also contain sensitive application information.

They should be stored and handled as diagnostic artefacts rather than ordinary application files.

## 28. Heap Profiling

Heap profiling provides information about memory allocations during a period of execution.

Unlike a heap snapshot, which describes memory at a particular moment, allocation profiling helps investigate how memory is allocated over time.

For example, an engineer may discover that a report-generation function repeatedly creates large intermediate arrays.

A sampled allocation profile can help identify the code paths responsible for those allocations.

Node.js provides a heap profiling option:

```bash
node --heap-prof node_modules/next/dist/bin/next build
```

A completed profiling session can generate a `.heapprofile` file.

This file can be analysed using compatible development tools such as Chrome DevTools.

| Diagnostic Tool | Main Responsibility |
|---|---|
| Memory metrics | Observe memory consumption trends |
| Heap snapshot | Inspect retained objects and references |
| Heap profile | Investigate memory allocation activity |
| Garbage collection traces | Observe memory reclamation behaviour |

These tools complement one another.

They should be selected according to the nature of the problem.

The profiling command is included exclusively for reference and is not executed automatically.

## 29. Increasing the Node.js Heap Limit

Node.js allows developers to configure the maximum size of V8's old-generation memory through:

`--max-old-space-size`

For example, the following illustrates a build configured with a 4,096 MiB old-generation limit:

```bash
NODE_OPTIONS="--max-old-space-size=4096" npm run build
```

This is an illustrative Git Bash command for an actual Next.js application with an existing build script.

It should not be executed without first evaluating the available system or container memory.

The option does not configure the total memory limit of the complete process.

Additional memory is still required for:

- Other V8 memory regions.
- Native allocations.
- Build infrastructure.
- Operating-system resources.
- Other processes and workers.

Increasing the heap limit can be appropriate when a legitimate workload requires additional managed heap capacity.

However, it does not resolve:

- Unbounded caches.
- Memory leaks.
- Native-memory exhaustion.
- Inappropriate concurrency.
- Insufficient infrastructure capacity.

It may merely delay the point at which an underlying problem becomes visible.

Memory limits should be adjusted based on measured requirements rather than arbitrary increases.

## 30. Browser Memory Diagnostics

Browser memory problems must be investigated using browser-specific tools.

Chrome DevTools provides diagnostic capabilities for analysing JavaScript heap usage and retained DOM elements.

For example, a dashboard may create a third-party chart each time a route is opened.

If previous chart instances are never destroyed, their associated objects may remain reachable.

This can increase memory usage during repeated navigation.

### Detached DOM Elements

A detached DOM element is an element that has been removed from the active document structure but remains referenced by JavaScript.

For example, a widget may remove its visual interface while retaining references through event listeners or internal state.

The removed elements cannot be reclaimed while those references remain reachable.

The Chrome DevTools Memory panel can help identify detached elements and the references retaining them.

Useful browser investigation techniques include:

- Comparing heap snapshots.
- Recording allocation activity.
- Inspecting detached elements.
- Repeating representative user interactions.
- Reviewing third-party widget cleanup.

Browser memory measurements and server memory measurements describe different environments.

They should not be interpreted as interchangeable.

## 31. Memory Usage and Observability

Memory optimisation should be connected to the observability mechanisms studied in earlier collections.

A production application can collect measurements such as:

- Process RSS.
- Used JavaScript heap.
- External memory.
- Garbage collection activity.
- Request volume.
- Response latency.
- Active operations.

These measurements can help identify relationships between memory consumption and application behaviour.

For example, increased heap usage accompanied by a growing cache entry count may suggest that cache retention requires investigation.

Increased RSS accompanied by stable JavaScript heap usage may justify investigating native allocations or allocator behaviour.

Increased memory consumption during high traffic may indicate that concurrency or workload size requires better control.

Observability helps transform memory optimisation from an assumption-driven activity into an evidence-based engineering process.

However, a correlation between metrics does not automatically identify the root cause.

Further diagnostic investigation remains necessary.

## 32. Practical Memory Investigation Workflow

A professional memory investigation should proceed systematically.

### Step 1: Identify the Environment

Determine whether the problem occurs during:

- Local development.
- Production compilation.
- Server execution.
- Browser execution.

### Step 2: Identify the Symptoms

Determine whether the application experiences:

- Gradual memory growth.
- Temporary memory spikes.
- Frequent garbage collection.
- Slow execution.
- Heap exhaustion.
- Infrastructure-level process termination.

### Step 3: Establish a Baseline

Collect measurements under representative and comparable conditions.

### Step 4: Identify the Affected Operation

Determine which application feature, compilation stage or workload contributes to the observed behaviour.

### Step 5: Select Diagnostic Tools

Use memory metrics, heap profiling, heap snapshots or browser diagnostics according to the problem.

### Step 6: Apply a Targeted Optimisation

Potential improvements may include:

- Limiting cache growth.
- Releasing resources.
- Reducing unnecessary dependencies.
- Processing data incrementally.
- Controlling concurrency.
- Adjusting infrastructure capacity.

### Step 7: Validate the Improvement

Compare the updated application against the original baseline.

Consider memory usage together with response latency, throughput, correctness and operational stability.

An optimisation that reduces memory consumption while significantly degrading business functionality may not represent an acceptable improvement.

## 33. Manual Integration of the Examples

The accompanying `examples.ts` file provides independent examples demonstrating:

- Node.js memory measurements.
- V8 heap inspection.
- Memory measurement comparisons.
- Bounded in-memory caching.
- Time-based expiration.
- Incremental batch processing.
- Controlled concurrency.
- Resource cleanup.
- React effect cleanup.

The active Node.js examples must remain outside browser and Edge Runtime modules.

The React-specific example is included separately inside a comment to demonstrate client-side cleanup without mixing server-only imports into a Client Component.

All examples operate with illustrative data or explicitly supplied functions.

They do not start background operations automatically.

No profiling files, heap snapshots, external requests, build operations or configuration changes are produced automatically.

## 34. Advantages and Limitations

### Advantages

- Improved application stability.
- More predictable infrastructure requirements.
- Reduced risk of memory exhaustion.
- More sustainable cache management.
- Improved handling of large workloads.
- Better diagnosis of production incidents.

### Limitations

- Memory behaviour depends on the runtime and workload.
- Garbage collection timing is not fully controlled by application code.
- Diagnostic tools introduce resource overhead.
- Lower memory usage can involve performance trade-offs.
- Some memory consumption originates outside the JavaScript heap.
- Per-process limits and caches may behave differently across deployment environments.

Memory optimisation should be based on representative measurements and appropriate architectural decisions.

## 35. Summary

Memory management is a fundamental responsibility in modern software applications.

JavaScript automatically reclaims unreachable objects through garbage collection, but developers must still control object retention and resource lifecycles.

Next.js applications consume memory during development, compilation, server execution and browser execution.

Understanding these environments independently helps identify the correct optimisation strategies.

Node.js memory measurements, heap snapshots and heap profiles provide complementary diagnostic capabilities.

Bounded caches, incremental processing, controlled concurrency and resource cleanup help prevent unnecessary memory retention.

Next.js also provides build-specific diagnostic and configuration mechanisms, some of which depend on the selected bundler.

Effective memory optimisation requires balancing performance, resource consumption, scalability and application correctness rather than simply attempting to reduce every allocation.