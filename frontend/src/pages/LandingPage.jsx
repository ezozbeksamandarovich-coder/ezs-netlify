import { Link } from 'react-router-dom';

export default function LandingPage() {
  const features = [
    {
      icon: '🌐',
      title: 'Instant Subdomains',
      description: 'Get your own domain at username.ezs.app instantly'
    },
    {
      icon: '✏️',
      title: 'Easy Site Builder',
      description: 'Visual editor or write HTML/CSS directly'
    },
    {
      icon: '📁',
      title: 'File Management',
      description: 'Upload images and assets to your site'
    },
    {
      icon: '🔒',
      title: 'Secure',
      description: 'JWT authentication and encrypted passwords'
    },
    {
      icon: '⚡',
      title: 'Lightning Fast',
      description: 'Optimized serving and smart caching'
    },
    {
      icon: '🆓',
      title: 'Completely Free',
      description: 'No limits, no hidden fees, open source'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-600 to-primary-900">
      {/* Navigation */}
      <nav className="flex justify-between items-center h-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <span className="text-3xl">🚀</span>
          <span className="text-2xl font-bold text-white">EZS</span>
        </div>
        
        <div className="flex gap-4">
          <Link to="/login" className="btn btn-secondary">
            Login
          </Link>
          <Link to="/signup" className="btn btn-primary">
            Sign Up
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight">
          Deploy Your Site in Seconds
        </h1>
        <p className="text-xl text-primary-100 mb-12 max-w-2xl mx-auto">
          Get an instant subdomain, build your site with our editor, and share it with the world. No setup, no fees, just deploy.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/signup" className="btn btn-primary px-8 py-3 text-lg">
            Get Started Free
          </Link>
          <a href="#features" className="btn btn-secondary px-8 py-3 text-lg">
            Learn More
          </a>
        </div>

        {/* Hero Image */}
        <div className="mt-16 bg-white rounded-xl shadow-2xl overflow-hidden">
          <div className="aspect-video bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
            <span className="text-6xl">📊</span>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div id="features" className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-center mb-16 text-gray-900">
            Everything You Need
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="card p-6 hover:shadow-lg transition-shadow">
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-primary-600 py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            Ready to get started?
          </h2>
          <p className="text-primary-100 text-lg mb-8">
            Create your account now and deploy your first site in minutes
          </p>
          <Link to="/signup" className="btn btn-primary px-8 py-3 text-lg">
            Sign Up Now
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8 text-center">
        <p>&copy; 2024 EZS Platform. Open source and free forever.</p>
      </footer>
    </div>
  );
}
