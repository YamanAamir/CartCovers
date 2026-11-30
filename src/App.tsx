import { useState, useMemo, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import Header from './components/Header';
import LandingPage from './components/LandingPage';
import BrandSelector, { type BrandOption } from './components/BrandSelector';
import CustomizerPage from './components/CustomizerPage';
import CheckoutPage from './components/CheckoutPage';
import LoadingPage from './components/LoadingPage';
import ContactDrawer from './components/ContactDrawer';
import { preloadAllImages } from './utils/preloadImages';

function extractCustomizerModel(pathname: string): string | null {
  const match = pathname.match(/^\/(?:product|customizer)(?:\/([^/?#]+))?/i);
  if (!match) return null;
  return match[1] ? decodeURIComponent(match[1]) : 'club-car';
}

function App() {
  const [isContactDrawerOpen, setIsContactDrawerOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    preloadAllImages();
  }, []);

  const handleStartBuild = () => {
    navigate('/brands');
  };

  const handleSelectBrand = (brand: BrandOption) => {
    navigate(`/product/${brand.id}`, { state: { showExperienceLoading: true } });
  };

  const handleSaveBuild = () => {
    // Build configuration saved
  };

  const handleContactUs = () => {
    setIsContactDrawerOpen(true);
  };

  const isLoadingRoute = location.pathname === '/loading';
  const isLandingRoute = location.pathname === '/';
  const isCheckoutRoute = location.pathname === '/checkout';
  const isCustomizerRoute =
    location.pathname.startsWith('/product') || location.pathname.startsWith('/customizer');

  // Keep CustomizerPage mounted while on /checkout so navigating Back preserves
  // the live 3D stream and all user selections without reloading.
  const routeModel = extractCustomizerModel(location.pathname);
  const [persistedCustomizerModel, setPersistedCustomizerModel] = useState<string | null>(
    () => routeModel
  );
  const [customizerSessionKey, setCustomizerSessionKey] = useState(0);

  if (routeModel && routeModel !== persistedCustomizerModel) {
    setPersistedCustomizerModel(routeModel);
  } else if (!isCustomizerRoute && !isCheckoutRoute && persistedCustomizerModel !== null) {
    setPersistedCustomizerModel(null);
  }

  const activeCustomizerModel = routeModel || persistedCustomizerModel;
  const shouldKeepCustomizerMounted = Boolean(
    activeCustomizerModel && (isCustomizerRoute || isCheckoutRoute)
  );

  const handleCheckoutComplete = () => {
    setPersistedCustomizerModel(null);
    setCustomizerSessionKey((prev) => prev + 1);
  };

  // Extract active brand name if currently on a product customizer route
  const activeBrandName = useMemo(() => {
    const modelParam = (activeCustomizerModel || '').toLowerCase();
    if (modelParam.includes('liberty')) return 'EZGO Liberty';
    if (modelParam.includes('yamaha')) return 'Yamaha';
    if (modelParam.includes('ezgo') || modelParam.includes('e-z-go')) return 'EZGO';
    if (modelParam.includes('club')) return 'Club Car';
    if (modelParam.includes('carryall')) return 'Carryall';
    if (modelParam.includes('umax')) return 'Umax';
    return '';
  }, [activeCustomizerModel]);

  return (
    <div className="flex flex-col h-full min-h-0 w-full overflow-hidden bg-[#f6f5f3]">
      {!isLoadingRoute && !isCustomizerRoute && (
        <Header
          variant={isLandingRoute ? 'landing' : 'default'}
          onSaveBuild={handleSaveBuild}
          onContactUs={handleContactUs}
        />
      )}

      <div className="relative flex-1 min-h-0 w-full flex flex-col overflow-hidden">
        {shouldKeepCustomizerMounted && activeCustomizerModel && (
          <div
            className={
              isCustomizerRoute
                ? 'relative z-10 flex-1 min-h-0 h-full w-full flex flex-col'
                : 'absolute inset-0 z-0 opacity-0 invisible pointer-events-none flex flex-col'
            }
            aria-hidden={!isCustomizerRoute}
          >
            <CustomizerPage
              key={customizerSessionKey}
              modelParam={activeCustomizerModel}
              onSaveBuild={handleSaveBuild}
              onContactUs={handleContactUs}
            />
          </div>
        )}

        <Routes>
          {/* GSAP SVG Animated Loading Page */}
          <Route path="/loading" element={<LoadingPage />} />

          {/* Very First Page: 3D Configurator Landing Page */}
          <Route
            path="/"
            element={<LandingPage onStartBuild={handleStartBuild} />}
          />

          {/* Brand Selection Page */}
          <Route
            path="/brands"
            element={<BrandSelector onSelectBrand={handleSelectBrand} />}
          />

          {/* Customizer routes (rendered persistently above so /checkout Back never reloads 3D stream) */}
          <Route path="/product" element={null} />
          <Route path="/product/:model" element={null} />
          <Route path="/customizer" element={<Navigate to="/product/club-car" replace />} />
          <Route path="/customizer/:model" element={null} />

          {/* Checkout Page */}
          <Route
            path="/checkout"
            element={
              <div className="relative z-20 flex-1 min-h-0 h-full w-full flex flex-col">
                <CheckoutPage onCheckoutComplete={handleCheckoutComplete} />
              </div>
            }
          />

          {/* Fallback to home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>

      {/* Slide-In Contact Us Drawer */}
      <ContactDrawer
        isOpen={isContactDrawerOpen}
        onClose={() => setIsContactDrawerOpen(false)}
        initialBrand={activeBrandName}
      />
    </div>
  );
}

export default App;
