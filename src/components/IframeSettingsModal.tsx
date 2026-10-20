import React, { useState, useEffect } from 'react';
import { X, Globe, Image as ImageIcon, Check, ExternalLink } from 'lucide-react';

export interface IframeSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  useIframe: boolean;
  setUseIframe: (use: boolean) => void;
  iframeUrl: string;
  setIframeUrl: (url: string) => void;
}

export const SAMPLE_3D_URLS = [
  {
    name: 'StreamPixel 3D Stream (Live)',
    url: 'https://share.streampixel.io/6ac7661e2b047825b6d0526e',
  },
  {
    name: 'StreamPixel Backup Stream',
    url: 'https://share.streampixel.io/6ac7661e2b047825b6d0526e',
  },
  {
    name: 'Sketchfab Interactive 3D Model',
    url: 'https://sketchfab.com/models/2f7c04ff896541f9859f139556e4c732/embed?autostart=1&ui_controls=0&ui_infos=0',
  },
];

export const IframeSettingsModal: React.FC<IframeSettingsModalProps> = ({
  isOpen,
  onClose,
  useIframe,
  setUseIframe,
  iframeUrl,
  setIframeUrl,
}) => {
  const [tempUrl, setTempUrl] = useState(iframeUrl);
  const [tempUseIframe, setTempUseIframe] = useState(useIframe);

  useEffect(() => {
    setTempUrl(iframeUrl);
    setTempUseIframe(useIframe);
  }, [iframeUrl, useIframe, isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    setUseIframe(tempUseIframe);
    setIframeUrl(tempUrl);
    try {
      localStorage.setItem('customizer_use_iframe', String(tempUseIframe));
      localStorage.setItem('customizer_iframe_url', tempUrl);
    } catch {
      // ignore
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-[#16171d] border border-white/15 rounded-xl p-6 md:p-8 text-stone-200 shadow-2xl">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 text-stone-400 hover:text-white p-1 rounded-sm cursor-pointer transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-6">
          <span className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[#D1453E]">
            VIEWPORT SOURCE
          </span>
          <h2 className="text-xl font-bold text-white tracking-wide mt-1">
            Visualizer Source Settings
          </h2>
          <p className="text-xs text-stone-400 mt-1">
            Toggle between the high-res studio environment image and your live 3D iframe stream.
          </p>
        </div>

        {/* Source Mode Toggle */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          <button
            type="button"
            onClick={() => setTempUseIframe(false)}
            className={`flex flex-col items-center justify-center p-4 rounded-lg border transition-all cursor-pointer ${
              !tempUseIframe
                ? 'bg-[#22242a] border-[#D1453E] text-stone-100 shadow-[0_0_14px_rgba(209,69,62,0.3)]'
                : 'bg-[#121316] border-white/10 text-stone-400 hover:text-stone-200'
            }`}
          >
            <ImageIcon className="w-6 h-6 mb-2 text-[#D1453E]" />
            <span className="text-xs font-semibold uppercase tracking-wider">Image Mode</span>
            <span className="text-[10px] text-stone-500 mt-0.5">Studio high-res asset</span>
          </button>

          <button
            type="button"
            onClick={() => setTempUseIframe(true)}
            className={`flex flex-col items-center justify-center p-4 rounded-lg border transition-all cursor-pointer ${
              tempUseIframe
                ? 'bg-[#22242a] border-[#D1453E] text-stone-100 shadow-[0_0_14px_rgba(209,69,62,0.3)]'
                : 'bg-[#121316] border-white/10 text-stone-400 hover:text-stone-200'
            }`}
          >
            <Globe className="w-6 h-6 mb-2 text-[#D1453E]" />
            <span className="text-xs font-semibold uppercase tracking-wider">3D Iframe Stream</span>
            <span className="text-[10px] text-stone-500 mt-0.5">Embed live 3D engine</span>
          </button>
        </div>

        {/* Iframe URL Input */}
        <div className="space-y-3 mb-6">
          <label className="block text-xs uppercase tracking-wider text-stone-400 font-semibold">
            3D Stream / Iframe Embed URL
          </label>
          <input
            type="url"
            placeholder="https://share.streampixel.io/6ac7661e2b047825b6d0526e"
            value={tempUrl}
            onChange={(e) => setTempUrl(e.target.value)}
            className="w-full bg-[#101114] border border-white/10 rounded px-3.5 py-2.5 text-xs text-white placeholder-stone-600 focus:outline-none focus:border-[#D1453E] transition-colors font-mono"
          />

          <div className="text-[11px] text-stone-400 mt-2">
            Preset Demos:
            <div className="flex flex-col gap-1.5 mt-1.5">
              {SAMPLE_3D_URLS.map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setTempUrl(sample.url);
                    setTempUseIframe(true);
                  }}
                  className="text-left text-[11px] text-stone-400 hover:text-[#D1453E] flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ExternalLink className="w-3 h-3 text-[#D1453E]" />
                  <span>{sample.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="w-full py-3 rounded bg-[#D1453E] hover:bg-[#b73028] text-white flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-widest cursor-pointer shadow-lg transition-all"
        >
          <Check className="w-4 h-4 stroke-[3]" />
          <span>Apply Configuration</span>
        </button>
      </div>
    </div>
  );
};

export default IframeSettingsModal;
