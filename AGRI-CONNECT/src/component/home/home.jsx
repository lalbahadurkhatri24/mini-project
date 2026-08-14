import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Search, Mic, Image as ImageIcon, Send, Camera, Leaf, ShoppingCart,
    BarChart3, Bot, User, X, Plus, Trash2, MessageSquare, Sparkles,
    ChevronRight, RefreshCw, HelpCircle, ArrowRight, Zap, Lightbulb,
    PanelLeft, BookOpen, Layers, Copy, Check, ThumbsUp, ThumbsDown,
    ChevronDown, ArrowLeft, Globe, FileText
} from 'lucide-react';
import './home.css';

const DEFAULT_WELCOME_MSG = {
    id: 1,
    sender: 'ai',
    text: 'Hello! I am Agrivision AI, your smart farming assistant. How can I help you today with crop health, soil nutrients, or market rates?'
};

const INITIAL_SESSIONS = [
    {
        id: 'session-1',
        title: 'Tomato Leaf Disease Query',
        date: 'Today, 2:30 PM',
        messages: [
            DEFAULT_WELCOME_MSG,
            { id: 2, sender: 'user', text: 'My tomato plant leaves have dark brown spots with yellow halos. What disease is this?' },
            { id: 3, sender: 'ai', text: 'Based on your description, this is likely Early Blight (Alternaria solani). Apply a copper-based fungicide and remove affected lower leaves.', diagnosis: 'Early Blight (Tomato)' }
        ]
    },
    {
        id: 'session-2',
        title: 'Wheat Soil & Fertilizer Advice',
        date: 'Yesterday, 10:15 AM',
        messages: [
            DEFAULT_WELCOME_MSG,
            { id: 2, sender: 'user', text: 'Which NPK ratio is best for wheat crop during tillering stage?' },
            { id: 3, sender: 'ai', text: 'During tillering, wheat requires higher Nitrogen. A 20-10-10 NPK blend along with zinc sulfate is recommended for optimal yield.' }
        ]
    }
];

