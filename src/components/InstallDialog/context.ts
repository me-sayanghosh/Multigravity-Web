import { createContext, useContext } from 'react';
import type { OS } from '@/config/downloads';

export type InstallDialogContextValue = {
  /** Opens the install pop-up for an OS (the main build for it). */
  open: (os: OS) => void;
};

export const InstallDialogContext = createContext<InstallDialogContextValue>({ open: () => {} });

/** Every "Download" button on the site opens the same pop-up through this. */
export function useInstallDialog(): InstallDialogContextValue {
  return useContext(InstallDialogContext);
}
