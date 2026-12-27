import { useEffect } from 'react';

// Warns on reload/close and on clicking a link in the app. The browser's Back button is not covered.
export function useUnsavedWarning(dirty, message) {
  useEffect(() => {
    if (!dirty) return undefined;
    const unload = (event) => { event.preventDefault(); event.returnValue = ''; };
    const click = (event) => {
      if (event.target.closest?.('a[href]') && !window.confirm(message)) { event.preventDefault(); event.stopPropagation(); }
    };
    window.addEventListener('beforeunload', unload);
    document.addEventListener('click', click, true);
    return () => { window.removeEventListener('beforeunload', unload); document.removeEventListener('click', click, true); };
  }, [dirty, message]);
}
