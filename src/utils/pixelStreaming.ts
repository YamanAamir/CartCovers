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
let lastDeviceSent: 'Desktop' | 'Mobile' | null = null;
let resizeDebounceTimer: ReturnType<typeof setTimeout> | null = null;
const activeWheelByCart: Record<string, string> = {};

/** Resets wheel and rim group tracking back to default Standard wheel + Rims for the specified cart. */
export function resetRimGroupState(cartName?: string | null): void {
  if (!cartName) return;
  activeWheelByCart[resolveCartPrefix(cartName)] = 'Standard';
}

export function getDeviceType(deviceOverride?: 'Desktop' | 'Mobile'): 'Desktop' | 'Mobile' {
  if (deviceOverride) return deviceOverride;
  if (typeof window === 'undefined') return 'Desktop';
  return window.innerWidth <= 768 ? 'Mobile' : 'Desktop';
}

// Global listener: whenever screen size/width changes, send 'Desktop' or 'Mobile' postMessage
if (typeof window !== 'undefined') {
  const handleWindowResize = () => {
    const currentDevice = getDeviceType();
    // If device classification (Desktop <-> Mobile) crossed, emit immediately
    if (lastDeviceSent !== currentDevice) {
      lastDeviceSent = currentDevice;
      emitUIInteraction({ cart: currentDevice });
    }
    // Also re-verify after settled resize delay
    if (resizeDebounceTimer) clearTimeout(resizeDebounceTimer);
    resizeDebounceTimer = setTimeout(() => {
      const settledDevice = getDeviceType();
      if (lastDeviceSent !== settledDevice) {
        lastDeviceSent = settledDevice;
        emitUIInteraction({ cart: settledDevice });
      }
    }, 120);
  };

  window.addEventListener('resize', handleWindowResize);
  window.addEventListener('orientationchange', handleWindowResize);
}

export function sendStartupSequence(
  cartName: string,
  initialColorId?: string,
  deviceOverride?: 'Desktop' | 'Mobile',
  delayMs = 15000
): () => void {
  // If already pending for this cartName, don't restart or cancel it (avoids React StrictMode cancellation)
  if (lastScheduledCart === cartName && activeStartupTimer !== null) {
    return () => { };
  }
  lastScheduledCart = cartName;
  activeWheelByCart[resolveCartPrefix(cartName)] = 'Standard';

  // Clear any previous brand timers if brand actually changed
  if (activeStartupTimer) {
    clearTimeout(activeStartupTimer);
    activeStartupTimer = null;
  }
  activeSubTimers.forEach((t) => clearTimeout(t));
  activeSubTimers = [];

  console.log(`[StreamPixel] Waiting ${delayMs / 1000}s delay before sending startup post messages...`);

  activeStartupTimer = setTimeout(() => {
    activeStartupTimer = null;

    // 1. Startup postMessage
    emitUIInteraction({ cart: 'Startup' });

    // 2. Desktop ya Mobile postMessage (using cart key) based on current screen width at time of sending
    const currentDevice = getDeviceType(deviceOverride);
    lastDeviceSent = currentDevice;

    activeSubTimers.push(
      setTimeout(() => {
        emitUIInteraction({ cart: currentDevice });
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
          emitUIInteraction({ cart: applyActiveCartPrefix(initialColorId, cartName) });
        }, 400)
      );
    }
  }, delayMs);

  return () => {
    // Intentionally kept safe so StrictMode doesn't kill in-flight startup delay
  };
}

export function resolveCartPrefix(rawCart?: string | null): string {
  if (!rawCart) return 'ClubCar';
  const lower = rawCart.trim().toLowerCase();
  if (lower.includes('carryall')) return 'Carryall';
  if (lower.includes('umax')) return 'Umax';
  if (lower.includes('yamaha')) return 'Yamaha';
  if (lower.includes('ezgo') || lower.includes('e-z-go')) return 'EZGO';
  if (lower.includes('club')) return 'ClubCar';
  return rawCart.replace(/\s+/g, '');
}

export function applyActiveCartPrefix(messageId: string, cartName?: string | null): string {
  const effectiveCart = cartName ?? lastScheduledCart;
  if (!effectiveCart) return messageId;
  const activePrefix = resolveCartPrefix(effectiveCart);
  if (/^(ClubCar|Yamaha|EZGO|Carryall|Umax)_/i.test(messageId)) {
    return messageId.replace(/^(ClubCar|Yamaha|EZGO|Carryall|Umax)_/i, `${activePrefix}_`);
  }
  return messageId;
}

export function sendStartupMessage(): void {
  emitUIInteraction({ cart: 'Startup' });
}

export function sendDeviceMessage(device?: 'Desktop' | 'Mobile'): void {
  const currentDevice = getDeviceType(device);
  lastDeviceSent = currentDevice;
  emitUIInteraction({ cart: currentDevice });
}

export function sendCartMessage(cartName: string): void {
  emitUIInteraction({ cart: cartName });
}

