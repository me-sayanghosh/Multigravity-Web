import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { downloadsFor, type DownloadAsset, type OS } from '@/config/downloads';
import { latestRelease } from '@/config/releases';
import { trackDownload } from '@/lib/analytics';
import { InstallDialog } from './InstallDialog';
import { InstallDialogContext } from './context';

export function InstallDialogProvider({ children }: { children: ReactNode }) {
  const [asset, setAsset] = useState<DownloadAsset | null>(null);
  const open = useCallback((os: OS) => setAsset(downloadsFor(os)[0] ?? null), []);
  const close = useCallback(() => setAsset(null), []);
  const value = useMemo(() => ({ open }), [open]);

  return (
    <InstallDialogContext.Provider value={value}>
      {children}
      {asset && (
        <InstallDialog
          asset={asset}
          onClose={close}
          onDownload={(chosen) => trackDownload(chosen, latestRelease.version)}
        />
      )}
    </InstallDialogContext.Provider>
  );
}
