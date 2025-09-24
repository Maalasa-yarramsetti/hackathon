import React, { useState, useRef, useEffect } from 'react';
import { FaCommentDots, FaPaperPlane } from 'react-icons/fa';
import './Chatbot.css';

const Chatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { from: 'bot', text: 'Hello! How can I assist you with your trip to Sikkim\'s monasteries today?' }
    ]);
    const [input, setInput] = useState('');
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }

    useEffect(scrollToBottom, [messages]);

    const handleSend = () => {
        if (input.trim() === '') return;
        
        const newMessages = [...messages, { from: 'user', text: input }];
        setMessages(newMessages);
        setInput('');

        // Mock bot response
        setTimeout(() => {
            setMessages(prev => [...prev, { from: 'bot', text: 'Thank you for your message. An AI response will be generated here.' }]);
        }, 1000);
    };

    return (
        <div className="chatbot-container">
            {isOpen && (
                <div className="chat-window">
                    <div className="chat-header">
                        <h3>Monastery360 Assistant</h3>
                    </div>
                    <div className="chat-messages">
                        {messages.map((msg, index) => (
                            <div key={index} className={`message ${msg.from}`}>
                                {msg.text}
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                    </div>
                    <div className="chat-input">
                        <input 
                            type="text" 
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                            placeholder="Ask me anything..." 
                        />
                        <button onClick={handleSend}><FaPaperPlane /></button>
                    </div>
                </div>
            )}
            <button className="chatbot-toggle" onClick={() => setIsOpen(!isOpen)}>
                <FaCommentDots />
            </button>
        </div>
    );
};

export default Chatbot;