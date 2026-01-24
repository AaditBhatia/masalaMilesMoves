// src/components/Layout/Layout.tsx
import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';

const Layout: React.FC = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default Layout;

// src/components/Layout/Header.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import logo from '../../assets/logo.svg';

const Header: React.FC = () => {
  return (
    <header className="bg-primary text-white py-4">
      <div className="container mx-auto flex justify-between items-center">
        <Link to="/" className="flex items-center">
          <img src={logo} alt="Logo" className="h-8 mr-2" />
          <span className="font-bold text-lg">My App</span>
        </Link>
        <nav>
          <ul className="flex space-x-4">
            <li>
              <Link to="/about" className="hover:text-gray-300">
                About
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-gray-300">
                Contact
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Header;

// src/components/Layout/Footer.tsx
import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-800 text-white py-6">
      <div className="container mx-auto text-center">
        <p>&copy; 2023 My App. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;

// src/pages/Home/Home.tsx
import React from 'react';
import HeroSection from './HeroSection';
import FeaturesSection from './FeaturesSection';
import TestimonialsSection from './TestimonialsSection';

const Home: React.FC = () => {
  return (
    <div>
      <HeroSection />
      <FeaturesSection />
      <TestimonialsSection />
    </div>
  );
};

export default Home;

// src/pages/Home/HeroSection.tsx
import React from 'react';
import { Link } from 'react-router-dom';

const HeroSection: React.FC = () => {
  return (
    <section className="bg-primary text-white py-20">
      <div className="container mx-auto text-center">
        <h1 className="text-4xl font-bold mb-4">Welcome to My App</h1>
        <p className="text-lg mb-8">Discover the power of our innovative solution.</p>
        <Link to="/signup" className="bg-secondary text-primary font-bold py-3 px-6 rounded-lg hover:bg-opacity-80">
          Get Started
        </Link>
      </div>
    </section>
  );
};

export default HeroSection;

// src/pages/Home/FeaturesSection.tsx
import React from 'react';

const FeaturesSection: React.FC = () => {
  return (
    <section className="bg-gray-100 py-16">
      <div className="container mx-auto">
        <h2 className="text-3xl font-bold mb-8 text-center">Key Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white shadow-md rounded-lg p-6">
            <h3 className="text-xl font-bold mb-4">Feature 1</h3>
            <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
          </div>
          <div className="bg-white shadow-md rounded-lg p-6">
            <h3 className="text-xl font-bold mb-4">Feature 2</h3>
            <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
          </div>
          <div className="bg-white shadow-md rounded-lg p-6">
            <h3 className="text-xl font-bold mb-4">Feature 3</h3>
            <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;

// src/pages/Home/TestimonialsSection.tsx
import React from 'react';

const TestimonialsSection: React.FC = () => {
  return (
    <section className="bg-gray-100 py-16">
      <div className="container mx-auto">
        <h2 className="text-3xl font-bold mb-8 text-center">What Our Customers Say</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="bg-white shadow-md rounded-lg p-6">
            <p className="mb-4">"This app has been a game-changer for my business. Highly recommended!"</p>
            <div className="flex items-center">
              <img src="https://via.placeholder.com/50" alt="Customer 1" className="rounded-full mr-4" />
              <div>
                <h4 className="font-bold">John Doe</h4>
                <p className="text-gray-500">CEO, Acme Corp</p>
              </div>
            </div>
          </div>
          <div className="bg-white shadow-md rounded-lg p-6">
            <p className="mb-4">"I couldn't be happier with the results I've seen since using this app. Fantastic!"</p>
            <div className="flex items-center">
              <img src="https://via.placeholder.com/50" alt="Customer 2" className="rounded-full mr-4" />
              <div>
                <h4 className="font-bold">Jane Smith</h4>
                <p className="text-gray-500">Marketing Manager, XYZ Inc</p>
              </div>
            </div>
          </div>
          <div className="bg-white shadow-md rounded-lg p-6">
            <p className="mb-4">"This app has streamlined my workflow and saved me so much time. Highly recommended!"</p>
            <div className="flex items-center">
              <img src="https://via.placeholder.com/50" alt="Customer 3" className="rounded-full mr-4" />
              <div>
                <h4 className="font-bold">Michael Johnson</h4>
                <p className="text-gray-500">Freelance Designer</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;