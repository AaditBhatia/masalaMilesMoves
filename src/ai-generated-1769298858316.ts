// components/Header.tsx
import React from 'react';

interface HeaderProps {
  title: string;
}

const Header: React.FC<HeaderProps> = ({ title }) => {
  return (
    <header className="bg-gray-800 text-white py-4">
      <div className="container mx-auto flex justify-between items-center">
        <h1 className="text-2xl font-bold">{title}</h1>
        <nav>
          <ul className="flex space-x-4">
            <li><a href="#" className="hover:text-gray-400">Home</a></li>
            <li><a href="#" className="hover:text-gray-400">About</a></li>
            <li><a href="#" className="hover:text-gray-400">Contact</a></li>
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Header;

// components/ProductList.tsx
import React from 'react';
import { Product } from '../types';

interface ProductListProps {
  products: Product[];
}

const ProductList: React.FC<ProductListProps> = ({ products }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {products.map((product) => (
        <div key={product.id} className="bg-white shadow-md rounded-lg overflow-hidden">
          <img src={product.imageUrl} alt={product.name} className="w-full h-48 object-cover" />
          <div className="p-4">
            <h3 className="text-lg font-bold mb-2">{product.name}</h3>
            <p className="text-gray-600 mb-4">{product.description}</p>
            <p className="text-2xl font-bold text-gray-800">${product.price.toFixed(2)}</p>
            <button className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded mt-4">
              Add to Cart
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ProductList;

// pages/index.tsx
import React from 'react';
import Header from '../components/Header';
import ProductList from '../components/ProductList';
import { Product } from '../types';

const products: Product[] = [
  {
    id: 1,
    name: 'Product 1',
    description: 'This is the description for Product 1.',
    price: 19.99,
    imageUrl: 'https://via.placeholder.com/300x200',
  },
  {
    id: 2,
    name: 'Product 2',
    description: 'This is the description for Product 2.',
    price: 24.99,
    imageUrl: 'https://via.placeholder.com/300x200',
  },
  {
    id: 3,
    name: 'Product 3',
    description: 'This is the description for Product 3.',
    price: 14.99,
    imageUrl: 'https://via.placeholder.com/300x200',
  },
  {
    id: 4,
    name: 'Product 4',
    description: 'This is the description for Product 4.',
    price: 29.99,
    imageUrl: 'https://via.placeholder.com/300x200',
  },
];

const Home: React.FC = () => {
  return (
    <div>
      <Header title="My E-commerce Site" />
      <div className="container mx-auto py-8">
        <ProductList products={products} />
      </div>
    </div>
  );
};

export default Home;