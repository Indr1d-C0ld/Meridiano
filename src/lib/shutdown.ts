/** Longest wait for open requests: the HTTP server itself gives up after 5 seconds. */
const DRAIN_MS = 7000;
/** Longest wait for the database: systemd kills the service after 20 seconds. */
const CLOSE_MS = 8000;

const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** True while the HTTP server is listening or a connection is open. */
const serving = () => process.getActiveResourcesInfo().some((r) => /^TCP/.test(r));

/**
 * Close the embedded database when the process is told to stop. Nitro closes
 * the HTTP server on SIGTERM, but Postgres inside PGlite keeps re-arming its
 * own timer, so the process would stay alive until something killed it.
 * Requests under way finish first, then `close` runs, then the process exits.
 */
export function closeOnStop(close: () => Promise<void>) {
  let stopping = false;
  const stop = async () => {
    if (stopping) return;
    stopping = true;
    const end = Date.now() + DRAIN_MS;
    while (serving() && Date.now() < end) await pause(50);
    let code = 1;
    try {
      const closed = await Promise.race([
        close().then(() => true),
        pause(CLOSE_MS).then(() => false),
      ]);
      if (closed) code = 0;
      console.log(closed ? "[db] closed" : "[db] close timed out");
    } catch (err) {
      console.error("[db] close failed:", err);
    }
    process.exit(code);
  };
  process.on("SIGTERM", () => void stop());
  process.on("SIGINT", () => void stop());
}
