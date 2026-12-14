/* Browser Back / Forward support.
   Sections: nav clicks push "#section" entries; Back/Forward replays the juice transition.
   Dialogs (3D juice, ice cream detail) push their own entry so Back closes them. */
import { useEffect } from 'react';

export const MODAL_CLASSES = ['jv-open', 'icd-open'];
export const modalOpen = () => MODAL_CLASSES.some(c => document.documentElement.classList.contains(c));

export function pushSection(id) {
  if (history.state?.section === id) return;
  history.pushState({ section: id }, '', '#' + id);
}

export function pushModal(name) { history.pushState({ ...(history.state || {}), modal: name }, ''); }

// close a dialog: step back through history if we opened an entry for it, otherwise just close
export function leaveModal(name, close) {
  if (history.state?.modal === name) history.back();
  else close();
}

// Back pressed while the dialog is open → close it
export function useModalBack(name, open, close) {
  useEffect(() => {
    if (!open) return;
    const onPop = () => { if (history.state?.modal !== name) close(); };
    addEventListener('popstate', onPop);
    return () => removeEventListener('popstate', onPop);
  }, [name, open, close]);
}
