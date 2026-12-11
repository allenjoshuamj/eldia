import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AppShell } from '@/components/layout/AppShell';
import { AuthProvider } from '@/features/auth/AuthContext';
import { ProtectedRoute } from '@/features/auth/ProtectedRoute';
import { ProfileSetupPage } from '@/features/auth/ProfileSetupPage';
import { SignInPage } from '@/features/auth/SignInPage';
import { SignUpPage } from '@/features/auth/SignUpPage';
import { LandingPage } from '@/features/library/LandingPage';
import { LibraryPage } from '@/features/library/LibraryPage';
import { ArchivePage } from '@/features/notes/ArchivePage';
import { ScriptoriumPage } from '@/features/notes/ScriptoriumPage';
import { ObservatoryPage } from '@/features/observatory/ObservatoryPage';

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <AuthProvider>
          <AppShell>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/library" element={<LibraryPage />} />
              <Route path="/sign-in" element={<SignInPage />} />
              <Route path="/sign-up" element={<SignUpPage />} />

              <Route
                path="/profile/setup"
                element={
                  <ProtectedRoute>
                    <ProfileSetupPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/archive"
                element={
                  <ProtectedRoute requireProfile>
                    <ArchivePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/archive/new"
                element={
                  <ProtectedRoute requireProfile>
                    <ScriptoriumPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/archive/:noteId"
                element={
                  <ProtectedRoute requireProfile>
                    <ScriptoriumPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/observatory"
                element={
                  <ProtectedRoute requireProfile>
                    <ObservatoryPage />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AppShell>
        </AuthProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;

