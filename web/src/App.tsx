import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { PillarPage } from './pages/PillarPage';
import { AirlinesPage } from './pages/AirlinesPage';
import { AgenciesPage } from './pages/AgenciesPage';

export function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/como-reclamar" element={<PillarPage slugOverride="como-reclamar" />} />
          <Route path="/tu-compensacion" element={<PillarPage slugOverride="tu-compensacion" />} />
          <Route path="/vuelo-retrasado" element={<PillarPage slugOverride="vuelo-retrasado" />} />
          <Route path="/vuelo-cancelado" element={<PillarPage slugOverride="vuelo-cancelado" />} />
          <Route path="/embarque-denegado" element={<PillarPage slugOverride="embarque-denegado" />} />
          <Route path="/conexion-perdida" element={<PillarPage slugOverride="conexion-perdida" />} />
          <Route path="/maleta-perdida" element={<PillarPage slugOverride="maleta-perdida" />} />
          <Route path="/aerolineas" element={<AirlinesPage />} />
          <Route path="/agencias" element={<AgenciesPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
