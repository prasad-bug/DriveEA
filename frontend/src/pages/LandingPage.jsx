import { Link } from 'react-router-dom';
import { Cloud, Shield, FolderKanban, Search, ArrowRight, Zap } from 'lucide-react';
import Logo from '../components/Logo';

const LandingPage = () => {
  const features = [
    {
      icon: Cloud,
      title: 'Instant Cloud Upload',
      desc: 'Upload documents, images, and project files securely with real-time progress tracking.',
    },
    {
      icon: FolderKanban,
      title: 'Smart Organization',
      desc: 'Create folders, switch between grid and list views, and keep your workspace structured.',
    },
    {
      icon: Search,
      title: 'Fast File Search',
      desc: 'Find any document in milliseconds with instant filename search across your drive.',
    },
    {
      icon: Shield,
      title: 'Private & Secure',
      desc: 'JWT authentication, bcrypt password hashing, and strict user ownership checks.',
    },
  ];

  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col">
      <header className="border-b border-gray-100 sticky top-0 bg-white/90 backdrop-blur-md z-20">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Logo />
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              data-testid="landing-login-btn"
              className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-orange-600 transition"
            >
              Login
            </Link>
            <Link
              to="/register"
              data-testid="landing-signup-btn"
              className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 rounded-xl shadow-sm transition"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="max-w-6xl mx-auto px-6 py-20 lg:py-28 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-50 text-orange-700 text-xs font-semibold mb-6 border border-orange-100">
            <Zap className="w-3.5 h-3.5" />
            Fast, Secure & Modern Cloud Storage
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-gray-900 max-w-3xl mx-auto leading-tight mb-6">
            Your files, organized and accessible{' '}
            <span className="bg-gradient-to-r from-red-600 to-orange-500 bg-clip-text text-transparent">
              anywhere.
            </span>
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-10">
            DriveEA is a full-stack cloud storage platform built for speed, simplicity, and security.
            Upload, organize, search, and manage your documents from one clean dashboard.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-white font-semibold bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 shadow-lg shadow-orange-500/25 transition"
            >
              Get Started Free
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-gray-700 font-semibold bg-gray-100 hover:bg-gray-200 transition"
            >
              Sign In to DriveEA
            </Link>
          </div>
        </section>

        <section className="bg-gray-50 py-20 border-t border-gray-100">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-3">Everything you need in a cloud drive</h2>
              <p className="text-gray-600">Designed for students, teams, and everyday productivity.</p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((f) => {
                const Icon = f.icon;
                return (
                  <div
                    key={f.title}
                    className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs hover:shadow-md transition"
                  >
                    <div className="w-11 h-11 rounded-xl bg-orange-50 flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5 text-orange-600" />
                    </div>
                    <h3 className="text-base font-semibold text-gray-900 mb-2">{f.title}</h3>
                    <p className="text-sm text-gray-600 leading-relaxed">{f.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-gray-100 py-8 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} DriveEA Cloud Storage Platform. Built for Software Testing Practical.
      </footer>
    </div>
  );
};

export default LandingPage;
