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

let activeStartupTimer: ReturnType<typeof setTimeout> | null = null;
let activeSubTimers: ReturnType<typeof setTimeout>[] = [];
let lastScheduledCart: string | null = null;

export function sendStartupSequence(
  cartName: string,
  initialColorId?: string,
  deviceOverride?: 'Desktop' | 'Mobile',
  delayMs = 15000
): () => void {
  // If already pending for this cartName, don't restart or cancel it (avoids React StrictMode cancellation)
  if (lastScheduledCart === cartName && activeStartupTimer !== null) {
    return () => {};
  }
  lastScheduledCart = cartName;

  // Clear any previous brand timers if brand actually changed
  if (activeStartupTimer) {
    clearTimeout(activeStartupTimer);
    activeStartupTimer = null;
  }
  activeSubTimers.forEach((t) => clearTimeout(t));
  activeSubTimers = [];

  const isMobile =
    typeof window !== 'undefined' &&
    (window.innerWidth <= 768 || /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent));
  const device = deviceOverride || (isMobile ? 'Mobile' : 'Desktop');

  console.log(`[StreamPixel] Waiting ${delayMs / 1000}s delay before sending startup post messages...`);

  activeStartupTimer = setTimeout(() => {
    activeStartupTimer = null;

    // 1. Startup postMessage
    emitUIInteraction({ cart: 'Startup' });

    // 2. Desktop ya Mobile postMessage (using cart key)
    activeSubTimers.push(
      setTimeout(() => {
        emitUIInteraction({ cart: device });
      }, 100)
    );

    // 3. Studio environment postMessage
    activeSubTimers.push(
      setTimeout(() => {
        emitUIInteraction({ cart: 'Studio' });
      }, 200)
    );

    // 4. Selected cart ka name postMessage
    activeSubTimers.push(
      setTimeout(() => {
        emitUIInteraction({ cart: cartName });
      }, 300)
    );

    // 5. Initial selected color postMessage if provided
    if (initialColorId) {
      activeSubTimers.push(
        setTimeout(() => {
          emitUIInteraction({ cart: initialColorId });
        }, 400)
      );
    }
  }, delayMs);

  return () => {
    // Intentionally kept safe so StrictMode doesn't kill in-flight startup delay
  };
}

export function sendStartupMessage(): void {
  emitUIInteraction({ cart: 'Startup' });
}

export function sendDeviceMessage(device?: 'Desktop' | 'Mobile'): void {
  const isMobile =
    typeof window !== 'undefined' &&
    (window.innerWidth <= 768 || /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent));
  emitUIInteraction({ cart: device || (isMobile ? 'Mobile' : 'Desktop') });
}

export function sendCartMessage(cartName: string): void {
  emitUIInteraction({ cart: cartName });
}

export function sendColorMessage(colorId: string, _finish?: string, _colorName?: string): void {
  // Post message format: { cart: value }
  emitUIInteraction({ cart: colorId });
}

export function sendRimMessage(rimId: string, _rimName?: string): void {
  emitUIInteraction({ cart: rimId });
}

export function sendInteriorMessage(interiorId: string, _interiorName?: string): void {
  emitUIInteraction({ cart: interiorId });
}

export function sendEnclosureMessage(enclosureId: string, _name?: string, cartName?: string): void {
  let finalId = enclosureId;
  const target = (cartName || _name || enclosureId).toLowerCase();
  if (target.includes('club') || enclosureId === 'ClubCar_Precedent_Rail_Enclosure') {
    finalId = 'ClubCar_Precedent_Rail_Enclosure';
  } else if (target.includes('yamaha') || enclosureId === 'Yamaha_Rail_Enclosure') {
    finalId = 'Yamaha_Rail_Enclosure';
  } else if (
    target.includes('ezgo') ||
    target.includes('e-z-go') ||
    target.includes('rxv') ||
    enclosureId === '3_sided_Enclosure_RXV'
  ) {
    finalId = '3_sided_Enclosure_RXV';
  }
  emitUIInteraction({ cart: finalId });
}

export function sendEnclosureColorMessage(
  colorId: string,
  _finish?: string,
  _colorName?: string,
  cartName?: string
): void {
  let brandPrefix = 'Yamaha';
  const rawCart =
    cartName ||
    (_finish && !['metallic', 'gloss', 'matte', 'canvas', 'pattern'].includes(_finish.toLowerCase())
      ? _finish
      : undefined);

  if (rawCart) {
    const lower = rawCart.toLowerCase();
    if (lower.includes('yamaha')) brandPrefix = 'Yamaha';
    else if (lower.includes('club')) brandPrefix = 'ClubCar';
    else if (lower.includes('ezgo') || lower.includes('e-z-go')) brandPrefix = 'EZGO';
    else brandPrefix = rawCart.replace(/\s+/g, '');
  }

  let finalId = colorId;
  if (!colorId.includes('_Enclosure_')) {
    const cleanSuffix = colorId.startsWith('_') ? colorId.slice(1) : colorId;
    finalId = `${brandPrefix}_Enclosure_${cleanSuffix}`;
  }

  emitUIInteraction({ cart: finalId });
}

export function sendAccessoryMessage(accessories: string[]): void {
  emitUIInteraction({ cart: accessories.join(',') });
}

export function sendMapMessage(mapId: string): void {
  emitUIInteraction({ cart: mapId });
}

export function sendTabCineMessage(_cineId: string): void {
  // Disabled per user request: Cine_ post messages removed
}

export function sendCamMessage(camMode: string): void {
  emitUIInteraction({ cart: camMode });
}

export function sendMuteAudioMessage(): void {
  emitUIInteraction({ cart: 'mute' });
}

export function sendUnmuteAudioMessage(): void {
  emitUIInteraction({ cart: 'unmute' });
}
