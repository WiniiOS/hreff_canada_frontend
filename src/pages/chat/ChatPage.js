import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { chatAPI, matchAPI } from '../../api';
import { useAuth } from '../../contexts/AuthContext';
import '../../styles/components.css';

const ChatPage = () => {
  const { matchId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [socket, setSocket] = useState(null);
  
  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);

  useEffect(() => {
    if (matchId) {
      loadConversation();
    }
  }, [matchId]);

  useEffect(() => {
    if (user && matchId) {
      setupWebSocket();
      return () => {
        if (socket) {
          socket.close();
        }
      };
    }
  }, [user, matchId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const setupWebSocket = () => {
    const token = localStorage.getItem('access_token');
    const ws = chatAPI.connectWebSocket(token);
    
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      
      switch (data.type) {
        case 'new_message':
          setMessages(prev => [...prev, data.message]);
          break;
        case 'message_read':
          // Marquer message comme lu
          break;
        case 'user_typing':
          // Gérer typing indicator
          break;
      }
    };
    
    setSocket(ws);
  };

  const loadConversation = async () => {
    setLoading(true);
    try {
      // Charger les messages
      const messagesData = await chatAPI.getMessages(matchId);
      setMessages(messagesData.data);
      
      // Charger info match
      const matches = await matchAPI.getMatches();
      const currentMatch = matches.find(m => m.id === matchId);
      setMatch(currentMatch);
      
      // Rejoindre la room chat
      if (socket) {
        socket.send(JSON.stringify({
          type: 'join_chat',
          matchId
        }));
      }
    } catch (error) {
      console.error('Erreur chargement conversation:', error);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || sending) return;
    
    setSending(true);
    try {
      const message = await chatAPI.sendMessage(matchId, newMessage.trim());
      setMessages(prev => [...prev, message]);
      setNewMessage('');
      
      // Envoyer via WebSocket
      if (socket) {
        socket.send(JSON.stringify({
          type: 'send_message',
          matchId,
          content: message.content
        }));
      }
    } catch (error) {
      console.error('Erreur envoi message:', error);
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const unlockPersonalInfo = async () => {
    if (!match || match.personalInfoUnlocked) return;
    
    try {
      const result = await matchAPI.unlockPersonalInfo(matchId);
      if (result.success) {
        setMatch(prev => ({ ...prev, personalInfoUnlocked: true }));
        alert('Informations personnelles débloquées !');
      }
    } catch (error) {
      console.error('Erreur déblocage:', error);
    }
  };

  const unlockPhoneNumber = async () => {
    if (!match || !match.personalInfoUnlocked || match.phoneNumberUnlocked) return;
    
    try {
      const result = await matchAPI.unlockPhoneNumber(matchId);
      if (result.success) {
        setMatch(prev => ({ ...prev, phoneNumberUnlocked: true }));
        alert(`Numéro de téléphone débloqué : ${result.phoneNumber}`);
      }
    } catch (error) {
      console.error('Erreur déblocage téléphone:', error);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!match) {
    return (
      <div className="error-container">
        <h2>Conversation non trouvée</h2>
        <button onClick={() => navigate('/matches')} className="btn btn-primary">
          Retour aux matches
        </button>
      </div>
    );
  }

  return (
    <div className="chat-page">
      <div className="chat-container">
        {/* En-tête */}
        <div className="chat-header">
          <button 
            onClick={() => navigate('/matches')}
            className="btn-back"
          >
            ← Retour
          </button>
          
          <div className="chat-partner-info">
            <div className="partner-avatar">
              {match.user?.username?.charAt(0).toUpperCase() || '?'}
            </div>
            <div className="partner-details">
              <h3>{match.user?.username || 'Utilisateur'}</h3>
              <p className="partner-type">
                {match.user?.userType === 'PRINCIPAL' 
                  ? 'Requérant Principal' 
                  : 'Requérant Secondaire'}
              </p>
            </div>
          </div>
          
          <div className="chat-actions">
            {!match.personalInfoUnlocked && (
              <button 
                onClick={unlockPersonalInfo}
                className="btn btn-outline btn-sm"
                title="Débloquer infos personnelles (1000 ❤️)"
              >
                🔓 Infos
              </button>
            )}
            
            {match.personalInfoUnlocked && !match.phoneNumberUnlocked && (
              <button 
                onClick={unlockPhoneNumber}
                className="btn btn-outline btn-sm"
                title="Débloquer numéro téléphone (1500 ❤️)"
              >
                📞 Téléphone
              </button>
            )}
          </div>
        </div>

        {/* Messages */}
        <div className="messages-container" ref={chatContainerRef}>
          {messages.length === 0 ? (
            <div className="empty-chat">
              <div className="empty-chat-icon">💬</div>
              <h3>Commencez la conversation</h3>
              <p>Envoyez le premier message à {match.user?.username}</p>
            </div>
          ) : (
            <div className="messages-list">
              {messages.map((message) => (
                <div 
                  key={message.id}
                  className={`message ${message.senderId === user?.id ? 'message-sent' : 'message-received'}`}
                >
                  <div className="message-content">
                    {message.content}
                  </div>
                  <div className="message-time">
                    {new Date(message.createdAt).toLocaleTimeString([], { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Zone de saisie */}
        <div className="message-input-container">
          <div className="message-input-wrapper">
            <textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Écrivez votre message..."
              className="message-input"
              rows="1"
              disabled={sending}
            />
            <button
              onClick={sendMessage}
              disabled={!newMessage.trim() || sending}
              className="btn-send"
            >
              {sending ? '...' : '➤'}
            </button>
          </div>
          <div className="message-hint">
            Appuyez sur Entrée pour envoyer, Maj+Entrée pour sauter une ligne
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;