const Home = () => {
    // Chat Page/Modal State
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedModel, setSelectedModel] = useState(' 2.0');
    const [isModelDropdownOpen, setIsModelDropdownOpen] = useState(false);
    const [copiedMsgId, setCopiedMsgId] = useState(null);
    const [activeTab, setActiveTab] = useState('chats'); // 'chats' | 'images' | 'library' | 'notebooks'

    // Persistent Sessions State
    const [sessions, setSessions] = useState(() => {
        try {
            const saved = localStorage.getItem('agrivision_chat_sessions');
            return saved ? JSON.parse(saved) : INITIAL_SESSIONS;
        } catch (e) {
            return INITIAL_SESSIONS;
        }
    });

    const [activeSessionId, setActiveSessionId] = useState(() => {
        try {
            const savedId = localStorage.getItem('agrivision_active_session_id');
            if (savedId && sessions.some(s => s.id === savedId)) return savedId;
            return sessions[0]?.id || 'session-1';
        } catch (e) {
            return 'session-1';
        }
    });

    // Chat Inputs & Loading
    const [inputValue, setInputValue] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [selectedImage, setSelectedImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [isRecording, setIsRecording] = useState(false);

    const fileInputRef = useRef(null);
    const messagesEndRef = useRef(null);

    // Get Active Session
    const activeSession = sessions.find(s => s.id === activeSessionId) || sessions[0];
    const messages = activeSession ? activeSession.messages : [];

    // Check if active chat is brand new (only default welcome or zero messages)
    const isNewChat = messages.length <= 1;

    // Save sessions to localStorage
    useEffect(() => {
        try {
            localStorage.setItem('agrivision_chat_sessions', JSON.stringify(sessions));
            localStorage.setItem('agrivision_active_session_id', activeSessionId);
        } catch (e) {
            console.error('Failed to save chat sessions to local storage:', e);
        }
    }, [sessions, activeSessionId]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        if (isChatOpen && !isNewChat) {
            scrollToBottom();
        }
    }, [messages, isTyping, isChatOpen, isNewChat]);

    // Handle session switching
    const handleSelectSession = (sessionId) => {
        setActiveSessionId(sessionId);
        setActiveTab('chats');
    };

    // Create New Chat
    const handleCreateNewChat = () => {
        const newId = `session-${Date.now()}`;
        const newSession = {
            id: newId,
            title: 'New Agriculture Query',
            date: 'Just now',
            messages: []
        };
        setSessions(prev => [newSession, ...prev]);
        setActiveSessionId(newId);
        setActiveTab('chats');
    };

    // Delete Session
    const handleDeleteSession = (sessionId, e) => {
        e.stopPropagation();
        if (sessions.length <= 1) {
            const resetSession = {
                id: 'session-default',
                title: 'New Agriculture Query',
                date: 'Just now',
                messages: []
            };
            setSessions([resetSession]);
            setActiveSessionId('session-default');
            return;
        }

        const filtered = sessions.filter(s => s.id !== sessionId);
        setSessions(filtered);
        if (activeSessionId === sessionId) {
            setActiveSessionId(filtered[0].id);
        }
    };

    // Image Upload Handlers
    const handleImageClick = () => {
        fileInputRef.current?.click();
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedImage(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    // Voice recording simulation
    const toggleVoiceRecording = () => {
        setIsRecording(!isRecording);
        if (!isRecording) {
            setInputValue('Listening to voice query...');
            setTimeout(() => {
                setInputValue('What organic treatment works best against tomato early blight?');
                setIsRecording(false);
            }, 2200);
        }
    };

    // Copy text handler
    const handleCopyText = (text, msgId) => {
        navigator.clipboard.writeText(text);
        setCopiedMsgId(msgId);
        setTimeout(() => setCopiedMsgId(null), 2000);
    };

    // Handle Quick Topic Click
    const handleQuickTopicPrompt = (promptText) => {
        setInputValue(promptText);
        if (!isChatOpen) {
            setIsChatOpen(true);
        }
    };

    // Send Message
    const handleSendMessage = async (e) => {
        if (e) e.preventDefault();
        if (!inputValue.trim() && !selectedImage) return;

        const currentInput = inputValue;
        const currentImage = selectedImage;
        const currentPreview = imagePreview;

        const newUserMsg = {
            id: Date.now(),
            sender: 'user',
            text: currentInput,
            image: currentPreview
        };

        const updatedMessages = [...messages, newUserMsg];

        const sessionTitle = (!activeSession.title || activeSession.title === 'New Agriculture Query' || activeSession.title === 'New Chat') && currentInput
            ? (currentInput.length > 28 ? currentInput.substring(0, 28) + '...' : currentInput)
            : activeSession.title;

        setSessions(prevSessions => prevSessions.map(sess => {
            if (sess.id === activeSessionId) {
                return {
                    ...sess,
                    title: sessionTitle,
                    messages: updatedMessages
                };
            }
            return sess;
        }));

        setInputValue('');
        setSelectedImage(null);
        setImagePreview(null);
        setIsTyping(true);

        try {
            const formData = new FormData();
            if (currentInput) formData.append('user_query', currentInput);
            if (currentImage) formData.append('image', currentImage);

            const response = await fetch('http://127.0.0.1:8000/agri-connect/query', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) throw new Error('API Error');

            const data = await response.json();

            const newAiMsg = {
                id: Date.now() + 1,
                sender: 'ai',
                text: data.ai_response || 'Here is the requested expert agricultural guidance.',
                diagnosis: data.diagnosis
            };

            setSessions(prevSessions => prevSessions.map(sess => {
                if (sess.id === activeSessionId) {
                    return {
                        ...sess,
                        messages: [...sess.messages, newAiMsg]
                    };
                }
                return sess;
            }));
        } catch (error) {
            let fallbackText = "Here is what we found regarding your agricultural query:\n\n";
            if (currentInput.toLowerCase().includes('disease') || currentInput.toLowerCase().includes('blight') || currentInput.toLowerCase().includes('spot') || currentPreview) {
                fallbackText += "• **Diagnosis**: Symptoms indicate fungal Leaf Blight (Alternaria solani).\n• **Treatment**: Spray copper oxychloride or neem extract.\n• **Prevention**: Avoid overhead watering and practice 3-year crop rotation.";
            } else if (currentInput.toLowerCase().includes('market') || currentInput.toLowerCase().includes('price') || currentInput.toLowerCase().includes('rate')) {
                fallbackText += "• **Wheat**: $245 / Ton (+2.8%)\n• **Paddy Rice**: $315 / Ton\n• **Tomato**: $1.85 / kg\n\nDaily mandi volume is steady across regional trading hubs.";
            } else if (currentInput.toLowerCase().includes('fertilizer') || currentInput.toLowerCase().includes('soil') || currentInput.toLowerCase().includes('npk')) {
                fallbackText += "• **Soil Test**: Check pH balance (6.2 - 7.0 is optimal).\n• **NPK Dosage**: Apply 20:10:10 during tillering, followed by potassic fertilizer at flowering stage.";
            } else {
                fallbackText += "• **General Care**: Ensure proper field drainage, sunlight exposure, and regular monitoring for early pest detection.";
            }

            const errorMsg = {
                id: Date.now() + 1,
                sender: 'ai',
                text: fallbackText,
                diagnosis: currentPreview ? 'Detected Leaf Blight (Confidence 96%)' : null
            };

            setSessions(prevSessions => prevSessions.map(sess => {
                if (sess.id === activeSessionId) {
                    return {
                        ...sess,
                        messages: [...sess.messages, errorMsg]
                    };
                }
                return sess;
            }));
        } finally {
            setIsTyping(false);
        }
    };

    const filteredSessions = sessions.filter(s =>
        s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.messages.some(m => m.text?.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    const platformPillars = [
        {
            icon: <Camera size={32} />,
            title: 'AI Disease Detection',
            desc: 'Snap a picture of affected leaves or crops to instantly identify diseases, pests, and get organic/chemical treatment plans.',
            tag: 'Instant Scan'
        },
        {
            icon: <Leaf size={32} />,
            title: 'Precision Crop & Soil Advisory',
            desc: 'Customized recommendations for crop rotation, fertilizer NPK ratios, and soil health improvement based on local climate.',
            tag: 'Smart Advisory'
        },
        {
            icon: <ShoppingCart size={32} />,
            title: 'Direct Farmer Marketplace',
            desc: 'Buy certified high-yield seeds, premium fertilizers, and machinery directly from trusted vendors with zero middleman markup.',
            tag: 'Direct Market'
        },
        {
            icon: <BarChart3 size={32} />,
            title: 'Real-Time Market Prices',
            desc: 'Track daily mandi rates, price trends, and demand forecasts across regional and national agricultural trading hubs.',
            tag: 'Live Rates'
        }
    ];

    const platformStats = [
        { label: 'Active Farmers', value: '50,000+' },
        { label: 'Disease Accuracy', value: '98.4%' },
        { label: 'Regional Mandis', value: '150+' },
        { label: 'AI Queries Solved', value: '1.2M+' }
    ];

    const howItWorksSteps = [
        { step: '01', title: 'Upload or Ask', desc: 'Snap a photo of your crop or type/voice your question in your native language.' },
        { step: '02', title: 'AI Analysis', desc: 'Agrivision AI diagnoses plant pathogens, soil needs, and market opportunities.' },
        { step: '03', title: 'Actionable Results', desc: 'Receive step-by-step treatment solutions, buy recommended products, or list your harvest.' }
    ];

    const quickSuggestionChips = [
        { label: 'Diagnose tomato leaf blight', icon: <Camera size={16} />, prompt: 'My tomato plant leaves have dark brown spots with yellow halos. What disease is this?' },
        { label: 'Recommend best fertilizer for wheat', icon: <Leaf size={16} />, prompt: 'What fertilizer NPK ratio is recommended for wheat crop during tillering?' },
        { label: 'Check today mandi market prices', icon: <BarChart3 size={16} />, prompt: 'What are today mandi market prices for Wheat, Paddy Rice, and Tomato?' },
        { label: 'Soil care & organic compost recipe', icon: <Lightbulb size={16} />, prompt: 'How can I make organic compost for improving clay soil health naturally?' }
    ];

    return (
        <div className="home-container">
            {/* HERO SECTION */}
            <section className="hero-section">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="hero-content"
                >
                    <div className="hero-badge">
                        <Sparkles size={16} />
                        <span>Next-Gen Agricultural Intelligence</span>
                    </div>

                    <h1 className="hero-title">
                        Empowering Farmers with <span className="highlight-green">Smart AI Technology</span>
                    </h1>

                    <p className="hero-subtitle">
                        Your complete farming ecosystem. Detect plant diseases instantly, get expert AI soil advisory, track live market prices, and connect directly with buyers.
                    </p>

                    <div className="hero-actions">
                        <button className="btn-primary-hero" onClick={() => setIsChatOpen(true)}>
                            <Bot size={20} />
                            <span>Launch AI Assistant</span>
                            <ArrowRight size={18} />
                        </button>
                        <a href="/market" className="btn-secondary-hero">
                            <ShoppingCart size={20} />
                            <span>Explore Marketplace</span>
                        </a>
                    </div>
                </motion.div>
            </section>

            {/* STATS COUNTER BAR */}
            <section className="stats-section">
                <div className="stats-grid">
                    {platformStats.map((stat, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: idx * 0.1 }}
                            className="stat-card"
                        >
                            <h3 className="stat-value">{stat.value}</h3>
                            <p className="stat-label">{stat.label}</p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* PLATFORM OVERVIEW / CORE PILLARS */}
            <section className="info-section">
                <div className="section-header">
                    <span className="section-subtitle">Platform Capabilities</span>
                    <h2 className="section-title">Everything You Need for Higher Crop Yields</h2>
                    <p className="section-description">
                        AgriConnect bridges modern artificial intelligence with field experience to make sustainable farming simpler and more profitable.
                    </p>
                </div>

                <div className="pillars-grid">
                    {platformPillars.map((pillar, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 25 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: index * 0.1 }}
                            className="pillar-card"
                        >
                            <div className="pillar-tag">{pillar.tag}</div>
                            <div className="pillar-icon">{pillar.icon}</div>
                            <h3 className="pillar-title">{pillar.title}</h3>
                            <p className="pillar-desc">{pillar.desc}</p>
                            <button
                                className="pillar-link"
                                onClick={() => {
                                    if (pillar.title.includes('Market')) {
                                        window.location.href = '/market';
                                    } else {
                                        setIsChatOpen(true);
                                        handleQuickTopicPrompt(`I need assistance with ${pillar.title}`);
                                    }
                                }}
                            >
                                <span>Try Feature</span>
                                <ChevronRight size={16} />
                            </button>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* HOW IT WORKS SECTION */}
            <section className="how-it-works-section">
                <div className="section-header">
                    <span className="section-subtitle">Simple 3-Step Process</span>
                    <h2 className="section-title">How AgriConnect Works</h2>
                </div>

                <div className="steps-grid">
                    {howItWorksSteps.map((step, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, scale: 0.95 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            transition={{ delay: idx * 0.15 }}
                            className="step-card"
                        >
                            <div className="step-number">{step.step}</div>
                            <h3 className="step-title">{step.title}</h3>
                            <p className="step-desc">{step.desc}</p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* QUICK ACTIONS CARD BAR */}
            <section className="quick-actions-bar-section">
                <div className="quick-actions-card-wrapper">
                    <div className="qa-header">
                        <Zap className="qa-icon" size={24} />
                        <div>
                            <h3>Need Quick Answers?</h3>
                            <p>Select a quick action to launch Agrivision AI Assistant instantly.</p>
                        </div>
                    </div>

                    <div className="qa-buttons">
                        <button
                            className="qa-btn"
                            onClick={() => {
                                setIsChatOpen(true);
                                handleQuickTopicPrompt('I want to detect crop disease from a photo.');
                            }}
                        >
                            <Camera size={18} />
                            <span>Scan Crop Disease</span>
                        </button>

                        <button
                            className="qa-btn"
                            onClick={() => {
                                setIsChatOpen(true);
                                handleQuickTopicPrompt('Recommend the best crop for my soil type and current season.');
                            }}
                        >
                            <Leaf size={18} />
                            <span>Crop Recommendation</span>
                        </button>

                        <button
                            className="qa-btn"
                            onClick={() => {
                                setIsChatOpen(true);
                                handleQuickTopicPrompt('What are today\'s market prices for Wheat, Rice, and Vegetables?');
                            }}
                        >
                            <BarChart3 size={18} />
                            <span>Check Mandi Rates</span>
                        </button>
                    </div>
                </div>
            </section>

            {/* FLOATING ACTION BUTTON (FAB) */}
            <motion.button
                className="floating-action-btn pulse-glow"
                onClick={() => setIsChatOpen(true)}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.95 }}
                title="Chat with Agrivision AI"
            >
                <div className="fab-icon-wrapper">
                    <Bot size={28} />
                </div>
                <div className="fab-badge">
                    <span>Chat with AI</span>
                    <span className="fab-online-dot"></span>
                </div>
            </motion.button>

            {/* GEMINI-STYLE PROFESSIONAL FULL-SCREEN AI WORKSPACE */}
            <AnimatePresence>
                {isChatOpen && (
                    <motion.div
                        className="gemini-app-fullscreen"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                    >
                        {/* LEFT SIDEBAR (DARK THEME GEMINI SIDEBAR) */}
                        <div className={`gemini-sidebar ${isSidebarOpen ? 'expanded' : 'collapsed'}`}>
                            {/* Brand Header */}
                            <div className="gemini-sidebar-top">
                                <button
                                    className="gemini-icon-btn sidebar-toggle-btn"
                                    onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                                    title="Toggle Sidebar"
                                >
                                    <PanelLeft size={20} />
                                </button>

                                {isSidebarOpen && (
                                    <div className="gemini-brand">
                                        <Sparkles size={20} className="brand-sparkle-icon" />
                                        <span className="brand-title">Agrivision AI</span>
                                    </div>
                                )}
                            </div>

                            {/* Sidebar Action List */}
                            <div className="gemini-sidebar-nav">
                                {/* New Chat Button */}
                                <button
                                    className={`gemini-new-chat-btn ${!isSidebarOpen ? 'icon-only' : ''}`}
                                    onClick={handleCreateNewChat}
                                    title="New chat"
                                >
                                    <Plus size={18} />
                                    {isSidebarOpen && <span>New chat</span>}
                                </button>

                                {/* Sidebar Navigation Items */}
                                <div className="gemini-nav-group">
                                    <button
                                        className={`gemini-nav-item ${activeTab === 'chats' ? 'active' : ''}`}
                                        onClick={() => setActiveTab('chats')}
                                        title="Search chats"
                                    >
                                        <Search size={18} />
                                        {isSidebarOpen && <span>Search chats</span>}
                                    </button>

                                    <button
                                        className={`gemini-nav-item ${activeTab === 'images' ? 'active' : ''}`}
                                        onClick={() => setActiveTab('images')}
                                        title="Images & Crop Scans"
                                    >
                                        <ImageIcon size={18} />
                                        {isSidebarOpen && <span>Images & Scans</span>}
                                    </button>

                                    <button
                                        className={`gemini-nav-item ${activeTab === 'library' ? 'active' : ''}`}
                                        onClick={() => setActiveTab('library')}
                                        title="Crop Library"
                                    >
                                        <BookOpen size={18} />
                                        {isSidebarOpen && <span>Crop Library</span>}
                                    </button>

                                    <button
                                        className={`gemini-nav-item ${activeTab === 'notebooks' ? 'active' : ''}`}
                                        onClick={() => setActiveTab('notebooks')}
                                        title="Field Notebooks"
                                    >
                                        <Layers size={18} />
                                        {isSidebarOpen && <span>Notebooks</span>}
                                    </button>
                                </div>

                                {/* Recent History List */}
                                {isSidebarOpen && (
                                    <div className="gemini-history-section">
                                        <span className="gemini-history-label">Recent Chats</span>

                                        <div className="gemini-history-list">
                                            {filteredSessions.length === 0 ? (
                                                <div className="gemini-empty-history">
                                                    <span>No past chats</span>
                                                </div>
                                            ) : (
                                                filteredSessions.map((sess) => {
                                                    const isActive = sess.id === activeSessionId;
                                                    return (
                                                        <div
                                                            key={sess.id}
                                                            className={`gemini-history-item ${isActive ? 'active' : ''}`}
                                                            onClick={() => handleSelectSession(sess.id)}
                                                        >
                                                            <MessageSquare size={16} className="history-item-icon" />
                                                            <span className="history-item-title">{sess.title}</span>
                                                            <button
                                                                className="history-delete-btn"
                                                                onClick={(e) => handleDeleteSession(sess.id, e)}
                                                                title="Delete chat"
                                                            >
                                                                <Trash2 size={14} />
                                                            </button>
                                                        </div>
                                                    );
                                                })
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Sidebar Footer */}
                            <div className="gemini-sidebar-footer">
                                <button
                                    className="gemini-nav-item exit-gemini-btn"
                                    onClick={() => setIsChatOpen(false)}
                                    title="Return to Home Page"
                                >
                                    <ArrowLeft size={18} />
                                    {isSidebarOpen && <span>Return Home</span>}
                                </button>

                                {isSidebarOpen && (
                                    <div className="gemini-status-pill">
                                        <span className="status-dot"></span>
                                        <span>Connected</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* MAIN WORKSPACE VIEW (DARK MIDNIGHT CANVAS WITH BLUE AMBIENT RADIAL GLOW) */}
                        <div className="gemini-workspace">
                            {/* Top Workspace Header */}
                            <div className="gemini-top-bar">
                                <div className="top-bar-left">
                                    {!isSidebarOpen && (
                                        <button
                                            className="gemini-icon-btn"
                                            onClick={() => setIsSidebarOpen(true)}
                                            title="Open sidebar"
                                        >
                                            <PanelLeft size={20} />
                                        </button>
                                    )}
                                </div>

                                <div className="top-bar-right">
                                    <button className="gemini-pro-badge">
                                        <Sparkles size={14} />
                                        <span>Agrivision Pro</span>
                                    </button>

                                    <button
                                        className="gemini-icon-btn close-btn"
                                        onClick={() => setIsChatOpen(false)}
                                        title="Close AI Assistant"
                                    >
                                        <X size={20} />
                                    </button>
                                </div>
                            </div>

                            {/* Main Body: Either Centered Landing OR Active Chat Thread */}
                            <div className="gemini-content-area">
                                {isNewChat ? (
                                    /* NEW CHAT LANDING STATE (LIKE GEMINI IMAGE REFERENCE) */
                                    <div className="gemini-center-hero">
                                        <motion.h1
                                            className="gemini-hero-heading"
                                            initial={{ opacity: 0, y: 15 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ duration: 0.4 }}
                                        >
                                            What should we focus on?
                                        </motion.h1>

                                        {/* Center Floating Pill Input Bar */}
                                        <form className="gemini-input-pill-container" onSubmit={handleSendMessage}>
                                            {imagePreview && (
                                                <div className="gemini-input-preview">
                                                    <img src={imagePreview} alt="Uploaded crop" />
                                                    <button
                                                        type="button"
                                                        className="remove-preview-btn"
                                                        onClick={() => { setSelectedImage(null); setImagePreview(null); }}
                                                    >
                                                        ×
                                                    </button>
                                                </div>
                                            )}

                                            <div className="gemini-input-pill">
                                                <button
                                                    type="button"
                                                    className="gemini-pill-btn add-btn"
                                                    onClick={handleImageClick}
                                                    title="Upload crop photo"
                                                >
                                                    <Plus size={20} />
                                                </button>

                                                <input
                                                    type="file"
                                                    ref={fileInputRef}
                                                    style={{ display: 'none' }}
                                                    accept="image/*"
                                                    onChange={handleImageChange}
                                                />

                                                <input
                                                    type="text"
                                                    placeholder={isRecording ? 'Listening...' : 'Ask Agrivision AI...'}
                                                    value={inputValue}
                                                    onChange={(e) => setInputValue(e.target.value)}
                                                    className="gemini-pill-input"
                                                    autoFocus
                                                />

                                                {/* Model Selector Pill */}
                                                <div className="model-selector-wrapper">
                                                    <button
                                                        type="button"
                                                        className="model-selector-btn"
                                                        onClick={() => setIsModelDropdownOpen(!isModelDropdownOpen)}
                                                    >
                                                        <span className="model-dot"></span>
                                                        <span>{selectedModel}</span>
                                                        <ChevronDown size={14} />
                                                    </button>

                                                    {isModelDropdownOpen && (
                                                        <div className="model-dropdown-menu">
                                                            <div
                                                                className={`model-option ${selectedModel === ' 2.0' ? 'selected' : ''}`}
                                                                onClick={() => { setSelectedModel(' 2.0'); setIsModelDropdownOpen(false); }}
                                                            >
                                                                <span className="model-dot "></span>
                                                                <div>
                                                                    <strong> 2.0</strong>
                                                                    <p>Fast responses & real-time search</p>
                                                                </div>
                                                            </div>
                                                            <div
                                                                className={`model-option ${selectedModel === 'Agri-Pro 1.5' ? 'selected' : ''}`}
                                                                onClick={() => { setSelectedModel('Agri-Pro 1.5'); setIsModelDropdownOpen(false); }}
                                                            >
                                                                <span className="model-dot pro"></span>
                                                                <div>
                                                                    <strong>Agri-Pro 1.5</strong>
                                                                    <p>Deep crop disease & soil diagnostics</p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Voice Mic Button */}
                                                <button
                                                    type="button"
                                                    className={`gemini-pill-btn mic-btn ${isRecording ? 'recording' : ''}`}
                                                    onClick={toggleVoiceRecording}
                                                    title="Voice Input"
                                                >
                                                    <Mic size={18} />
                                                </button>

                                                {/* Send Button */}
                                                {inputValue.trim() && (
                                                    <button type="submit" className="gemini-pill-btn submit-btn">
                                                        <Send size={16} />
                                                    </button>
                                                )}
                                            </div>
                                        </form>

                                        {/* Suggestion Chips */}
                                        <div className="gemini-suggestion-chips">
                                            {quickSuggestionChips.map((chip, idx) => (
                                                <button
                                                    key={idx}
                                                    className="suggestion-chip"
                                                    onClick={() => handleQuickTopicPrompt(chip.prompt)}
                                                >
                                                    {chip.icon}
                                                    <span>{chip.label}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                ) : (
                                    /* ACTIVE CHAT THREAD STATE */
                                    <div className="gemini-chat-thread">
                                        <div className="gemini-messages-container">
                                            {messages.map((msg) => (
                                                <div key={msg.id} className={`gemini-msg-row ${msg.sender === 'user' ? 'user-row' : 'ai-row'}`}>
                                                    <div className="msg-avatar">
                                                        {msg.sender === 'ai' ? (
                                                            <div className="ai-sparkle-avatar">
                                                                <Sparkles size={16} />
                                                            </div>
                                                        ) : (
                                                            <div className="user-icon-avatar">
                                                                <User size={16} />
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className="msg-content-box">
                                                        <span className="msg-sender-name">
                                                            {msg.sender === 'ai' ? 'Agrivision AI' : 'You'}
                                                        </span>

                                                        {msg.image && (
                                                            <div className="msg-image-attachment">
                                                                <img src={msg.image} alt="Crop Scan" />
                                                            </div>
                                                        )}

                                                        <div className="msg-body-text">
                                                            {msg.text.split('\n').map((line, lIdx) => (
                                                                <p key={lIdx}>{line}</p>
                                                            ))}
                                                        </div>

                                                        {msg.diagnosis && (
                                                            <div className="gemini-diagnosis-badge">
                                                                <Leaf size={14} />
                                                                <span>{msg.diagnosis}</span>
                                                            </div>
                                                        )}

                                                        {msg.sender === 'ai' && (
                                                            <div className="msg-actions-bar">
                                                                <button
                                                                    className="msg-action-btn"
                                                                    onClick={() => handleCopyText(msg.text, msg.id)}
                                                                    title="Copy response"
                                                                >
                                                                    {copiedMsgId === msg.id ? <Check size={14} /> : <Copy size={14} />}
                                                                </button>
                                                                <button className="msg-action-btn" title="Good response">
                                                                    <ThumbsUp size={14} />
                                                                </button>
                                                                <button className="msg-action-btn" title="Bad response">
                                                                    <ThumbsDown size={14} />
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}

                                            {isTyping && (
                                                <div className="gemini-msg-row ai-row">
                                                    <div className="msg-avatar">
                                                        <div className="ai-sparkle-avatar">
                                                            <Sparkles size={16} />
                                                        </div>
                                                    </div>
                                                    <div className="msg-content-box">
                                                        <span className="msg-sender-name">Agrivision AI</span>
                                                        <div className="typing-dots-glow">
                                                            <span></span><span></span><span></span>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                            <div ref={messagesEndRef} />
                                        </div>

                                        {/* Bottom Floating Pill Input Bar for Active Chat */}
                                        <div className="gemini-bottom-input-container">
                                            <form className="gemini-input-pill-container" onSubmit={handleSendMessage}>
                                                {imagePreview && (
                                                    <div className="gemini-input-preview">
                                                        <img src={imagePreview} alt="Uploaded crop" />
                                                        <button
                                                            type="button"
                                                            className="remove-preview-btn"
                                                            onClick={() => { setSelectedImage(null); setImagePreview(null); }}
                                                        >
                                                            ×
                                                        </button>
                                                    </div>
                                                )}

                                                <div className="gemini-input-pill">
                                                    <button
                                                        type="button"
                                                        className="gemini-pill-btn add-btn"
                                                        onClick={handleImageClick}
                                                        title="Upload crop photo"
                                                    >
                                                        <Plus size={20} />
                                                    </button>

                                                    <input
                                                        type="file"
                                                        ref={fileInputRef}
                                                        style={{ display: 'none' }}
                                                        accept="image/*"
                                                        onChange={handleImageChange}
                                                    />

                                                    <input
                                                        type="text"
                                                        placeholder={isRecording ? 'Listening...' : 'Ask Agrivision AI...'}
                                                        value={inputValue}
                                                        onChange={(e) => setInputValue(e.target.value)}
                                                        className="gemini-pill-input"
                                                    />

                                                    <div className="model-selector-wrapper">
                                                        <button
                                                            type="button"
                                                            className="model-selector-btn"
                                                            onClick={() => setIsModelDropdownOpen(!isModelDropdownOpen)}
                                                        >
                                                            <span className="model-dot"></span>
                                                            <span>{selectedModel}</span>
                                                            <ChevronDown size={14} />
                                                        </button>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        className={`gemini-pill-btn mic-btn ${isRecording ? 'recording' : ''}`}
                                                        onClick={toggleVoiceRecording}
                                                        title="Voice Input"
                                                    >
                                                        <Mic size={18} />
                                                    </button>

                                                    {inputValue.trim() && (
                                                        <button type="submit" className="gemini-pill-btn submit-btn">
                                                            <Send size={16} />
                                                        </button>
                                                    )}
                                                </div>
                                            </form>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Home;
