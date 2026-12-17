import React from 'react';
import { AlertCircle, ArrowRight, Loader2, ShoppingCart } from 'lucide-react';

/**
 * idle: ready · busy: pricing the build on Cart Covers · notice: some products could not be added and the
 * shopper decides whether to go on with the rest (cartUrl) · error: nothing was sent.
 */
export type AddToCartState =
  | { status: 'idle' }
  | { status: 'busy' }
  | { status: 'notice'; message: string; cartUrl: string }
  | { status: 'error'; message: string };

interface AddToCartButtonProps {
  state: AddToCartState;
  disabled?: boolean;
  onAdd: () => void;
  onContinue: (cartUrl: string) => void;
  tabIndex?: number;
  /** sidebar: full-width bar at the bottom of the desktop cart panel · drawer: rounded button in the mobile sheet */
  variant?: 'sidebar' | 'drawer';
}

export const AddToCartButton: React.FC<AddToCartButtonProps> = ({
  state,
  disabled = false,
  onAdd,
  onContinue,
  tabIndex,
  variant = 'drawer',
}) => {
  const busy = state.status === 'busy';
  const notice = state.status === 'notice' ? state : null;
  const message = state.status === 'notice' || state.status === 'error' ? state.message : '';

  const shape =
    variant === 'sidebar'
      ? 'w-full h-[54px] lg:h-[58px] text-xs sm:text-sm uppercase tracking-wider'
      : 'w-full rounded-[6px] py-3 sm:py-3.5 px-4 text-sm tracking-wide shadow-md';

  return (
    <div className={variant === 'sidebar' ? 'shrink-0' : 'space-y-2'}>
      {message && (
        <div
          role={state.status === 'error' ? 'alert' : 'status'}
          className={`flex items-start gap-2 text-[11.5px] leading-snug font-['Poppins',sans-serif] ${
            variant === 'sidebar' ? 'px-4 py-2.5 border-t border-[#eceef1]' : ''
          } ${state.status === 'error' ? 'text-red-600' : 'text-[#7a5b00]'}`}
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-px" />
          <span>{message}</span>
        </div>
      )}
      <button
        type="button"
        tabIndex={tabIndex}
        disabled={disabled || busy}
        onClick={() => (notice ? onContinue(notice.cartUrl) : onAdd())}
        className={`${shape} bg-[#70AC1F] hover:bg-[#5e9418] active:bg-[#4e7c12] disabled:bg-[#a9c98a] disabled:cursor-not-allowed text-white font-semibold flex items-center justify-center gap-2 transition-colors duration-200 cursor-pointer group font-['Poppins',sans-serif]`}
      >
        {busy ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Adding to cart…</span>
          </>
        ) : notice ? (
          <>
            <span>Continue to Cart</span>
            <ArrowRight className="w-4 h-4 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-1" />
          </>
        ) : (
          <>
            <ShoppingCart className="w-4 h-4 stroke-[2.2]" />
            <span>Add Build to Cart</span>
            <ArrowRight className="w-4 h-4 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-1" />
          </>
        )}
      </button>
    </div>
  );
};

export default AddToCartButton;
