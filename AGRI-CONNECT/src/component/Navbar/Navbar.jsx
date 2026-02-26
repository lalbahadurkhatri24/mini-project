import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, ShoppingCart, User, Globe, Menu, X } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const location = useLocation();

    const navLinks = [
        { path: '/', label: 'Home', icon: <Home size={20} /> },
        { path: '/market', label: 'Market', icon: <ShoppingCart size={20} /> },
    ];

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <Link to="/" className="navbar-logo">
                    <span className="logo-icon">🌿</span>
                    <span className="logo-text">Agri-connect</span>
                </Link>

                <div className="navbar-links desktop-only">
                    {navLinks.map((link) => (
                        <Link
                            key={link.path}
                            to={link.path}
                            className={`nav-link ${location.pathname === link.path ? 'active' : ''}`}
                        >
                            {link.icon}
                            <span>{link.label}</span>
                        </Link>
                    ))}
                </div>

                <div className="navbar-actions desktop-only">
                    <div className="language-selector">
                        <Globe size={18} className="lang-icon" />
                        <select className="lang-dropdown">
                            <option value="en">English</option>
                            <option value="hi">Hindi</option>
                            <option value="mr">Marathi</option>
                            <option value="kn">Kannada</option>
                            <option value="te">Telugu</option>
                            <option value="ml">Malayalam</option>
                        </select>
                    </div>
                    <button className="profile-btn">
                        <User size={20} />
                    </button>
                </div>

                <button
                    className="mobile-menu-btn"
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                >
                    {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
            </div>

            {isMobileMenuOpen && (
                <div className="mobile-menu">
                    {navLinks.map((link) => (
                        <Link
                            key={link.path}
                            to={link.path}
                            className={`mobile-nav-link ${location.pathname === link.path ? 'active' : ''}`}
                            onClick={() => setIsMobileMenuOpen(false)}
                        >
                            {link.icon}
                            <span>{link.label}</span>
                        </Link>
                    ))}
                    <div className="mobile-actions">
                        <div className="language-selector-mobile">
                            <Globe size={18} className="lang-icon" />
                            <select className="lang-dropdown mobile-dropdown">
                                <option value="en">English</option>
                                <option value="hi">Hindi</option>
                                <option value="mr">Marathi</option>
                                <option value="kn">Kannada</option>
                                <option value="te">Telugu</option>
                                <option value="ml">Malayalam</option>
                            </select>
                        </div>
                        <button className="mobile-profile-btn">
                            <User size={18} />
                            <span>Profile</span>
                        </button>
                    </div>
                </div>
            )}
        </nav>
    );
};

export default Navbar;
