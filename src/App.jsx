import { BrowserRouter, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import ArticlePage from './pages/ArticlePage';
import StaticPage from './pages/StaticPage';
import AdminPage from './pages/AdminPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import BookmarkPage from './pages/BookmarkPage';
import WatchPage from './pages/WatchPage';
import VideoDetailPage from './pages/VideoDetailPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/kategori/:categorySlug" element={<HomePage />} />
        <Route path="/artikel/:slug" element={<ArticlePage />} />
        <Route path="/p/:slug" element={<StaticPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/admin/:tab" element={<AdminPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/bookmark" element={<BookmarkPage />} />
        <Route path="/video" element={<WatchPage />} />
        <Route path="/tonton/:id" element={<VideoDetailPage />} />
        <Route path="/:slug" element={<ArticlePage />} />
      </Routes>
    </BrowserRouter>
  );
}
