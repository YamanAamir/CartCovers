import { useState, useMemo, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import Header from './components/Header';
import LandingPage from './components/LandingPage';
import BrandSelector, { type BrandOption } from './components/BrandSelector';
import CustomizerPage from './components/CustomizerPage';
import LoadingPage from './components/LoadingPage';
import ContactDrawer from './components/ContactDrawer';
import { preloadAllImages } from './utils/preloadImages';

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
  const isCustomizerRoute =
    location.pathname.startsWith('/product') || location.pathname.startsWith('/customizer');

  // Extract active brand name if currently on a product customizer route
  const activeBrandName = useMemo(() => {
    const parts = location.pathname.toLowerCase().split('/');
    const modelParam = parts[2] || '';
    if (modelParam.includes('yamaha')) return 'Yamaha';
    if (modelParam.includes('ezgo') || modelParam.includes('e-z-go')) return 'EZGO';
    if (modelParam.includes('club')) return 'Club Car';
    if (modelParam.includes('carryall')) return 'Carryall';
    if (modelParam.includes('umax')) return 'Umax';
    return '';
  }, [location.pathname]);

  return (
    <div className="flex flex-col h-full min-h-0 w-full overflow-hidden bg-[#f6f5f3]">
      {!isLoadingRoute && !isCustomizerRoute && (
        <Header
          variant={isLandingRoute ? 'landing' : 'default'}
          onSaveBuild={handleSaveBuild}
          onContactUs={handleContactUs}
        />
      )}

      <Routes>
        {/* GSAP SVG Animated Loading Page */}
        <Route path="/loading" element={<LoadingPage />} />

        {/* Very First Page: 3D Configurator Landing Page */}
        <Route
          path="/"
          element={
            <LandingPage
              onStartBuild={handleStartBuild}
            />
          }
        />

        {/* Brand Selection Page */}
        <Route
          path="/brands"
          element={
            <BrandSelector
              onSelectBrand={handleSelectBrand}
            />
          }
        />

        {/* Separate Customizer Page using :model or query params */}
        <Route
          path="/product"
          element={
            <CustomizerPage
              onSaveBuild={handleSaveBuild}
              onContactUs={handleContactUs}
            />
          }
        />
        <Route
          path="/product/:model"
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
          element={<Navigate to="/product/club-car" replace />}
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
