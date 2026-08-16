import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import * as signalR from '@microsoft/signalr';
import { useAuth } from '@/lib/AuthContext';
import { API_BASE } from '@/api/posApi';
import { Button } from '@/components/ui/button';

export default function GlobalChatWidget() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [connection, setConnection] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const [chatName, setChatName] = useState(user ? user.full_name : '');
  const [isNameSet, setIsNameSet] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  // Connect to SignalR
  useEffect(() => {
    // Only connect if the chat is opened to save resources
    if (!isOpen || connection) return;

    const newConnection = new signalR.HubConnectionBuilder()
      .withUrl(`${API_BASE}/chathub`)
      .withAutomaticReconnect()
      .build();

    newConnection.on('ReceiveMessage', (sender, message, time) => {
      setMessages(prev => [...prev, { sender, message, time, id: Date.now() + Math.random() }]);
    });

    newConnection.start()
      .then(() => setConnection(newConnection))
      .catch(err => console.error('SignalR Connection Error: ', err));

    return () => {
      newConnection.stop();
      setConnection(null);
    };
  }, [isOpen]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageInput.trim() || !connection || connection.state !== 'Connected') return;

    const senderName = chatName;
    try {
      await connection.invoke('SendMessage', senderName, messageInput.trim());
      setMessageInput('');
    } catch (err) {
      console.error('Failed to send message: ', err);
    }
  };

  const handleSetName = (e) => {
    e.preventDefault();
    if (chatName.trim()) {
      setIsNameSet(true);
    }
  };

  const canChat = isNameSet;
  const currentName = chatName;

  return (
    <>
      {/* Floating Chat Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-6 right-6 z-50 p-4 rounded-full bg-primary text-primary-foreground shadow-2xl flex items-center justify-center hover:bg-primary/90 transition-colors"
          >
            <MessageCircle className="w-6 h-6" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className="fixed bottom-6 right-6 z-50 w-80 sm:w-96 max-w-[calc(100vw-3rem)] h-[500px] max-h-[calc(100vh-6rem)] bg-card border border-border rounded-2xl shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 bg-primary text-primary-foreground flex items-center justify-between shadow-md z-10">
              <div className="flex items-center gap-2">
                <MessageCircle className="w-5 h-5" />
                <h3 className="font-heading font-semibold tracking-tight">Community Chat</h3>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="text-primary-foreground/70 hover:text-primary-foreground transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content area */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 bg-muted/30">
              {!canChat ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                    <User className="w-8 h-8 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold">Join the conversation</h4>
                    <p className="text-sm text-muted-foreground mt-1">Please enter your name to start chatting.</p>
                  </div>
                  <form onSubmit={handleSetName} className="w-full max-w-[200px] flex flex-col gap-2 mt-2">
                    <input
                      type="text"
                      placeholder="Your name..."
                      value={chatName}
                      onChange={e => setChatName(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                      required
                    />
                    <Button type="submit" size="sm" className="w-full">
                      Start Chatting
                    </Button>
                  </form>
                </div>
              ) : (
                <>
                  {messages.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-muted-foreground text-sm text-center px-4">
                      No messages yet. Be the first to say hello!
                    </div>
                  ) : (
                    messages.map((msg) => {
                      const isMe = msg.sender === currentName;
                      return (
                        <div key={msg.id} className={`flex flex-col max-w-[85%] ${isMe ? 'self-end' : 'self-start'}`}>
                          {!isMe && <span className="text-[10px] text-muted-foreground ml-1 mb-0.5">{msg.sender}</span>}
                          <div 
                            className={`px-3 py-2 rounded-2xl text-sm ${
                              isMe 
                                ? 'bg-primary text-primary-foreground rounded-br-sm' 
                                : 'bg-card border border-border text-foreground rounded-bl-sm shadow-sm'
                            }`}
                          >
                            {msg.message}
                          </div>
                          <span className={`text-[9px] text-muted-foreground mt-0.5 ${isMe ? 'text-right mr-1' : 'ml-1'}`}>
                            {msg.time}
                          </span>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {/* Input area */}
            {canChat && (
              <div className="p-3 bg-card border-t border-border">
                <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Type a message..."
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    className="flex-1 px-3 py-2 text-sm bg-muted/50 border border-border rounded-full focus:outline-none focus:ring-2 focus:ring-primary focus:bg-background transition-colors"
                  />
                  <button
                    type="submit"
                    disabled={!messageInput.trim() || !connection || connection.state !== 'Connected'}
                    className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    <Send className="w-4 h-4 ml-0.5" />
                  </button>
                </form>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
