import { useState } from 'react';
import Header from './components/Header';
import BrandSelector from './components/BrandSelector';
import type { BrandOption } from './components/BrandSelector';
import CustomizerPage from './components/CustomizerPage';
import { Check } from 'lucide-react';

function App() {
  const [selectedBrand, setSelectedBrand] = useState<BrandOption | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 3200);
  };

  const handleSelectBrand = (brand: BrandOption) => {
    setSelectedBrand(brand);
    showToast(`Loaded customizer for ${brand.name}!`);
  };

  const handleBackToBrands = () => {
    setSelectedBrand(null);
  };

  const handleSaveBuild = () => {
    if (selectedBrand) {
      showToast(`Build configuration saved for ${selectedBrand.name}!`);
    } else {
      showToast('Please select a cart brand first to save your build.');
    }
  };

  const handleContactUs = () => {
    showToast('Support: contact@golfcartsmodified.com | (800) 555-CART');
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#f6f5f3]">
      <Header
        onSaveBuild={handleSaveBuild}
        onContactUs={handleContactUs}
      />

      {selectedBrand ? (
        <CustomizerPage
          brand={selectedBrand}
          onBack={handleBackToBrands}
          onSaveBuild={handleSaveBuild}
          onContactUs={handleContactUs}
        />
      ) : (
        <BrandSelector
          onSelectBrand={handleSelectBrand}
        />
      )}

      {toastMessage && (
        <div
          className="fixed bottom-6 right-6 bg-[#111418] text-white py-3 px-5 rounded-md text-sm font-medium flex items-center gap-2.5 shadow-2xl z-50 border-l-4 border-[#DC4B40] transition-all transform duration-300"
          role="status"
          aria-live="polite"
        >
          <Check className="text-[#DC4B40] shrink-0" size={18} strokeWidth={2.5} />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

export default App;

