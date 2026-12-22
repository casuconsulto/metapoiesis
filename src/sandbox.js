// sandbox organ: run tool code with no network, no process, no require.
// browser: web worker from a blob, globals stripped before tool code runs,
// timeout terminates the worker. node (tests): vm context, same contract.
// tool contract: code defines function run(input, ctx) -> string|Promise<string>
// ctx.store is scoped to the tool's own namespace (local-write tier only
// gets a writable store; enforced by kernel passing a read-only store).
export async function runTool(code, input, ctx = {}, timeoutMs = 2000) {
  if (typeof Worker !== 'undefined' && typeof document !== 'undefined') {
    return runInWorker(code, input, ctx, timeoutMs);
  }
  return runInVm(code, input, ctx, timeoutMs);
}

async function runInVm(code, input, ctx, timeoutMs) {
  const vm = await import('node:vm');
  const storeData = {};
  const sandbox = {
    console: { log: () => {} },
    setTimeout, clearTimeout,
    __input: String(input ?? ''),
    __storeGet: k => (ctx.store ? ctx.store.get(k) : storeData[k]),
    __storeSet: (k, v) => { if (ctx.store) ctx.store.set(k, v); else storeData[k] = v; },
  };
  const context = vm.createContext(sandbox, { codeGeneration: { strings: false, wasm: false } });
  const wrapped = `
    const ctx = { store: { get: __storeGet, set: __storeSet } };
    ${code}
    run(__input, ctx);`;
  try {
    const result = vm.runInContext(wrapped, context, { timeout: timeoutMs });
    return String(await result);
  } catch (e) {
    if (/timed out/i.test(e.message)) throw new Error('tool timed out after ' + timeoutMs + 'ms');
    throw e;
  }
}

function runInWorker(code, input, ctx, timeoutMs) {
  return new Promise((resolve, reject) => {
    const storeSnapshot = ctx.storeSnapshot || {};
    const workerSrc = `
      // strip limbs before tool code exists
      for (const g of ['fetch','XMLHttpRequest','WebSocket','importScripts','EventSource']) {
        try { Object.defineProperty(self, g, { value: undefined, writable: false }); } catch(e) { self[g] = undefined; }
      }
      const store = ${JSON.stringify(storeSnapshot)};
      const writes = {};
      const ctx = { store: {
        get: k => (k in writes ? writes[k] : store[k]),
        set: (k, v) => { writes[k] = v; },
      }};
      ${code}
      Promise.resolve()
        .then(() => run(${JSON.stringify(String(input ?? ''))}, ctx))
        .then(out => postMessage({ ok: true, out: String(out), writes }))
        .catch(err => postMessage({ ok: false, error: String(err && err.message || err) }));
    `;
    const url = URL.createObjectURL(new Blob([workerSrc], { type: 'text/javascript' }));
    const worker = new Worker(url);
    const timer = setTimeout(() => {
      worker.terminate(); URL.revokeObjectURL(url);
      reject(new Error('tool timed out after ' + timeoutMs + 'ms'));
    }, timeoutMs);
    worker.onmessage = e => {
      clearTimeout(timer); worker.terminate(); URL.revokeObjectURL(url);
      if (e.data.ok) {
        if (ctx.store) for (const [k, v] of Object.entries(e.data.writes || {})) ctx.store.set(k, v);
        resolve(e.data.out);
      } else reject(new Error(e.data.error));
    };
    worker.onerror = e => {
      clearTimeout(timer); worker.terminate(); URL.revokeObjectURL(url);
      reject(new Error(e.message || 'worker error'));
    };
  });
}
