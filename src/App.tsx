import { useState } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Header from './components/Header';
import BrandSelector, { type BrandOption } from './components/BrandSelector';
import CustomizerPage from './components/CustomizerPage';
import { Check } from 'lucide-react';

function App() {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const navigate = useNavigate();

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 3200);
  };

  const handleSelectBrand = (brand: BrandOption) => {
    showToast(`Loaded customizer for ${brand.name}!`);
    navigate(`/customize/${brand.id}`);
  };

  const handleSaveBuild = () => {
    showToast('Build configuration saved!');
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

      <Routes>
        {/* Brand Selection Landing Page */}
        <Route
          path="/"
          element={
            <BrandSelector
              onSelectBrand={handleSelectBrand}
            />
          }
        />

        {/* Separate Customizer Page using :model or query params */}
        <Route
          path="/customize"
          element={
            <CustomizerPage
              onSaveBuild={handleSaveBuild}
              onContactUs={handleContactUs}
            />
          }
        />
        <Route
          path="/customize/:model"
          element={
            <CustomizerPage
              onSaveBuild={handleSaveBuild}
              onContactUs={handleContactUs}
            />
          }
        />

        {/* Alias routes supporting /customizer and /customizer/:model */}
        <Route
          path="/customizer"
          element={<Navigate to="/customize/club-car" replace />}
        />
        <Route
          path="/customizer/:model"
          element={
            <CustomizerPage
              onSaveBuild={handleSaveBuild}
              onContactUs={handleContactUs}
            />
          }
        />

        {/* Fallback to home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {toastMessage && (
        <div
          className="fixed bottom-6 right-6 bg-[#111418] text-white py-3 px-5 rounded-md text-sm font-medium flex items-center gap-2.5 shadow-2xl z-50 border-l-4 border-[#D1453E] transition-all transform duration-300"
          role="status"
          aria-live="polite"
        >
          <Check className="text-[#D1453E] shrink-0" size={18} strokeWidth={2.5} />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

export default App;

