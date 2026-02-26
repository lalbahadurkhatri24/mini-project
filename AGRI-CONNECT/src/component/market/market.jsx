import React, { useState } from 'react';
import { Search, Filter, ArrowUpDown } from 'lucide-react';
import { motion } from 'framer-motion';
import './market.css';

const Market = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [activeCategory, setActiveCategory] = useState('all');
    const [sortBy, setSortBy] = useState('popular');

    const categories = [
        { id: 'all', name: 'All Products' },
        { id: 'seeds', name: 'Seeds' },
        { id: 'fertilizers', name: 'Fertilizers' },
        { id: 'tools', name: 'Tools & Machinery' },
        { id: 'pesticides', name: 'Pesticides' }
    ];

    const products = [
        {
            id: 1,
            name: 'Premium Wheat Seeds (5kg)',
            category: 'seeds',
            price: 450,
            seller: 'Kisan Agro Traders',
            image: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&q=80&w=400',
            rating: 4.8
        },
        {
            id: 2,
            name: 'Organic NPK Fertilizer (50kg)',
            category: 'fertilizers',
            price: 1200,
            seller: 'Green Earth Solutions',
            image: 'https://images.unsplash.com/photo-1628522303572-88d407840ec2?auto=format&fit=crop&q=80&w=400',
            rating: 4.5
        },
        {
            id: 3,
            name: 'Heavy Duty Hand Trowel',
            category: 'tools',
            price: 250,
            seller: 'AgriTools India',
            image: 'https://images.unsplash.com/photo-1416879598555-46fd68b12204?auto=format&fit=crop&q=80&w=400',
            rating: 4.9
        },
        {
            id: 4,
            name: 'Tomato Hybrid Seeds, SW-81 (10g)',
            category: 'seeds',
            price: 320,
            seller: 'SeedWorks',
            image: 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&q=80&w=400',
            rating: 4.7
        },
        {
            id: 5,
            name: 'Neem Oil Bio-Pesticide (1L)',
            category: 'pesticides',
            price: 550,
            seller: 'EcoSafe Products',
            image: 'https://images.unsplash.com/photo-1615484478170-00109b828db9?auto=format&fit=crop&q=80&w=400',
            rating: 4.6
        },
        {
            id: 6,
            name: 'Automatic Drip Irrigation Kit',
            category: 'tools',
            price: 3500,
            seller: 'WaterSmart Tech',
            image: 'https://images.unsplash.com/photo-1563514222080-d63fa24483a9?auto=format&fit=crop&q=80&w=400',
            rating: 4.8
        }
    ];

    const filteredProducts = products.filter(product => {
        const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            product.seller.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = activeCategory === 'all' || product.category === activeCategory;
        return matchesSearch && matchesCategory;
    });

    // Sort logic could map to sorting filteredProducts, standard mock is shown

    return (
        <div className="market-container">
            <div className="market-header">
                <h1 className="market-title">Agriculture Marketplace</h1>
                <p className="market-subtitle">Find the best quality seeds, fertilizers, and equipment directly from trusted sellers.</p>
            </div>

            <div className="filter-bar">
                <div className="search-box">
                    <Search size={20} className="search-icon" />
                    <input
                        type="text"
                        placeholder="Search products, brands, or sellers..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="search-input"
                    />
                </div>

                <div className="filter-actions">
                    <div className="dropdown-container">
                        <Filter size={18} className="dropdown-icon" />
                        <select
                            className="action-select"
                            value={activeCategory}
                            onChange={(e) => setActiveCategory(e.target.value)}
                        >
                            <option value="all">All Categories</option>
                            <option value="seeds">Seeds</option>
                            <option value="fertilizers">Fertilizers</option>
                            <option value="tools">Tools & Machinery</option>
                            <option value="pesticides">Pesticides</option>
                        </select>
                    </div>

                    <div className="dropdown-container hidden-mobile">
                        <ArrowUpDown size={18} className="dropdown-icon" />
                        <select
                            className="action-select"
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                        >
                            <option value="popular">Most Popular</option>
                            <option value="price-low">Price: Low to High</option>
                            <option value="price-high">Price: High to Low</option>
                            <option value="newest">Newest Arrivals</option>
                        </select>
                    </div>
                </div>
            </div>

            <div className="category-pills hidden-desktop">
                {categories.map(cat => (
                    <button
                        key={cat.id}
                        className={`category-pill ${activeCategory === cat.id ? 'active' : ''}`}
                        onClick={() => setActiveCategory(cat.id)}
                    >
                        {cat.name}
                    </button>
                ))}
            </div>

            <div className="product-grid">
                {filteredProducts.length > 0 ? (
                    filteredProducts.map((product, index) => (
                        <motion.div
                            key={product.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, delay: index * 0.1 }}
                            className="product-card"
                        >
                            <div className="product-image-container">
                                <img src={product.image} alt={product.name} className="product-image" />
                                <div className="product-badge">{categories.find(c => c.id === product.category)?.name}</div>
                            </div>
                            <div className="product-details">
                                <h3 className="product-name">{product.name}</h3>
                                <p className="product-seller">By {product.seller}</p>
                                <div className="product-bottom-row">
                                    <span className="product-price">₹{product.price}</span>
                                    <button className="buy-btn">Buy Now</button>
                                </div>
                            </div>
                        </motion.div>
                    ))
                ) : (
                    <div className="no-results">
                        <h3>No products found</h3>
                        <p>Try adjusting your search or filters to find what you're looking for.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Market;
