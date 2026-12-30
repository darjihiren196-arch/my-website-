import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ShowroomProvider } from './context/ShowroomContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PublicLayout } from './components/PublicLayout';
import { HomePage } from './pages/HomePage';
import { MobilesPage } from './pages/MobilesPage';
import { BrandsPage } from './pages/BrandsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { AccessoriesPage } from './pages/AccessoriesPage';
import { ServicesPage } from './pages/ServicesPage';
import { EmiPage } from './pages/EmiPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/admin/AdminPage';

export default function App() {
  return (
    <ErrorBoundary>
      <ShowroomProvider>
        <HashRouter>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/mobiles" element={<MobilesPage />} />
              <Route path="/brands" element={<BrandsPage />} />
              <Route path="/brands/:brandSlug" element={<MobilesPage />} />
              <Route path="/product/:productId" element={<ProductDetailPage />} />
              <Route path="/accessories" element={<AccessoriesPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/emi" element={<EmiPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
            </Route>
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </HashRouter>
      </ShowroomProvider>
    </ErrorBoundary>
  );
}
