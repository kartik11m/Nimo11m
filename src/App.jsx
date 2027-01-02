import { useEffect, lazy, Suspense } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'

// Owner Auth
import { OwnerAuthProvider } from './context/OwnerAuthContext'

const Home = lazy(() => import('./pages/Home'))
const Robots = lazy(() => import('./pages/Robots'))
const Training = lazy(() => import('./pages/Training'))
const Events = lazy(() => import('./pages/Events'))
const Book = lazy(() => import('./pages/Book'))
const Explore = lazy(() => import('./pages/Explore'))
const HallOfMakers = lazy(() => import('./pages/Achievements'))
const AboutPage = lazy(() => import('./pages/AboutPage'))
const LabSetupEnquirePage = lazy(() => import('./components/LabSetupEnquirePage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))
const CompetitionsPage = lazy(() => import('./pages/CompetitionsPage'))
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'))
const TermsPage = lazy(() => import('./pages/TermsPage'))
const ContactPage = lazy(() => import('./pages/ContactPage'))
const OwnerLoginPage = lazy(() => import('./pages/OwnerLoginPage'))
const BlogPage = lazy(()=>import('./pages/BlogPage'))

export default function App() {
  const {pathname} = useLocation()
  useEffect(()=>{ window.scrollTo(0,0) },[pathname])

  return (
    <OwnerAuthProvider>
      <Suspense fallback={<div role="status" className="min-h-screen grid place-items-center bg-bg text-cyan">Loading Nimo Labs…</div>}>
      <Routes>
        <Route path="/owner-login" element={<OwnerLoginPage />} />
        <Route
          path="*"
          element={
            <>
              <Navbar />
              <main className="pt-16">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/robots" element={<Robots />} />
                  <Route path="/training" element={<Training />} />
                  <Route path="/events" element={<Events />} />
                  <Route path="/blog/:postId?" element={<BlogPage />} />
                  <Route path="/book" element={<Book />} />
                  <Route path="/lab-setup" element={<Explore />} />
                  <Route path="/lab-setup/enquire" element={<LabSetupEnquirePage />} />
                  <Route path="/achievement" element={<HallOfMakers />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/privacy" element={<PrivacyPage />} />
                  <Route path="/terms" element={<TermsPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/competitions" element={<CompetitionsPage />} />
                  <Route path="/*" element={<NotFoundPage />} />
                </Routes>
              </main>
              <Footer />
            </>
          }
        />
      </Routes>
      </Suspense>
    </OwnerAuthProvider>
  )
}
