import { Routes, Route } from 'react-router-dom';
import { Suspense, lazy } from 'react';

import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './routes/ProtectedRoute';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import DashboardLayout from './components/dashboard/DashboardLayout';
import LoadingSpinner from './components/common/LoadingSpinner';

// Lazy-loaded pages
const LandingPage     = lazy(() => import('./pages/LandingPage'));
const ExplorePage     = lazy(() => import('./pages/ExplorePage'));
const BlogDetailPage  = lazy(() => import('./pages/BlogDetailPage'));
const AuthorPage      = lazy(() => import('./pages/AuthorPage'));
const CategoriesPage  = lazy(() => import('./pages/CategoriesPage'));
const AboutPage       = lazy(() => import('./pages/AboutPage'));
const LoginPage       = lazy(() => import('./pages/LoginPage'));
const RegisterPage    = lazy(() => import('./pages/RegisterPage'));
const NotFoundPage    = lazy(() => import('./pages/NotFoundPage'));

// Dashboard sub-pages
const OverviewPage    = lazy(() => import('./pages/dashboard/OverviewPage'));
const CreateBlogPage  = lazy(() => import('./pages/dashboard/CreateBlogPage'));
const MyBlogsPage     = lazy(() => import('./pages/dashboard/MyBlogsPage'));
const ProfilePage     = lazy(() => import('./pages/dashboard/ProfilePage'));

// Edit page wraps CreateBlogPage with editMode=true
const EditBlogPage = () => {
  const C = lazy(() =>
    import('./pages/dashboard/CreateBlogPage').then((m) => ({
      default: (props) => <m.default {...props} editMode />,
    }))
  );
  return <C editMode />;
};

const PageLayout = ({ children, noFooter = false }) => (
  <>
    <Navbar />
    <main className="flex-1">{children}</main>
    {!noFooter && <Footer />}
  </>
);

const App = () => (
  <ThemeProvider>
    <AuthProvider>
      <div className="flex flex-col min-h-screen">
        <Suspense fallback={<LoadingSpinner fullScreen />}>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<PageLayout><LandingPage /></PageLayout>} />
            <Route path="/explore" element={<PageLayout><ExplorePage /></PageLayout>} />
            <Route path="/blog/:slug" element={<PageLayout><BlogDetailPage /></PageLayout>} />
            <Route path="/author/:id" element={<PageLayout><AuthorPage /></PageLayout>} />
            <Route path="/categories" element={<PageLayout><CategoriesPage /></PageLayout>} />
            <Route path="/about" element={<PageLayout><AboutPage /></PageLayout>} />

            {/* Auth routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Protected dashboard routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<OverviewPage />} />
              <Route path="blogs" element={<MyBlogsPage />} />
              <Route path="create" element={<CreateBlogPage />} />
              <Route path="edit/:id" element={<CreateBlogPage editMode />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>

            {/* 404 */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </div>
    </AuthProvider>
  </ThemeProvider>
);

export default App;
