// Keep error summaries local. Never persist messages, URLs, or user input.
(() => {
  const recent = [];
  function record(event) {
    const summary = { type: event.type, at: new Date().toISOString() };
    recent.push(summary);
    if (recent.length > 30) recent.shift();
    window.dispatchEvent(new CustomEvent("app:failure", { detail: summary }));
  }
  window.addEventListener("error", record);
  window.addEventListener("unhandledrejection", record);
  window.getRecentAppFailures = () => recent.map(event => ({ ...event }));
})();
