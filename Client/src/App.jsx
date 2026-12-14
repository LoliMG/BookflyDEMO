import { BrowserRouter } from 'react-router';
import { AuthProvider } from './contexts/AuthContext';
import { LibraryProvider } from './contexts/LibraryContext';
import { AppRoutes } from './routes/AppRoutes';
import { Tooltip } from './components/Tooltip/Tooltip';
import { DemoBanner } from './components/DemoBanner/DemoBanner';
import { DEMO } from './helpers/api';

export default function App() {
  return (
    <BrowserRouter>
      {DEMO && <DemoBanner />}
      <AuthProvider>
        <LibraryProvider>
          <AppRoutes />
          <Tooltip />
        </LibraryProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
