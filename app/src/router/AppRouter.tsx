import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { MainLayout } from '../layout/MainLayout';
import Login from '../pages/Login';
import Closet from '../pages/Closet';
import Generator from '../pages/Generator';
import Outfits from '../pages/Outfits';
import MiEstilo from '../pages/MiEstilo';

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Navigate to="/closet" replace />} />
            <Route path="/closet" element={<Closet />} />
            <Route path="/generator" element={<Generator />} />
            <Route path="/outfits" element={<Outfits />} />
            <Route path="/mi-estilo" element={<MiEstilo />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
