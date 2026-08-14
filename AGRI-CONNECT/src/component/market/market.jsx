import React, { useState, useEffect } from 'react';
import { Search, Filter, ArrowUpDown, Plus, ShoppingBag, Store, Camera, Tag, IndianRupee } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import './market.css';

const Market = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [activeCategory, setActiveCategory] = useState('all');
    const [sortBy, setSortBy] = useState('popular');
    const [viewMode, setViewMode] = useState('buy'); // 'buy' or 'sell'
    const [products, setProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    
    // Seller Form State
    const [newProduct, setNewProduct] = useState({
        name: '',
        category: 'crops',
        price: '',
        seller: '',
        description: '',
        quantity: 1
    });
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    
    // Checkout State
    const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [paymentSuccess, setPaymentSuccess] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('card'); // 'card' or 'upi'

    const categories = [
        { id: 'all', name: 'All Products' },
        { id: 'crops', name: 'Crops/Harvest' },
        { id: 'seeds', name: 'Seeds' },
        { id: 'fertilizers', name: 'Fertilizers' },
        { id: 'tools', name: 'Tools & Machinery' },
        { id: 'pesticides', name: 'Pesticides' }
    ];

    useEffect(() => {
        fetchProducts();
        
        // Parse URL search parameters to pre-fill search filter
        const params = new URLSearchParams(window.location.search);
        const searchParam = params.get('search');
        if (searchParam) {
            setSearchQuery(decodeURIComponent(searchParam));
        }
    }, []);

    const fetchProducts = async () => {
        setIsLoading(true);
        try {
            const response = await fetch('http://127.0.0.1:8000/api/products');
            const data = await response.json();
            // Data from Supabase might be an array or { data: [] } depending on postgrest version
            // But supabase-py returns data directly here if we return response.data in main.py
            setProducts(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Error fetching products:', error);
            setProducts([]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleAddProduct = async (e) => {
        e.preventDefault();
        
        if (!selectedFile) {
            alert("Please select an image for your product.");
            return;
        }

        try {
            const formData = new FormData();
            formData.append('name', newProduct.name);
            formData.append('category', newProduct.category);
            formData.append('price', newProduct.price);
            formData.append('seller', newProduct.seller);
            formData.append('description', newProduct.description || '');
            formData.append('quantity', newProduct.quantity || 1);
            formData.append('image', selectedFile);

            const response = await fetch('http://127.0.0.1:8000/api/products', {
                method: 'POST',
                body: formData
            });

            if (response.ok) {
                alert('Product listed successfully!');
                setViewMode('buy');
                fetchProducts();
                setNewProduct({ name: '', category: 'crops', price: '', seller: '', description: '' });
                setSelectedFile(null);
                setPreviewUrl(null);
            } else {
                const errorData = await response.json();
                alert(`Error: ${errorData.detail || 'Failed to list product'}`);
            }
        } catch (error) {
            console.error('Error adding product:', error);
            alert('An error occurred while connecting to the server.');
        }
    };

    const filteredProducts = products.filter(product => {
        const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            product.seller.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = activeCategory === 'all' || product.category === activeCategory;
        return matchesSearch && matchesCategory;
    });

    const handlePurchase = async (e) => {
        e.preventDefault();
        setIsProcessing(true);
        
        // Simulate bank delay
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        try {
            const response = await fetch('http://127.0.0.1:8000/api/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    product_id: selectedProduct.id,
                    product_name: selectedProduct.name,
                    amount: selectedProduct.price
                })
            });

            if (response.ok) {
                setPaymentSuccess(true);
                fetchProducts(); // Refresh stock counts in the UI
            } else {
                alert('Payment failed. Please try again.');
            }
        } catch (error) {
            console.error('Error during purchase:', error);
            alert('An error occurred during payment.');
        } finally {
            setIsProcessing(false);
        }
    };

    const openCheckout = (product) => {
        setSelectedProduct(product);
        setIsCheckoutOpen(true);
        setPaymentSuccess(false);
    };

    const closeCheckout = () => {
        setIsCheckoutOpen(false);
        setSelectedProduct(null);
        setPaymentSuccess(false);
    };

    return (
        <div className="market-container">
            <div className="market-header">
                <h1 className="market-title">Agriculture Marketplace</h1>
                <p className="market-subtitle">Find the best quality seeds, fertilizers, and equipment directly from trusted sellers.</p>
                
                {/* Buy/Sell Toggle */}
                <div className="mode-toggle">
                    <button 
                        className={`toggle-btn ${viewMode === 'buy' ? 'active' : ''}`}
                        onClick={() => setViewMode('buy')}
                    >
                        <ShoppingBag size={18} />
                        <span>Buy Products</span>
                    </button>
                    <button 
                        className={`toggle-btn ${viewMode === 'sell' ? 'active' : ''}`}
                        onClick={() => setViewMode('sell')}
                    >
                        <Store size={18} />
                        <span>Sell Items</span>
                    </button>
                </div>
            </div>

            <AnimatePresence mode="wait">
                {viewMode === 'buy' ? (
                    <motion.div
                        key="buy-view"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        transition={{ duration: 0.3 }}
                    >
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
                                        {categories.map(cat => (
                                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div className="product-grid">
                            {isLoading ? (
                                <div className="loading-state">Loading marketplace...</div>
                            ) : filteredProducts.length > 0 ? (
                                filteredProducts.map((product, index) => (
                                    <motion.div
                                        key={product.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.4, delay: index * 0.05 }}
                                        className="product-card"
                                    >
                                        <div className="product-image-container">
                                            <img src={product.image} alt={product.name} className="product-image" />
                                            <div className="product-badge">{categories.find(c => c.id === product.category)?.name}</div>
                                        </div>
                                            <div className="product-details">
                                                <h3 className="product-name">{product.name}</h3>
                                                <p className="product-seller">By {product.seller}</p>
                                                {product.description && <p className="product-card-description">{product.description}</p>}
                                                
                                                <div className={`stock-badge ${(product.quantity || 0) <= 0 ? 'out-of-stock' : ''}`}>
                                                    {(product.quantity || 0) > 0 ? `Stock: ${product.quantity}` : 'Out of Stock'}
                                                </div>

                                                <div className="product-bottom-row">
                                                    <span className="product-price">₹{product.price}</span>
                                                    <button 
                                                        className={`buy-btn ${(product.quantity || 0) <= 0 ? 'disabled' : ''}`}
                                                        onClick={() => (product.quantity || 0) > 0 && openCheckout(product)}
                                                        disabled={(product.quantity || 0) <= 0}
                                                    >
                                                        {(product.quantity || 0) > 0 ? 'Buy Now' : 'Sold Out'}
                                                    </button>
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
                    </motion.div>
                ) : (
                    <motion.div
                        key="sell-view"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.3 }}
                        className="seller-form-container"
                    >
                        <div className="form-card">
                            <h2 className="form-title">List Your Product</h2>
                            <p className="form-subtitle">Reach thousands of farmers instantly by listing your produce or equipment here.</p>
                            
                            <form className="seller-form" onSubmit={handleAddProduct}>
                                <div className="form-group">
                                    <label><Tag size={16} /> Product Name</label>
                                    <input 
                                        type="text" 
                                        placeholder="e.g. Organic Basmati Rice (10kg)" 
                                        required 
                                        value={newProduct.name}
                                        onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                                    />
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label><Filter size={16} /> Category</label>
                                        <select 
                                            value={newProduct.category}
                                            onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
                                        >
                                            {categories.filter(c => c.id !== 'all').map(cat => (
                                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label><IndianRupee size={16} /> Price (₹)</label>
                                        <input 
                                            type="number" 
                                            placeholder="500" 
                                            required 
                                            value={newProduct.price}
                                            onChange={(e) => setNewProduct({...newProduct, price: e.target.value})}
                                        />
                                    </div>
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label><Store size={16} /> Seller / Farm</label>
                                        <input 
                                            type="text" 
                                            placeholder="e.g. Green Valley Farms" 
                                            required 
                                            value={newProduct.seller}
                                            onChange={(e) => setNewProduct({...newProduct, seller: e.target.value})}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label><ArrowUpDown size={16} /> Quantity</label>
                                        <input 
                                            type="number" 
                                            placeholder="1" 
                                            required 
                                            value={newProduct.quantity}
                                            onChange={(e) => setNewProduct({...newProduct, quantity: e.target.value})}
                                        />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label><Tag size={16} /> Description</label>
                                    <textarea 
                                        placeholder="Add details about quality, harvest date, or delivery..." 
                                        rows="3"
                                        value={newProduct.description}
                                        onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                                    ></textarea>
                                </div>

                                <div className="form-group">
                                    <label><Camera size={16} /> Product Image</label>
                                    <div className="file-upload-container">
                                        <input 
                                            type="file" 
                                            accept="image/*"
                                            onChange={handleFileChange}
                                            required 
                                            id="file-input"
                                            className="hidden-file-input"
                                        />
                                        <label htmlFor="file-input" className="file-label">
                                            {selectedFile ? 'Change Image' : 'Select Crop Photo'}
                                        </label>
                                        
                                        {previewUrl && (
                                            <div className="image-preview-wrapper">
                                                <img src={previewUrl} alt="Preview" className="upload-preview" />
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <button type="submit" className="submit-listing-btn">
                                    <Plus size={20} />
                                    <span>Post Listing</span>
                                </button>
                            </form>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Checkout Modal */}
            <AnimatePresence>
                {isCheckoutOpen && (
                    <motion.div 
                        className="modal-overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <motion.div 
                            className="checkout-modal"
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                        >
                            {!paymentSuccess ? (
                                <>
                                    <div className="modal-header">
                                        <h2>Complete Purchase</h2>
                                        <button className="close-modal" onClick={closeCheckout}>×</button>
                                    </div>
                                    
                                    <div className="order-summary">
                                        <div className="summary-item">
                                            <span className="label">Item</span>
                                            <span className="value">{selectedProduct?.name}</span>
                                        </div>
                                        <div className="summary-item total">
                                            <span className="label">Total Amount</span>
                                            <span className="value">₹{selectedProduct?.price}</span>
                                        </div>
                                    </div>

                                    <div className="payment-method-selector">
                                        <button 
                                            className={`method-btn ${paymentMethod === 'card' ? 'active' : ''}`}
                                            onClick={() => setPaymentMethod('card')}
                                        >
                                            Credit/Debit Card
                                        </button>
                                        <button 
                                            className={`method-btn ${paymentMethod === 'upi' ? 'active' : ''}`}
                                            onClick={() => setPaymentMethod('upi')}
                                        >
                                            UPI / QR Scan
                                        </button>
                                    </div>

                                    <form className="payment-form" onSubmit={handlePurchase}>
                                        {paymentMethod === 'card' ? (
                                            <>
                                                <div className="form-group">
                                                    <label>Card Number</label>
                                                    <input type="text" placeholder="**** **** **** 1234" required />
                                                </div>
                                                <div className="form-row">
                                                    <div className="form-group">
                                                        <label>Expiry</label>
                                                        <input type="text" placeholder="MM/YY" required />
                                                    </div>
                                                    <div className="form-group">
                                                        <label>CVV</label>
                                                        <input type="password" placeholder="***" required />
                                                    </div>
                                                </div>
                                            </>
                                        ) : (
                                            <div className="upi-placeholder">
                                                <div className="qr-box">
                                                    <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=AGRI-Connect-Payment" alt="QR Code" />
                                                </div>
                                                <p>Scan this QR with PhonePe, GPay, or Paytm</p>
                                            </div>
                                        )}
                                        
                                        <button 
                                            type="submit" 
                                            className={`pay-btn ${isProcessing ? 'processing' : ''}`}
                                            disabled={isProcessing}
                                        >
                                            {isProcessing ? 'Processing Securely...' : `Confirm & Pay ₹${selectedProduct?.price}`}
                                        </button>
                                    </form>
                                </>
                            ) : (
                                <motion.div 
                                    className="success-view"
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                >
                                    <div className="success-icon">✓</div>
                                    <h2>Payment Successful!</h2>
                                    <p>Your order for <strong>{selectedProduct?.name}</strong> has been placed.</p>
                                    <p className="order-id">Transaction ID: #AGRI-{Math.floor(Math.random()*90000) + 10000}</p>
                                    <button className="done-btn" onClick={closeCheckout}>Back to Market</button>
                                </motion.div>
                            )}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Market;
