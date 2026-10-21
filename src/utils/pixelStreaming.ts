// StreamPixel and Unreal Engine Pixel Streaming communication utility

type StreamListener = (data: any) => void;
const listeners: Set<StreamListener> = new Set();

// Listen for messages from StreamPixel iframe
if (typeof window !== 'undefined') {
  window.addEventListener('message', (event) => {
    try {
      const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
      if (data) {
        listeners.forEach((cb) => {
          try {
            cb(data);
          } catch (e) {
            console.error('Error in stream listener:', e);
          }
        });
      }
    } catch {
      // ignore
    }
  });
}

export function addStreamMessageListener(callback: StreamListener): () => void {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

export function emitUIInteraction(descriptor: Record<string, unknown> | string): void {
  try {
    console.log('[StreamPixel] →', descriptor);

    // 1. If running with Unreal Engine client wrapper
    if (window.unrealClient?.emitUIInteraction) {
      window.unrealClient.emitUIInteraction(
        typeof descriptor === 'string' ? { command: descriptor } : descriptor
      );
    }

    // 2. PostMessage to any iframe on the page
    const iframes = document.querySelectorAll('iframe');
    iframes.forEach((iframe) => {
      try {
        iframe.contentWindow?.postMessage(descriptor, '*');
        if (typeof descriptor === 'object') {
          iframe.contentWindow?.postMessage(JSON.stringify(descriptor), '*');
        }
      } catch {
        // ignore cross-origin restrictions
      }
    });
  } catch (err) {
    console.warn('PixelStreaming emitUIInteraction error:', err);
  }
}

// ---------------------------------------------------------------------------
// ---------------------------------------------------------------------------
export function sendStartupSequence(
  cartName: string,
  initialColorId?: string,
  deviceOverride?: 'Desktop' | 'Mobile'
): void {
  const isMobile =
    typeof window !== 'undefined' &&
    (window.innerWidth <= 768 || /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent));
  const device = deviceOverride || (isMobile ? 'Mobile' : 'Desktop');

  // 1. Startup map postMessage
  emitUIInteraction({ cart: 'Startup' });

  // 2. Desktop ya Mobile postMessage
  emitUIInteraction({ device });

  // 3. Selected cart ka name postMessage
  emitUIInteraction({ cart: cartName });

  // 4. Initial selected color postMessage if provided
  if (initialColorId) {
    emitUIInteraction({ cart: initialColorId });
  }
}

export function sendStartupMessage(): void {
  emitUIInteraction({ cart: 'Startup' });
}

export function sendDeviceMessage(device?: 'Desktop' | 'Mobile'): void {
  const isMobile =
    typeof window !== 'undefined' &&
    (window.innerWidth <= 768 || /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent));
  emitUIInteraction({ device: device || (isMobile ? 'Mobile' : 'Desktop') });
}

export function sendCartMessage(cartName: string): void {
  emitUIInteraction({ cart: cartName });
}

export function sendColorMessage(colorId: string, _finish?: string, _colorName?: string): void {
  // Post message format: { cart: "ClubCar_DarkGreen" }
  emitUIInteraction({ cart: colorId });
}

export function sendRimMessage(rimId: string, rimName?: string): void {
  emitUIInteraction({
    cart: rimId,
    type: 'Rim',
    rim: rimId,
    wheels: rimId,
    name: rimName || rimId,
  });
}

export function sendInteriorMessage(interiorId: string, interiorName?: string): void {
  emitUIInteraction({
    cart: interiorId,
    type: 'Interior',
    interior: interiorId,
    seats: interiorId,
    name: interiorName || interiorId,
  });
}

export function sendEnclosureMessage(enclosureId: string, name?: string): void {
  emitUIInteraction({
    cart: enclosureId,
    type: 'Enclosure',
    enclosure: enclosureId,
    name: name || enclosureId,
  });
}

export function sendAccessoryMessage(accessories: string[]): void {
  emitUIInteraction({
    type: 'Accessories',
    accessories,
  });
}

export function sendMapMessage(mapId: string): void {
  emitUIInteraction({ cart: mapId });
}

export function sendTabCineMessage(cineId: string): void {
  emitUIInteraction({
    type: 'Cine',
    cine: cineId,
    camera: cineId,
  });
}

export function sendCamMessage(camMode: string): void {
  emitUIInteraction({
    type: 'Camera',
    mode: camMode,
  });
}

export function sendMuteAudioMessage(): void {
  emitUIInteraction({
    type: 'Audio',
    action: 'mute',
  });
}

export function sendUnmuteAudioMessage(): void {
  emitUIInteraction({
    type: 'Audio',
    action: 'unmute',
  });
}
