import React from 'react';
import { Link } from 'react-router-dom';
import { FiMapPin, FiHome, FiDollarSign, FiBed, FiBath, FiSquare } from 'react-icons/fi';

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

interface PropertyCardProps {
  property: Property;
}

const PropertyCard: React.FC<PropertyCardProps> = ({ property }) => {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const formatListingType = (type: string) => {
    return type.charAt(0).toUpperCase() + type.slice(1);
  };

  const formatPropertyType = (type: string) => {
    return type.charAt(0).toUpperCase() + type.slice(1);
  };

  return (
    <Link to={`/properties/${property.id}`} className="block">
      <div className="card-hover group">
        {/* Image */}
        <div className="relative h-48 overflow-hidden">
          <img
            src={property.images[0] || '/placeholder-property.jpg'}
            alt={property.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {property.featured && (
            <div className="absolute top-3 left-3 bg-accent-500 text-white px-2 py-1 rounded-full text-xs font-medium">
              Featured
            </div>
          )}
          <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm text-secondary-800 px-2 py-1 rounded-full text-xs font-medium">
            {formatListingType(property.listing_type)}
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Price */}
          <div className="flex items-center justify-between mb-3">
            <div className="text-2xl font-bold text-primary-600">
              {formatPrice(property.price)}
              {property.listing_type === 'rent' && <span className="text-sm text-secondary-500">/month</span>}
            </div>
            <div className="text-sm text-secondary-500 bg-secondary-100 px-2 py-1 rounded">
              {formatPropertyType(property.property_type)}
            </div>
          </div>

          {/* Title */}
          <h3 className="text-lg font-semibold text-secondary-900 mb-2 group-hover:text-primary-600 transition-colors duration-200">
            {property.title}
          </h3>

          {/* Location */}
          <div className="flex items-center text-secondary-600 mb-4">
            <FiMapPin className="w-4 h-4 mr-1 flex-shrink-0" />
            <span className="text-sm">{property.location}</span>
          </div>

          {/* Property Details */}
          <div className="flex items-center justify-between text-sm text-secondary-600 mb-4">
            {property.bedrooms && (
              <div className="flex items-center">
                <FiBed className="w-4 h-4 mr-1" />
                <span>{property.bedrooms} beds</span>
              </div>
            )}
            {property.bathrooms && (
              <div className="flex items-center">
                <FiBath className="w-4 h-4 mr-1" />
                <span>{property.bathrooms} baths</span>
              </div>
            )}
            {property.square_feet && (
              <div className="flex items-center">
                <FiSquare className="w-4 h-4 mr-1" />
                <span>{property.square_feet.toLocaleString()} sq ft</span>
              </div>
            )}
          </div>

          {/* Features */}
          {property.features && property.features.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-4">
              {property.features.slice(0, 3).map((feature, index) => (
                <span
                  key={index}
                  className="text-xs bg-primary-50 text-primary-700 px-2 py-1 rounded-full"
                >
                  {feature}
                </span>
              ))}
              {property.features.length > 3 && (
                <span className="text-xs text-secondary-500">
                  +{property.features.length - 3} more
                </span>
              )}
            </div>
          )}

          {/* Description */}
          <p className="text-sm text-secondary-600 line-clamp-2">
            {property.description}
          </p>
        </div>
      </div>
    </Link>
  );
};

export default PropertyCard;
