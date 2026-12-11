// Apply the cached preference before styles load to avoid a light flash on startup.
try {
  const saved=localStorage.getItem('project-notebook-theme');
  const theme=['light','dark'].includes(saved)?saved:(window.matchMedia?.('(prefers-color-scheme: dark)').matches?'dark':'light');
  document.documentElement.dataset.theme=theme;
  document.documentElement.style.colorScheme=theme;
} catch { document.documentElement.dataset.theme='light'; }
