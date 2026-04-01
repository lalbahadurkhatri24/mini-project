import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Search, Mic, Image as ImageIcon, Send, Camera, Leaf, ShoppingCart, BarChart3, Bot, User } from 'lucide-react';
import './home.css';

const Home = () => {
    const [messages, setMessages] = useState([
        { id: 1, sender: 'ai', text: 'Hello! I am Agrivision, your smart farming assistant. How can I help you today?' }
    ]);
    const [inputValue, setInputValue] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [selectedImage, setSelectedImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const fileInputRef = useRef(null);
    const messagesEndRef = useRef(null);

    const quickActions = [
        { id: 1, title: 'Crop Disease Detection', desc: 'Upload a photo to identify plant diseases', icon: <Camera size={28} /> },
        { id: 2, title: 'Crop Recommendation', desc: 'Get suggestions based on your soil and climate', icon: <Leaf size={28} /> },
        { id: 3, title: 'Visit Marketplace', desc: 'Buy seeds, fertilizers, and farming equipment', icon: <ShoppingCart size={28} /> },
        { id: 4, title: 'Market Prices', desc: 'Check current daily crop rates and trends', icon: <BarChart3 size={28} /> }
    ];

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    const handleImageClick = () => {
        fileInputRef.current.click();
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

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!inputValue.trim() && !selectedImage) return;

        const currentInput = inputValue;
        const currentImage = selectedImage;
        const currentPreview = imagePreview;

        // Add user message
        const newUserMsg = { 
            id: Date.now(), 
            sender: 'user', 
            text: currentInput,
            image: currentPreview
        };
        setMessages([...messages, newUserMsg]);
        
        // Reset inputs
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
                text: data.ai_response,
                diagnosis: data.diagnosis
            };
            setMessages(prev => [...prev, newAiMsg]);
        } catch (error) {
            const errorMsg = {
                id: Date.now() + 1,
                sender: 'ai',
                text: 'Sorry, I encountered an error connecting to the expert system. Please ensure the backend is running and try again.'
            };
            setMessages(prev => [...prev, errorMsg]);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <div className="home-container">
            {/* Hero Section */}
            <section className="hero-section">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="hero-content"
                >
                    <h1 className="hero-title">Your Smart Farming Assistant</h1>
                    <p className="hero-subtitle">Ask questions, upload crop photos, or use voice in your language.</p>
                </motion.div>
            </section>

            {/* Main Chat / Search Card */}
            <section className="chat-section">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="chat-card"
                >
                    <div className="chat-messages-area">
                        {messages.map((msg) => (
                            <motion.div
                                key={msg.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className={`message-wrapper ${msg.sender === 'user' ? 'message-user' : 'message-ai'}`}
                            >
                                {msg.sender === 'ai' && (
                                    <div className="avatar-icon ai-avatar">
                                        <Bot size={20} />
                                    </div>
                                )}
                                <div className="message-bubble">
                                    {msg.image && (
                                        <div className="message-image-preview">
                                            <img src={msg.image} alt="Uploaded crop" />
                                        </div>
                                    )}
                                    {msg.text && <p>{msg.text}</p>}
                                    {msg.diagnosis && (
                                        <div className="diagnosis-tag">
                                            <Leaf size={14} />
                                            <span>Diagnosis: {msg.diagnosis}</span>
                                        </div>
                                    )}
                                </div>
                                {msg.sender === 'user' && (
                                    <div className="avatar-icon user-avatar">
                                        <User size={20} />
                                    </div>
                                )}
                            </motion.div>
                        ))}

                        {isTyping && (
                            <div className="message-wrapper message-ai">
                                <div className="avatar-icon ai-avatar">
                                    <Bot size={20} />
                                </div>
                                <div className="message-bubble typing-indicator">
                                    <span></span><span></span><span></span>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <form className="chat-input-area" onSubmit={handleSendMessage}>
                        {imagePreview && (
                            <div className="input-image-preview">
                                <img src={imagePreview} alt="Preview" />
                                <button type="button" className="remove-img-btn" onClick={() => {setSelectedImage(null); setImagePreview(null);}}>×</button>
                            </div>
                        )}
                        <div className="input-wrapper">
                            <span className="lang-label">EN</span>
                            <input
                                type="text"
                                placeholder="Ask about crops, soil, pests..."
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                className="chat-input"
                            />
                            <div className="input-actions">
                                <button type="button" className="action-btn" title="Voice Input">
                                    <Mic size={20} />
                                </button>
                                <button type="button" className="action-btn" title="Upload Image" onClick={handleImageClick}>
                                    <ImageIcon size={20} />
                                </button>
                                <input 
                                    type="file" 
                                    ref={fileInputRef} 
                                    style={{ display: 'none' }} 
                                    accept="image/*"
                                    onChange={handleImageChange}
                                />
                            </div>
                        </div>
                        <button type="submit" className="send-btn" disabled={!inputValue.trim() && !selectedImage}>
                            <Send size={20} />
                        </button>
                    </form>
                </motion.div>
            </section>

            {/* Quick Action Cards */}
            <section className="quick-actions-section">
                <div className="quick-actions-grid">
                    {quickActions.map((action, index) => (
                        <motion.div
                            key={action.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, delay: 0.3 + (index * 0.1) }}
                            className="action-card"
                        >
                            <div className="action-icon-wrapper">
                                {action.icon}
                            </div>
                            <h3 className="action-card-title">{action.title}</h3>
                            <p className="action-card-desc">{action.desc}</p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* Floating Mic Button */}
            <button className="floating-mic-btn pulse-animation" title="Tap to speak">
                <Mic size={28} />
            </button>
        </div>
    );
};

export default Home;
