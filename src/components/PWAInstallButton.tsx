import { useState } from 'react';
import { MonitorSmartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { Language } from '../types';

interface PWAInstallButtonProps {
  lang: Language;
}

export function PWAInstallButton({ lang }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-orange-700 bg-orange-50 hover:bg-orange-100 border border-orange-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
      >
        <MonitorSmartphone className="w-3.5 h-3.5 shrink-0" />
        <span>{lang === 'en' ? 'Install App' : 'App Install'}</span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
      >
        <MonitorSmartphone className="w-3.5 h-3.5 shrink-0" />
        <span>{lang === 'en' ? 'Install App' : 'App Install'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 bg-neutral-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm bg-white border border-neutral-200 rounded-xl shadow-xl p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-display text-base font-bold text-neutral-900">
                {lang === 'en' ? 'Install LabelPack' : 'LabelPack Install Karein'}
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close"
                className="p-1 text-neutral-500 hover:text-neutral-900 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <p className="text-sm text-neutral-600 mt-3 leading-relaxed">
                {lang === 'en'
                  ? '1. Tap the Share button in Safari.\n2. Scroll down and choose Add to Home Screen.'
                  : '1. Safari mein Share button dabayein.\n2. Neechay scroll kar ke Add to Home Screen select karein.'}
              </p>
            ) : (
              <div className="text-sm text-neutral-600 mt-3 space-y-2 leading-relaxed">
                <p>
                  {lang === 'en'
                    ? 'Desktop Chrome / Edge: Open the published URL, then click the Install icon in the address bar.'
                    : 'Computer Chrome / Edge: Published website link khol kar address bar mein Install icon dabayein.'}
                </p>
                <p>
                  {lang === 'en'
                    ? 'Android Chrome: Open the published URL, tap the 3-dot menu, then choose Add to Home screen / Install app.'
                    : 'Android Chrome: Published link khol kar 3-dot menu dabayein aur Install App / Add to Home Screen select karein.'}
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-4 w-full py-2 text-xs font-semibold text-neutral-800 bg-neutral-100 hover:bg-neutral-200 rounded-lg cursor-pointer"
            >
              {lang === 'en' ? 'Got it' : 'Theek hai'}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
