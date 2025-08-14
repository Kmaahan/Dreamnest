import React from 'react';
import { Link } from 'react-router-dom';
import { FiMail, FiPhone, FiMapPin, FiFacebook, FiTwitter, FiInstagram, FiLinkedin } from 'react-icons/fi';

const Footer: React.FC = () => {
  return (
    <footer className="bg-secondary-900 text-white">
      <div className="container-max section-padding">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">D</span>
              </div>
              <span className="text-xl font-bold">DreamNest</span>
            </div>
            <p className="text-secondary-300 text-sm leading-relaxed">
              Find your perfect home with DreamNest. We connect you with the best properties 
              in your desired location with advanced search and filtering options.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-secondary-400 hover:text-white transition-colors duration-200">
                <FiFacebook className="w-5 h-5" />
              </a>
              <a href="#" className="text-secondary-400 hover:text-white transition-colors duration-200">
                <FiTwitter className="w-5 h-5" />
              </a>
              <a href="#" className="text-secondary-400 hover:text-white transition-colors duration-200">
                <FiInstagram className="w-5 h-5" />
              </a>
              <a href="#" className="text-secondary-400 hover:text-white transition-colors duration-200">
                <FiLinkedin className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="text-secondary-300 hover:text-white transition-colors duration-200 text-sm">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/properties" className="text-secondary-300 hover:text-white transition-colors duration-200 text-sm">
                  Properties
                </Link>
              </li>
              <li>
                <Link to="/login" className="text-secondary-300 hover:text-white transition-colors duration-200 text-sm">
                  Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="text-secondary-300 hover:text-white transition-colors duration-200 text-sm">
                  Register
                </Link>
              </li>
            </ul>
          </div>

          {/* Property Types */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Property Types</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/properties?propertyType=house" className="text-secondary-300 hover:text-white transition-colors duration-200 text-sm">
                  Houses
                </Link>
              </li>
              <li>
                <Link to="/properties?propertyType=apartment" className="text-secondary-300 hover:text-white transition-colors duration-200 text-sm">
                  Apartments
                </Link>
              </li>
              <li>
                <Link to="/properties?propertyType=condo" className="text-secondary-300 hover:text-white transition-colors duration-200 text-sm">
                  Condos
                </Link>
              </li>
              <li>
                <Link to="/properties?propertyType=commercial" className="text-secondary-300 hover:text-white transition-colors duration-200 text-sm">
                  Commercial
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Contact Us</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <FiMapPin className="w-4 h-4 text-primary-400 flex-shrink-0" />
                <span className="text-secondary-300 text-sm">
                  123 Dream Street, City, State 12345
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <FiPhone className="w-4 h-4 text-primary-400 flex-shrink-0" />
                <span className="text-secondary-300 text-sm">
                  +1 (555) 123-4567
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <FiMail className="w-4 h-4 text-primary-400 flex-shrink-0" />
                <span className="text-secondary-300 text-sm">
                  info@dreamnest.com
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-secondary-800 mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-secondary-400 text-sm">
              © 2024 DreamNest. All rights reserved.
            </p>
            <div className="flex space-x-6">
              <a href="#" className="text-secondary-400 hover:text-white transition-colors duration-200 text-sm">
                Privacy Policy
              </a>
              <a href="#" className="text-secondary-400 hover:text-white transition-colors duration-200 text-sm">
                Terms of Service
              </a>
              <a href="#" className="text-secondary-400 hover:text-white transition-colors duration-200 text-sm">
                Cookie Policy
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