export function sendColorMessage(
  colorId: string,
  _finish?: string,
  _colorName?: string,
  cartName?: string
): void {
  // Post message format: { cart: value }
  emitUIInteraction({ cart: applyActiveCartPrefix(colorId, cartName) });
}

const WHEEL_NAME_MAP: Record<string, string> = {
  standard: 'Standard',
  'standard-wheel': 'Standard',
  'standard-wheels': 'Standard',
  'machined-black': 'Standard',
  'x-comp-xt': 'XComp_XT',
  'x_comp_xt': 'XComp_XT',
  xcomp_xt: 'XComp_XT',
  'x-comp-at': 'XComp_AT',
  'x_comp_at': 'XComp_AT',
  xcomp_at: 'XComp_AT',
  'x-comp-ht': 'XComp_HT',
  'x_comp_ht': 'XComp_HT',
  xcomp_ht: 'XComp_HT',
  'gladiator-ap': 'Gladiator_AP',
  'gladiator_ap': 'Gladiator_AP',
  gladiatorap: 'Gladiator_AP',
};

const getRimGroup = (wheelName: string): 'Rims' | 'XRims' =>
  wheelName === 'Standard' ? 'Rims' : 'XRims';

export function sendRimMessage(rimId: string, _rimName?: string, cartName?: string): void {
  const cartPrefix = resolveCartPrefix(cartName ?? lastScheduledCart ?? _rimName);
  const cleanWheelId = rimId.trim();
  const strippedWheelId = cleanWheelId.replace(
    /^(ClubCar|Yamaha|EZGO|Carryall|Umax)_/i,
    ''
  );
  const nextWheel = WHEEL_NAME_MAP[strippedWheelId.toLowerCase()] || strippedWheelId;
  const prevWheel = activeWheelByCart[cartPrefix] || 'Standard';

  // Skip re-emitting the same wheel so Unreal toggle visibility does not hide the active tire
  if (prevWheel === nextWheel) {
    return;
  }

  const prevRimGroup = getRimGroup(prevWheel);
  const nextRimGroup = getRimGroup(nextWheel);

  // Unreal toggles both wheel and rim visibility: turn off previous wheel (and old rim group on Rims <-> XRims switches) first
  emitUIInteraction({ cart: `${cartPrefix}_${prevWheel}` });
  if (prevRimGroup !== nextRimGroup) {
    emitUIInteraction({ cart: `${cartPrefix}_${prevRimGroup}` });
    emitUIInteraction({ cart: `${cartPrefix}_${nextRimGroup}` });
  }
  emitUIInteraction({ cart: `${cartPrefix}_${nextWheel}` });

  activeWheelByCart[cartPrefix] = nextWheel;
}

export function sendInteriorMessage(
  interiorId: string,
  _interiorName?: string,
  cartName?: string
): void {
  emitUIInteraction({ cart: applyActiveCartPrefix(interiorId, cartName) });
}

export function sendEnclosureMessage(
  enclosureId?: string | null,
  _name?: string,
  cartName?: string
): void {
  if (!enclosureId || enclosureId.toLowerCase() === 'none') {
    return;
  }
  emitUIInteraction({ cart: applyActiveCartPrefix(enclosureId, cartName) });
}

export function sendEnclosureColorMessage(
  colorId: string,
  _finish?: string,
  _colorName?: string,
  enclosureIdOrBrand?: string | null,
  brandName?: string
): void {
  const cleanSuffix = colorId.startsWith('_') ? colorId.slice(1) : colorId;
  const activeCart = brandName ?? lastScheduledCart;

  // If an active enclosure ID is provided (e.g. 'ClubCar_Precedent_Rail_Enclosure' or 'Carryall_Precedent_Rail_Enclosure')
  const isEnclosureId =
    Boolean(enclosureIdOrBrand) &&
    !['yamaha', 'club car', 'clubcar', 'ezgo', 'e-z-go', 'carryall', 'umax'].includes(
      enclosureIdOrBrand!.trim().toLowerCase()
    );

  if (isEnclosureId && enclosureIdOrBrand) {
    const prefixedEnclosure = applyActiveCartPrefix(enclosureIdOrBrand, activeCart);
    const prefixedColor = applyActiveCartPrefix(colorId, activeCart);
    if (prefixedColor.startsWith(`${prefixedEnclosure}_`)) {
      emitUIInteraction({ cart: prefixedColor });
      return;
    }
    emitUIInteraction({ cart: `${prefixedEnclosure}_${cleanSuffix}` });
    return;
  }

  // Fallback to brand-based format if specific enclosure ID is not provided
  const rawCart =
    activeCart ||
    enclosureIdOrBrand ||
    (_finish && !['metallic', 'gloss', 'matte', 'canvas', 'pattern'].includes(_finish.toLowerCase())
      ? _finish
      : undefined);

  const brandPrefix = resolveCartPrefix(rawCart);

  let finalId = applyActiveCartPrefix(colorId, rawCart);
  if (!finalId.includes('_Enclosure_')) {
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
