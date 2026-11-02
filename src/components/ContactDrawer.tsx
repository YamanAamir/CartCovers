import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Clock,
  Mail,
  Phone,
  X,
  CheckCircle2,
} from 'lucide-react';

export interface ContactDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  initialBrand?: string;
}

const CHAMFER_INPUT_CLIP =
  'polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px)';
const CHAMFER_BTN_CLIP =
  'polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)';

export const ContactDrawer: React.FC<ContactDrawerProps> = ({
  isOpen,
  onClose,
  initialBrand,
}) => {
  const [contactReason, setContactReason] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [address, setAddress] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [yearModel, setYearModel] = useState('');
  const [golfCartBrand, setGolfCartBrand] = useState(initialBrand || '');
  const [powerType, setPowerType] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync initial brand if provided
  useEffect(() => {
    if (initialBrand) {
      setGolfCartBrand(initialBrand);
    }
  }, [initialBrand]);

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Prevent background scrolling when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulate API inquiry submission
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
    }, 600);
  };

  const handleReset = () => {
    setIsSubmitted(false);
    setContactReason('');
    setFirstName('');
    setLastName('');
    setAddress('');
    setEmail('');
    setPhone('');
    setYearModel('');
    setGolfCartBrand(initialBrand || '');
    setPowerType('');
    setMessage('');
  };

  return (
    <>
      {/* Dimmed Backdrop */}
      <div
        className={`fixed inset-0 bg-black/60 backdrop-blur-[2px] z-50 transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-In Side Drawer */}
      <aside
        className={`fixed top-0 right-0 h-full w-full max-w-[420px] sm:max-w-[450px] bg-[#1a1c20] text-white z-50 shadow-[-10px_0_30px_rgba(0,0,0,0.6)] flex flex-col border-l border-[#2e313b] transform transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Contact Us"
      >
        {/* Header: Back arrow in Red + "Contact Us" + Close X button */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#2e313b] shrink-0">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="p-1 -ml-1 text-[#D1453E] hover:text-[#e8534b] transition-transform duration-150 hover:-translate-x-0.5 cursor-pointer"
              aria-label="Back / Close Contact"
              id="btn-close-contact-drawer-back"
            >
              <ArrowLeft className="w-5 h-5 stroke-[2.5]" />
            </button>
            <h2 className="text-lg font-medium tracking-tight text-white m-0 font-['Kdam_Thmor_Pro']">
              Contact Us
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-white transition-colors cursor-pointer"
            aria-label="Close Contact"
            id="btn-close-contact-drawer-x"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Drawer Body */}
        <div className="flex-1 overflow-y-auto no-scrollbar px-5 py-5 space-y-6">
          {isSubmitted ? (
            /* Submission Confirmation Screen */
            <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#D1453E]/15 border border-[#D1453E]/40 flex items-center justify-center text-[#D1453E]">
                <CheckCircle2 className="w-8 h-8 stroke-[2]" />
              </div>
              <h3 className="text-xl font-medium text-white tracking-tight font-['Kdam_Thmor_Pro']">
                Inquiry Received!
              </h3>
              <p className="text-xs text-gray-300 max-w-[280px] leading-relaxed">
                Thank you for contacting us. A golf cart specialist from our team will review
                your details and reach out shortly.
              </p>
              <div className="pt-4 flex flex-col gap-2.5 w-full max-w-[240px]">
                <button
                  type="button"
                  onClick={onClose}
                  style={{ clipPath: CHAMFER_BTN_CLIP }}
                  className="w-full bg-[#D1453E] hover:bg-[#b8312a] text-white py-2.5 px-4 font-medium text-xs tracking-wide transition-all duration-150 active:scale-95 cursor-pointer font-['Kdam_Thmor_Pro']"
                >
                  Back to Customizer
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="w-full text-xs text-gray-400 hover:text-white py-1.5 transition-colors cursor-pointer"
                >
                  Send another inquiry
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Top Contact Info Section */}
              <div>
                <span className="text-[10px] text-gray-400 font-medium uppercase tracking-wider block font-['Kdam_Thmor_Pro']">
                  Need Help With Your Build?
                </span>
                <h3 className="text-base sm:text-lg font-medium text-white tracking-tight mt-0.5 font-['Kdam_Thmor_Pro']">
                  Talk to our team.
                </h3>

                {/* Quick Contact Cards */}
                <div className="grid grid-cols-2 gap-2.5 mt-3">
                  {/* Call / Text Card */}
                  <div
                    style={{ clipPath: CHAMFER_BTN_CLIP }}
                    className="p-[1px] bg-[#333642] hover:bg-[#D1453E]/60 transition-colors"
                  >
                    <a
                      href="tel:5718822787"
                      style={{ clipPath: CHAMFER_BTN_CLIP }}
                      className="bg-[#14161a] hover:bg-[#181a20] p-3 flex flex-col justify-between h-full transition-colors cursor-pointer group select-none block"
                    >
                      <div className="flex items-center justify-between">
                        <div className="w-6 h-6 rounded-[2px] bg-[#D1453E]/15 flex items-center justify-center">
                          <Phone className="w-3.5 h-3.5 text-[#D1453E]" />
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-[#D1453E] opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                      <div className="mt-2.5">
                        <span className="text-xs font-medium text-white block font-['Kdam_Thmor_Pro']">
                          Call / Text
                        </span>
                        <span className="text-[11px] text-gray-400 block mt-0.5 leading-tight">
                          571-88-CARTS
                        </span>
                        <span className="text-[10px] text-gray-500 block leading-tight">
                          (571-882-2787)
                        </span>
                      </div>
                    </a>
                  </div>

                  {/* Email Us Card */}
                  <div
                    style={{ clipPath: CHAMFER_BTN_CLIP }}
                    className="p-[1px] bg-[#333642] hover:bg-[#D1453E]/60 transition-colors"
                  >
                    <a
                      href="mailto:sales@gcmod.com"
                      style={{ clipPath: CHAMFER_BTN_CLIP }}
                      className="bg-[#14161a] hover:bg-[#181a20] p-3 flex flex-col justify-between h-full transition-colors cursor-pointer group select-none block"
                    >
                      <div className="flex items-center justify-between">
                        <div className="w-6 h-6 rounded-[2px] bg-[#D1453E]/15 flex items-center justify-center">
                          <Mail className="w-3.5 h-3.5 text-[#D1453E]" />
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-[#D1453E] opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                      <div className="mt-2.5">
                        <span className="text-xs font-medium text-white block font-['Kdam_Thmor_Pro']">
                          Email Us
                        </span>
                        <span className="text-[11px] text-gray-400 block mt-0.5 leading-tight truncate">
                          sales@gcmod.com
                        </span>
                      </div>
                    </a>
                  </div>
                </div>
              </div>

              {/* Thin Divider */}
              <div className="h-px bg-[#2e313b] w-full" />

              {/* Inquiry Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <h4 className="text-base font-medium text-white tracking-tight font-['Kdam_Thmor_Pro']">
                    Send an Inquiry
                  </h4>
                  <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">
                    Fill out the form below and our team will get back to you.
                  </p>
                </div>

                {/* Contact Reason */}
                <div>
                  <label
                    htmlFor="contact-reason"
                    className="block text-[10px] uppercase tracking-wider text-gray-400 mb-1.5 font-['Kdam_Thmor_Pro']"
                  >
                    Contact Reason
                  </label>
                  <div
                    style={{ clipPath: CHAMFER_INPUT_CLIP }}
                    className="p-[1px] bg-[#30333d] focus-within:bg-[#D1453E] transition-colors"
                  >
                    <div className="relative bg-[#14161a] flex items-center" style={{ clipPath: CHAMFER_INPUT_CLIP }}>
                      <select
                        id="contact-reason"
                        value={contactReason}
                        onChange={(e) => setContactReason(e.target.value)}
                        required
                        className="w-full bg-transparent px-3 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none appearance-none cursor-pointer pr-8 font-['Kdam_Thmor_Pro']"
                      >
                        <option value="" disabled className="bg-[#1a1c20] text-gray-400">
                          Select inquiry type
                        </option>
                        <option value="General Inquiry" className="bg-[#1a1c20] text-white">
                          General Inquiry
                        </option>
                        <option value="Custom Build Help" className="bg-[#1a1c20] text-white">
                          Custom Build Help
                        </option>
                        <option value="Enclosure Inquiry" className="bg-[#1a1c20] text-white">
                          Enclosure Questions &amp; Fitment
                        </option>
                        <option value="Pricing & Quotes" className="bg-[#1a1c20] text-white">
                          Pricing &amp; Custom Quotes
                        </option>
                        <option value="Parts & Upgrades" className="bg-[#1a1c20] text-white">
                          Parts, Seats &amp; Wheels
                        </option>
                        <option value="Shipping & Delivery" className="bg-[#1a1c20] text-white">
                          Shipping &amp; Delivery
                        </option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-[#D1453E] absolute right-2.5 pointer-events-none" />
                    </div>
                  </div>
                </div>

                {/* First Name & Last Name (2 Cols) */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label
                      htmlFor="first-name"
                      className="block text-[10px] uppercase tracking-wider text-gray-400 mb-1.5 font-['Kdam_Thmor_Pro']"
                    >
                      First Name
                    </label>
                    <div
                      style={{ clipPath: CHAMFER_INPUT_CLIP }}
                      className="p-[1px] bg-[#30333d] focus-within:bg-[#D1453E] transition-colors"
                    >
                      <input
                        type="text"
                        id="first-name"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="First name"
                        required
                        style={{ clipPath: CHAMFER_INPUT_CLIP }}
                        className="w-full bg-[#14161a] px-3 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="last-name"
                      className="block text-[10px] uppercase tracking-wider text-gray-400 mb-1.5 font-['Kdam_Thmor_Pro']"
                    >
                      Last Name
                    </label>
                    <div
                      style={{ clipPath: CHAMFER_INPUT_CLIP }}
                      className="p-[1px] bg-[#30333d] focus-within:bg-[#D1453E] transition-colors"
                    >
                      <input
                        type="text"
                        id="last-name"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Last name"
                        required
                        style={{ clipPath: CHAMFER_INPUT_CLIP }}
                        className="w-full bg-[#14161a] px-3 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Address */}
                <div>
                  <label
                    htmlFor="contact-address"
                    className="block text-[10px] uppercase tracking-wider text-gray-400 mb-1.5 font-['Kdam_Thmor_Pro']"
                  >
                    Address
                  </label>
                  <div
                    style={{ clipPath: CHAMFER_INPUT_CLIP }}
                    className="p-[1px] bg-[#30333d] focus-within:bg-[#D1453E] transition-colors"
                  >
                    <input
                      type="text"
                      id="contact-address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Address"
                      style={{ clipPath: CHAMFER_INPUT_CLIP }}
                      className="w-full bg-[#14161a] px-3 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Email Address */}
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-[10px] uppercase tracking-wider text-gray-400 mb-1.5 font-['Kdam_Thmor_Pro']"
                  >
                    Email Address
                  </label>
                  <div
                    style={{ clipPath: CHAMFER_INPUT_CLIP }}
                    className="p-[1px] bg-[#30333d] focus-within:bg-[#D1453E] transition-colors"
                  >
                    <input
                      type="email"
                      id="contact-email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                      style={{ clipPath: CHAMFER_INPUT_CLIP }}
                      className="w-full bg-[#14161a] px-3 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Phone Number */}
                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block text-[10px] uppercase tracking-wider text-gray-400 mb-1.5 font-['Kdam_Thmor_Pro']"
                  >
                    Phone Number
                  </label>
                  <div
                    style={{ clipPath: CHAMFER_INPUT_CLIP }}
                    className="p-[1px] bg-[#30333d] focus-within:bg-[#D1453E] transition-colors"
                  >
                    <input
                      type="tel"
                      id="contact-phone"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Phone number"
                      style={{ clipPath: CHAMFER_INPUT_CLIP }}
                      className="w-full bg-[#14161a] px-3 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Golf Cart Year and Model */}
                <div>
                  <label
                    htmlFor="cart-year-model"
                    className="block text-[10px] uppercase tracking-wider text-gray-400 mb-1.5 font-['Kdam_Thmor_Pro']"
                  >
                    Golf Cart Year and Model
                  </label>
                  <div
                    style={{ clipPath: CHAMFER_INPUT_CLIP }}
                    className="p-[1px] bg-[#30333d] focus-within:bg-[#D1453E] transition-colors"
                  >
                    <input
                      type="text"
                      id="cart-year-model"
                      value={yearModel}
                      onChange={(e) => setYearModel(e.target.value)}
                      placeholder="Year, model and brand"
                      style={{ clipPath: CHAMFER_INPUT_CLIP }}
                      className="w-full bg-[#14161a] px-3 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Golf Cart Brand */}
                <div>
                  <label
                    htmlFor="cart-brand-select"
                    className="block text-[10px] uppercase tracking-wider text-gray-400 mb-1.5 font-['Kdam_Thmor_Pro']"
                  >
                    Golf Cart Brand
                  </label>
                  <div
                    style={{ clipPath: CHAMFER_INPUT_CLIP }}
                    className="p-[1px] bg-[#30333d] focus-within:bg-[#D1453E] transition-colors"
                  >
                    <div className="relative bg-[#14161a] flex items-center" style={{ clipPath: CHAMFER_INPUT_CLIP }}>
                      <select
                        id="cart-brand-select"
                        value={golfCartBrand}
                        onChange={(e) => setGolfCartBrand(e.target.value)}
                        className="w-full bg-transparent px-3 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none appearance-none cursor-pointer pr-8 font-['Kdam_Thmor_Pro']"
                      >
                        <option value="" disabled className="bg-[#1a1c20] text-gray-400">
                          Select brand
                        </option>
                        <option value="Club Car" className="bg-[#1a1c20] text-white">
                          Club Car
                        </option>
                        <option value="Yamaha" className="bg-[#1a1c20] text-white">
                          Yamaha
                        </option>
                        <option value="EZGO" className="bg-[#1a1c20] text-white">
                          EZGO
                        </option>
                        <option value="Evolution" className="bg-[#1a1c20] text-white">
                          Evolution
                        </option>
                        <option value="Icon" className="bg-[#1a1c20] text-white">
                          Icon
                        </option>
                        <option value="Other" className="bg-[#1a1c20] text-white">
                          Other
                        </option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-[#D1453E] absolute right-2.5 pointer-events-none" />
                    </div>
                  </div>
                </div>

                {/* Gas? Or 36V, 48V, 72V Electric? */}
                <div>
                  <label
                    htmlFor="cart-power-type"
                    className="block text-[10px] uppercase tracking-wider text-gray-400 mb-1.5 font-['Kdam_Thmor_Pro']"
                  >
                    Gas? Or 36V, 48V, 72V Electric?
                  </label>
                  <div
                    style={{ clipPath: CHAMFER_INPUT_CLIP }}
                    className="p-[1px] bg-[#30333d] focus-within:bg-[#D1453E] transition-colors"
                  >
                    <div className="relative bg-[#14161a] flex items-center" style={{ clipPath: CHAMFER_INPUT_CLIP }}>
                      <select
                        id="cart-power-type"
                        value={powerType}
                        onChange={(e) => setPowerType(e.target.value)}
                        className="w-full bg-transparent px-3 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none appearance-none cursor-pointer pr-8 font-['Kdam_Thmor_Pro']"
                      >
                        <option value="" disabled className="bg-[#1a1c20] text-gray-400">
                          Select power type
                        </option>
                        <option value="Gas" className="bg-[#1a1c20] text-white">
                          Gas
                        </option>
                        <option value="36V Electric" className="bg-[#1a1c20] text-white">
                          36V Electric
                        </option>
                        <option value="48V Electric" className="bg-[#1a1c20] text-white">
                          48V Electric
                        </option>
                        <option value="72V Electric" className="bg-[#1a1c20] text-white">
                          72V Electric
                        </option>
                        <option value="Lithium" className="bg-[#1a1c20] text-white">
                          Lithium Electric
                        </option>
                        <option value="Not Sure" className="bg-[#1a1c20] text-white">
                          Not Sure / Need Advice
                        </option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-[#D1453E] absolute right-2.5 pointer-events-none" />
                    </div>
                  </div>
                </div>

                {/* Tell Us More? */}
                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-[10px] uppercase tracking-wider text-gray-400 mb-1.5 font-['Kdam_Thmor_Pro']"
                  >
                    Tell Us More?
                  </label>
                  <div
                    style={{ clipPath: CHAMFER_INPUT_CLIP }}
                    className="p-[1px] bg-[#30333d] focus-within:bg-[#D1453E] transition-colors"
                  >
                    <textarea
                      id="contact-message"
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Message"
                      style={{ clipPath: CHAMFER_INPUT_CLIP }}
                      className="w-full bg-[#14161a] px-3 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none resize-none leading-relaxed"
                    />
                  </div>
                </div>

                {/* Send Inquiry Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  style={{ clipPath: CHAMFER_BTN_CLIP }}
                  className="w-full bg-[#D1453E] hover:bg-[#b8312a] disabled:opacity-60 text-white py-3 sm:py-3.5 px-4 font-medium text-sm tracking-wide flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.99] cursor-pointer shadow-lg font-['Kdam_Thmor_Pro'] mt-5"
                >
                  <span>{isSubmitting ? 'Sending...' : 'Send Inquiry'}</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                </button>

                {/* Working Hours Footer */}
                <div className="flex items-center justify-center gap-2 text-[11px] text-gray-400 font-normal pt-2 select-none">
                  <Clock className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                  <span className="truncate">
                    Mon – Fri 9 AM – 5 PM EST • Sat 9 AM – 1 PM EST
                  </span>
                </div>
              </form>
            </>
          )}
        </div>
      </aside>
    </>
  );
};

export default ContactDrawer;
