import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from 'react-query';
import { motion } from 'framer-motion';
import { FiSearch, FiMapPin, FiHome, FiDollarSign } from 'react-icons/fi';
import api from '../services/api';
import PropertyCard from '../components/PropertyCard';

interface Property {
  id: number;
  title: string;
  description: string;
  price: number;
  location: string;
  property_type: string;
  listing_type: string;
  bedrooms?: number;
  bathrooms?: number;
  square_feet?: number;
  images: string[];
  features: string[];
  amenities: string[];
  featured: boolean;
}

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('all');

  // Fetch featured properties
  const { data: featuredProperties, isLoading } = useQuery<Property[]>(
    'featuredProperties',
    async () => {
      const response = await api.get('/properties/featured');
      return response.data.data;
    }
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery) params.append('location', searchQuery);
    if (selectedType !== 'all') params.append('propertyType', selectedType);
    navigate(`/properties?${params.toString()}`);
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-primary text-white overflow-hidden">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="relative container-max section-padding">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="space-y-6"
            >
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
                Find Your
                <span className="block text-accent-300">Dream Home</span>
              </h1>
              <p className="text-xl text-primary-100 leading-relaxed">
                Discover the perfect property with our advanced search and filtering options. 
                From cozy apartments to luxury homes, we have everything you need.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={() => navigate('/properties')}
                  className="btn-primary bg-white text-primary-600 hover:bg-primary-50 text-lg px-8 py-3"
                >
                  Browse Properties
                </button>
                <button
                  onClick={() => navigate('/register')}
                  className="btn-outline border-white text-white hover:bg-white hover:text-primary-600 text-lg px-8 py-3"
                >
                  Get Started
                </button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative"
            >
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
                <h3 className="text-2xl font-semibold mb-6">Search Properties</h3>
                <form onSubmit={handleSearch} className="space-y-4">
                  <div className="relative">
                    <FiMapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400" />
                    <input
                      type="text"
                      placeholder="Enter location..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="input-field pl-10 bg-white/90 text-secondary-900 placeholder-secondary-500"
                    />
                  </div>
                  <div className="relative">
                    <FiHome className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400" />
                    <select
                      value={selectedType}
                      onChange={(e) => setSelectedType(e.target.value)}
                      className="input-field pl-10 bg-white/90 text-secondary-900"
                    >
                      <option value="all">All Property Types</option>
                      <option value="house">House</option>
                      <option value="apartment">Apartment</option>
                      <option value="condo">Condo</option>
                      <option value="townhouse">Townhouse</option>
                      <option value="commercial">Commercial</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="w-full btn-primary bg-accent-500 hover:bg-accent-600 text-lg py-3"
                  >
                    <FiSearch className="inline mr-2" />
                    Search Properties
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-secondary-50 py-16">
        <div className="container-max">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-2"
            >
              <div className="text-3xl font-bold text-primary-600">500+</div>
              <div className="text-secondary-600">Properties</div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="space-y-2"
            >
              <div className="text-3xl font-bold text-primary-600">1000+</div>
              <div className="text-secondary-600">Happy Clients</div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="space-y-2"
            >
              <div className="text-3xl font-bold text-primary-600">50+</div>
              <div className="text-secondary-600">Cities</div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="space-y-2"
            >
              <div className="text-3xl font-bold text-primary-600">24/7</div>
              <div className="text-secondary-600">Support</div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="section-padding">
        <div className="container-max">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-secondary-900 mb-4">
              Featured Properties
            </h2>
            <p className="text-lg text-secondary-600 max-w-2xl mx-auto">
              Discover our handpicked selection of premium properties that offer the perfect 
              blend of comfort, style, and value.
            </p>
          </motion.div>

          {isLoading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredProperties?.map((property, index) => (
                <motion.div
                  key={property.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <PropertyCard property={property} />
                </motion.div>
              ))}
            </div>
          )}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="text-center mt-12"
          >
            <button
              onClick={() => navigate('/properties')}
              className="btn-primary text-lg px-8 py-3"
            >
              View All Properties
            </button>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-primary text-white py-16">
        <div className="container-max text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            <h2 className="text-3xl md:text-4xl font-bold">
              Ready to Find Your Dream Home?
            </h2>
            <p className="text-xl text-primary-100 max-w-2xl mx-auto">
              Join thousands of satisfied customers who found their perfect home with DreamNest.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate('/register')}
                className="btn-primary bg-white text-primary-600 hover:bg-primary-50 text-lg px-8 py-3"
              >
                Get Started Today
              </button>
              <button
                onClick={() => navigate('/properties')}
                className="btn-outline border-white text-white hover:bg-white hover:text-primary-600 text-lg px-8 py-3"
              >
                Browse Properties
              </button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Home;
