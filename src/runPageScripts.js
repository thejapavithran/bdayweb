export function runPageScripts(scripts) {
  for (const source of scripts) {
    const script = document.createElement("script");
    script.textContent = source;
    document.body.appendChild(script);
    script.remove();
  }
}
