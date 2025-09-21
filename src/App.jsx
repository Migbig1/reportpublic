import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { AuthProvider } from '@/contexts/SupabaseAuthContext';
import { Toaster } from '@/components/ui/toaster';
import Header from '@/components/Header';
import HomePage from '@/pages/HomePage';
import ReportPage from '@/pages/ReportPage';
import PostDetailPage from '@/pages/PostDetailPage';
import AccountReportsPage from '@/pages/AccountReportsPage';
import NotificationsPage from '@/pages/NotificationsPage';
import AdminPage from '@/pages/AdminPage';
import PrivateRoute from '@/components/PrivateRoute';

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <Router>
            <div className="min-h-screen bg-background text-foreground smooth-transition">
              <Helmet>
                <title>Brawl Stars Reports</title>
                <meta name="description" content="Report cheaters, boosters and problematic clubs in Brawl Stars" />
              </Helmet>
              <Header />
              <main className="container mx-auto px-4 py-8">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/report" element={<ReportPage />} />
                  <Route path="/post/:id" element={<PostDetailPage />} />
                  <Route path="/account/reports" element={
                    <PrivateRoute>
                      <AccountReportsPage />
                    </PrivateRoute>
                  } />
                  <Route path="/notifications" element={
                    <PrivateRoute>
                      <NotificationsPage />
                    </PrivateRoute>
                  } />
                  <Route path="/admin" element={
                    <PrivateRoute adminOnly={true}>
                      <AdminPage />
                    </PrivateRoute>
                  } />
                </Routes>
              </main>
              <Toaster />
            </div>
          </Router>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;