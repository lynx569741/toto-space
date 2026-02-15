import React, { useState, useEffect, createContext, useContext } from 'react';
import ReactDOM from 'react-dom/client';
import axios from 'axios';
import io from 'socket.io-client';
import { 
  Sun, Moon, Menu, X, LogOut, User, Settings, 
  MessageSquare, Image, Code, FileText, Upload, Download, Share2,
  Play, Users, Trophy, Send, Plus, Folder, Search,
  FileImage, FileVideo, FileAudio, File as FileIcon, Sparkles
} from 'lucide-react';
import './index.css';
import './custom.css';

// Configuration
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

// Contextes
const AuthContext = createContext();
const ThemeContext = createContext();
const LanguageContext = createContext();

// Traductions
const translations = {
  fr: {
    welcome: 'Bienvenue sur Toto Space',
    login: 'Connexion',
    register: 'Inscription',
    logout: 'Déconnexion',
    email: 'Email',
    password: 'Mot de passe',
    username: 'Nom d\'utilisateur',
    ai: 'Intelligence Artificielle',
    cloud: 'Cloud Storage',
    converter: 'Convertisseur',
    uno: 'UNO en ligne',
    chat: 'Chat',
    imageGen: 'Génération d\'images',
    codeAssist: 'Assistant de code',
    docAnalysis: 'Analyse de documents',
    myFiles: 'Mes fichiers',
    upload: 'Téléverser',
    download: 'Télécharger',
    share: 'Partager',
    convert: 'Convertir',
    createGame: 'Créer une partie',
    joinGame: 'Rejoindre',
    leaderboard: 'Classement',
    play: 'Jouer',
    send: 'Envoyer',
    cancel: 'Annuler',
    save: 'Enregistrer',
    delete: 'Supprimer',
    search: 'Rechercher',
  },
  en: {
    welcome: 'Welcome to Toto Space',
    login: 'Login',
    register: 'Sign Up',
    logout: 'Logout',
    email: 'Email',
    password: 'Password',
    username: 'Username',
    ai: 'Artificial Intelligence',
    cloud: 'Cloud Storage',
    converter: 'Converter',
    uno: 'UNO Online',
    chat: 'Chat',
    imageGen: 'Image Generation',
    codeAssist: 'Code Assistant',
    docAnalysis: 'Document Analysis',
    myFiles: 'My Files',
    upload: 'Upload',
    download: 'Download',
    share: 'Share',
    convert: 'Convert',
    createGame: 'Create Game',
    joinGame: 'Join',
    leaderboard: 'Leaderboard',
    play: 'Play',
    send: 'Send',
    cancel: 'Cancel',
    save: 'Save',
    delete: 'Delete',
    search: 'Search',
  }
};

// Hook de traduction
const useTranslation = () => {
  const { language } = useContext(LanguageContext);
  return (key) => translations[language][key] || key;
};

// Provider Auth
const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      verifyToken();
    } else {
      setLoading(false);
    }
  }, [token]);

  const verifyToken = async () => {
    try {
      const res = await axios.get(`${API_URL}/auth/verify`);
      setUser(res.data.user);
    } catch (error) {
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const res = await axios.post(`${API_URL}/auth/login`, { email, password });
    setToken(res.data.token);
    setUser(res.data.user);
    localStorage.setItem('token', res.data.token);
    axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
  };

  const register = async (userData) => {
    const res = await axios.post(`${API_URL}/auth/register`, userData);
    setToken(res.data.token);
    setUser(res.data.user);
    localStorage.setItem('token', res.data.token);
    axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

// Provider Theme
const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// Provider Language
const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(localStorage.getItem('language') || 'fr');

  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'fr' ? 'en' : 'fr');
  };

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

// Composant Login
const LoginPage = () => {
  const { login, register } = useContext(AuthContext);
  const t = useTranslation();
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    username: '',
    firstName: '',
    lastName: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      if (isLogin) {
        await login(formData.email, formData.password);
      } else {
        await register(formData);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Une erreur est survenue');
      setLoading(false);
    }
  };

  return (
    <div className="hero">
      <div className="login-card fade-in">
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h1 className="logo" style={{ fontSize: '42px', marginBottom: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
            <Sparkles size={38} />
            Toto Space
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '16px', fontWeight: '500' }}>
            {isLogin ? t('welcome') : 'Créez votre compte'}
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {!isLogin && (
            <>
              <input
                className="input"
                type="text"
                placeholder={t('username')}
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                required
                disabled={loading}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <input
                  className="input"
                  type="text"
                  placeholder="Prénom"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  disabled={loading}
                />
                <input
                  className="input"
                  type="text"
                  placeholder="Nom"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  disabled={loading}
                />
              </div>
            </>
          )}
          
          <input
            className="input"
            type="email"
            placeholder={t('email')}
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
            disabled={loading}
          />
          
          <input
            className="input"
            type="password"
            placeholder={t('password')}
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            required
            disabled={loading}
          />

          {error && (
            <div style={{ padding: '14px', background: 'var(--error-color)', color: 'white', borderRadius: '12px', fontSize: '14px', fontWeight: '500' }}>
              {error}
            </div>
          )}

          <button className="btn btn-primary" type="submit" style={{ width: '100%', padding: '16px', fontSize: '16px' }} disabled={loading}>
            {loading ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }} />
                Chargement...
              </div>
            ) : (
              isLogin ? t('login') : t('register')
            )}
          </button>
        </form>

        <p style={{ marginTop: '32px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '14px' }}>
          {isLogin ? 'Pas encore de compte ?' : 'Déjà un compte ?'}
          <button 
            onClick={() => setIsLogin(!isLogin)}
            disabled={loading}
            style={{ marginLeft: '8px', color: 'var(--accent-color)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: '600', fontSize: '14px' }}
          >
            {isLogin ? 'S\'inscrire' : 'Se connecter'}
          </button>
        </p>
      </div>
    </div>
  );
};

// Composant Navbar
const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { theme, toggleTheme } = useContext(ThemeContext);
  const { language, toggleLanguage } = useContext(LanguageContext);
  const t = useTranslation();

  return (
    <nav style={{ 
      background: 'var(--bg-card)', 
      borderBottom: '1px solid var(--border-color)', 
      padding: '20px 0',
      position: 'sticky',
      top: 0,
      zIndex: 100
    }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Sparkles size={28} style={{ color: 'var(--accent-color)' }} />
          <h2 className="logo" style={{ fontSize: '26px', margin: 0 }}>Toto Space</h2>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button onClick={toggleTheme} className="btn btn-secondary" title={theme === 'dark' ? 'Mode clair' : 'Mode sombre'}>
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          
          <button onClick={toggleLanguage} className="btn btn-secondary" title="Changer la langue">
            {language.toUpperCase()}
          </button>
          
          <button onClick={logout} className="btn btn-danger" title={t('logout')}>
            <LogOut size={18} />
            <span style={{ display: 'none', '@media (min-width: 768px)': { display: 'inline' } }}>
              {t('logout')}
            </span>
          </button>
        </div>
      </div>
    </nav>
  );
};

// Composant Dashboard avec navigation
const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('ai');
  const t = useTranslation();

  const tabs = [
    { id: 'ai', label: t('ai'), icon: MessageSquare, gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
    { id: 'cloud', label: t('cloud'), icon: Upload, gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' },
    { id: 'converter', label: t('converter'), icon: FileText, gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' },
    { id: 'uno', label: t('uno'), icon: Play, gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' }
  ];

  return (
    <div>
      <Navbar />
      
      <div className="container" style={{ paddingTop: '40px', paddingBottom: '40px' }}>
        {/* Onglets */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '20px',
          marginBottom: '40px'
        }}>
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`btn tab-button ${isActive ? 'active' : ''}`}
                style={{
                  background: isActive ? tab.gradient : 'var(--bg-secondary)',
                  color: isActive ? 'white' : 'var(--text-primary)',
                  justifyContent: 'center',
                  padding: '20px',
                  flexDirection: 'column',
                  gap: '12px',
                  minHeight: '120px'
                }}
              >
                <Icon size={28} />
                <span style={{ fontSize: '15px', fontWeight: '600' }}>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Contenu */}
        <div className="fade-in">
          {activeTab === 'ai' && <AISection />}
          {activeTab === 'cloud' && <CloudSection />}
          {activeTab === 'converter' && <ConverterSection />}
          {activeTab === 'uno' && <UNOSection />}
        </div>
      </div>
    </div>
  );
};

// Section AI - Améliorée avec typing indicator et smooth scrolling
const AISection = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [aiMode, setAiMode] = useState('chat');
  const [conversationId, setConversationId] = useState(null);
  const messagesEndRef = React.useRef(null);
  const t = useTranslation();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  React.useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = { role: 'user', content: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const res = await axios.post(`${API_URL}/ai/chat`, {
        message: input,
        conversationId: conversationId
      });

      if (!conversationId && res.data.conversationId) {
        setConversationId(res.data.conversationId);
      }

      setMessages(prev => [...prev, {
        role: 'assistant',
        content: res.data.message,
        timestamp: new Date()
      }]);
    } catch (error) {
      console.error('Erreur AI:', error);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: '❌ Erreur : ' + (error.response?.data?.message || 'Vérifiez que votre clé API Anthropic est configurée dans le backend.'),
        timestamp: new Date(),
        isError: true
      }]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
    setConversationId(null);
  };

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '28px', fontWeight: 'bold', margin: 0 }}>
          {t('ai')}
        </h2>
        {messages.length > 0 && (
          <button onClick={clearChat} className="btn btn-secondary" style={{ fontSize: '14px' }}>
            Nouvelle conversation
          </button>
        )}
      </div>

      <div style={{ marginBottom: '24px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
        {['chat', 'image', 'code', 'document'].map(mode => (
          <button
            key={mode}
            onClick={() => setAiMode(mode)}
            className={`badge ${aiMode === mode ? 'badge-primary' : 'badge-secondary'}`}
            style={{ cursor: 'pointer', padding: '10px 20px', fontSize: '14px' }}
          >
            {mode === 'chat' && <MessageSquare size={16} style={{ marginRight: '8px', display: 'inline' }} />}
            {mode === 'image' && <Image size={16} style={{ marginRight: '8px', display: 'inline' }} />}
            {mode === 'code' && <Code size={16} style={{ marginRight: '8px', display: 'inline' }} />}
            {mode === 'document' && <FileText size={16} style={{ marginRight: '8px', display: 'inline' }} />}
            {t(mode === 'chat' ? 'chat' : mode === 'image' ? 'imageGen' : mode === 'code' ? 'codeAssist' : 'docAnalysis')}
          </button>
        ))}
      </div>

      <div style={{
        height: '550px',
        overflowY: 'auto',
        border: '2px solid var(--border-color)',
        borderRadius: '16px',
        padding: '20px',
        marginBottom: '20px',
        background: 'var(--bg-primary)'
      }}>
        {messages.length === 0 ? (
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-tertiary)', textAlign: 'center' }}>
            <Sparkles size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
            <p style={{ fontSize: '18px', fontWeight: '600' }}>Commencez une conversation avec l'IA</p>
            <p style={{ fontSize: '14px', marginTop: '8px' }}>Posez n'importe quelle question !</p>
          </div>
        ) : (
          <>
            {messages.map((msg, idx) => (
              <div key={idx} className="fade-in" style={{
                marginBottom: '20px',
                padding: '16px 20px',
                borderRadius: msg.role === 'user' ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
                background: msg.role === 'user' ? 'var(--gradient-secondary)' : 'var(--bg-card)',
                color: msg.role === 'user' ? 'white' : 'var(--text-primary)',
                maxWidth: '85%',
                marginLeft: msg.role === 'user' ? 'auto' : '0',
                border: msg.role === 'assistant' ? '1px solid var(--border-color)' : 'none',
                boxShadow: msg.role === 'user' ? '0 4px 12px var(--accent-glow)' : 'none',
                opacity: msg.isError ? 0.8 : 1
              }}>
                <div style={{ fontSize: '12px', fontWeight: '700', marginBottom: '8px', opacity: 0.9, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  {msg.role === 'user' ? '👤 Vous' : '🤖 Assistant IA'}
                </div>
                <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6', fontSize: '15px' }}>
                  {msg.content}
                </div>
                <div style={{ fontSize: '11px', marginTop: '8px', opacity: 0.6 }}>
                  {msg.timestamp?.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            ))}
            {loading && (
              <div className="fade-in" style={{ 
                padding: '16px 20px',
                borderRadius: '20px 20px 20px 4px',
                background: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                maxWidth: '85%',
                marginBottom: '20px'
              }}>
                <div style={{ fontSize: '12px', fontWeight: '700', marginBottom: '8px', opacity: 0.9, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  🤖 Assistant IA
                </div>
                <div className="typing-indicator">
                  <div className="typing-dot"></div>
                  <div className="typing-dot"></div>
                  <div className="typing-dot"></div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
        <textarea
          className="input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              sendMessage();
            }
          }}
          placeholder="Tapez votre message... (Shift+Enter pour nouvelle ligne)"
          disabled={loading}
          rows={2}
          style={{ resize: 'none', fontFamily: 'inherit' }}
        />
        <button 
          className="btn btn-primary"
          onClick={sendMessage}
          disabled={loading || !input.trim()}
          style={{ minWidth: '60px', height: '60px' }}
        >
          <Send size={20} />
        </button>
      </div>
    </div>
  );
};

// Section Cloud - Améliorée avec suppression et aperçu
const CloudSection = () => {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [stats, setStats] = useState(null);
  const t = useTranslation();

  const loadFiles = async () => {
    try {
      const res = await axios.get(`${API_URL}/cloud/files`);
      setFiles(res.data.files);
    } catch (error) {
      console.error('Erreur chargement fichiers:', error);
    }
  };

  const loadStats = async () => {
    try {
      const res = await axios.get(`${API_URL}/cloud/stats`);
      setStats(res.data);
    } catch (error) {
      console.error('Erreur stats:', error);
    }
  };

  useEffect(() => {
    loadFiles();
    loadStats();
  }, []);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    setUploadProgress(0);

    try {
      await axios.post(`${API_URL}/cloud/upload`, formData, {
        onUploadProgress: (progressEvent) => {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(progress);
        }
      });
      loadFiles();
      loadStats();
      setUploadProgress(0);
    } catch (error) {
      console.error('Erreur upload:', error);
      alert(error.response?.data?.error || 'Erreur lors de l\'upload');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteFile = async (fileId, fileName) => {
    if (!window.confirm(`Êtes-vous sûr de vouloir supprimer "${fileName}" ?`)) {
      return;
    }

    try {
      await axios.delete(`${API_URL}/cloud/files/${fileId}`);
      loadFiles();
      loadStats();
      alert('✅ Fichier supprimé avec succès !');
    } catch (error) {
      console.error('Erreur suppression:', error);
      alert('❌ Erreur lors de la suppression');
    }
  };

  const handleDownloadFile = async (fileId, fileName) => {
    try {
      const res = await axios.get(`${API_URL}/cloud/download/${fileId}`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Erreur téléchargement:', error);
      alert('Erreur lors du téléchargement');
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'image': return <FileImage size={32} style={{ color: 'var(--accent-color)' }} />;
      case 'video': return <FileVideo size={32} style={{ color: '#f59e0b' }} />;
      case 'audio': return <FileAudio size={32} style={{ color: '#10b981' }} />;
      default: return <FileIcon size={32} style={{ color: 'var(--text-secondary)' }} />;
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / 1024 / 1024).toFixed(2) + ' MB';
  };

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '28px', fontWeight: 'bold', margin: 0, marginBottom: '8px' }}>
            {t('cloud')}
          </h2>
          {stats && (
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', margin: 0 }}>
              {formatFileSize(stats.storage.used)} / {formatFileSize(stats.storage.limit)} utilisés ({stats.storage.percentage}%)
            </p>
          )}
        </div>
        
        <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
          <Upload size={20} />
          {t('upload')}
          <input
            type="file"
            style={{ display: 'none' }}
            onChange={handleFileUpload}
            disabled={uploading}
          />
        </label>
      </div>

      {uploading && (
        <div className="fade-in" style={{ padding: '20px', background: 'var(--bg-tertiary)', borderRadius: '12px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontWeight: '600' }}>Upload en cours...</span>
            <span style={{ fontWeight: '700', color: 'var(--accent-color)' }}>{uploadProgress}%</span>
          </div>
          <div style={{ width: '100%', height: '8px', background: 'var(--bg-secondary)', borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{ 
              width: `${uploadProgress}%`, 
              height: '100%', 
              background: 'var(--gradient-secondary)', 
              transition: 'width 0.3s ease',
              borderRadius: '4px'
            }} />
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '20px' }}>
        {files.map(file => (
          <div key={file._id} className="card file-card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', marginBottom: '16px' }}>
              {getCategoryIcon(file.category)}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ 
                  fontSize: '15px', 
                  fontWeight: '600', 
                  overflow: 'hidden', 
                  textOverflow: 'ellipsis', 
                  whiteSpace: 'nowrap',
                  marginBottom: '4px'
                }} title={file.originalName}>
                  {file.originalName}
                </div>
                <div style={{ fontSize: '13px', color: 'var(--text-tertiary)' }}>
                  {formatFileSize(file.size)}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', marginTop: '4px' }}>
                  {new Date(file.uploadedAt).toLocaleDateString('fr-FR')}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button 
                onClick={() => handleDownloadFile(file._id, file.originalName)}
                className="btn btn-secondary" 
                style={{ flex: 1, fontSize: '13px', padding: '10px' }}
                title="Télécharger"
              >
                <Download size={16} />
              </button>
              <button 
                className="btn btn-secondary" 
                style={{ flex: 1, fontSize: '13px', padding: '10px' }}
                title="Partager"
              >
                <Share2 size={16} />
              </button>
              <button 
                onClick={() => handleDeleteFile(file._id, file.originalName)}
                className="btn btn-danger" 
                style={{ fontSize: '13px', padding: '10px' }}
                title="Supprimer"
              >
                ❌
              </button>
            </div>
          </div>
        ))}
      </div>

      {files.length === 0 && !uploading && (
        <div className="upload-zone" onClick={() => document.querySelector('input[type="file"]').click()}>
          <Upload size={48} style={{ opacity: 0.5, marginBottom: '16px' }} />
          <p style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>
            Aucun fichier
          </p>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
            Cliquez ici ou sur le bouton "Upload" pour ajouter des fichiers
          </p>
        </div>
      )}
    </div>
  );
};

// Section Converter - Complète avec tous les formats
const ConverterSection = () => {
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [convertType, setConvertType] = useState('image');
  const [format, setFormat] = useState('png');
  const [converting, setConverting] = useState(false);
  const [result, setResult] = useState(null);
  const t = useTranslation();

  const formats = {
    image: {
      label: '🖼️ Images',
      input: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'tiff'],
      output: ['png', 'jpg', 'webp', 'avif', 'gif']
    },
    video: {
      label: '🎥 Vidéos',
      input: ['mp4', 'avi', 'mov', 'mkv', 'webm', 'flv'],
      output: ['mp4', 'webm', 'avi', 'gif']
    },
    audio: {
      label: '🎵 Audio',
      input: ['mp3', 'wav', 'ogg', 'flac', 'm4a', 'aac'],
      output: ['mp3', 'wav', 'ogg', 'flac']
    },
    document: {
      label: '📄 Documents',
      input: ['pdf', 'docx', 'txt', 'md', 'html'],
      output: ['pdf', 'txt', 'html', 'md']
    }
  };

  useEffect(() => {
    if (file) {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => setFilePreview(reader.result);
        reader.readAsDataURL(file);
      } else {
        setFilePreview(null);
      }
    }
  }, [file]);

  const handleConvert = async () => {
    if (!file) {
      alert('Veuillez sélectionner un fichier');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('format', format);

    if (convertType === 'image') {
      formData.append('quality', '90');
    }

    setConverting(true);
    setResult(null);

    try {
      const endpoint = `${API_URL}/converter/${convertType}`;
      const res = await axios.post(endpoint, formData);
      setResult(res.data);
    } catch (error) {
      console.error('Erreur conversion:', error);
      alert(error.response?.data?.message || 'Erreur lors de la conversion');
    } finally {
      setConverting(false);
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setResult(null);
    }
  };

  return (
    <div className="card">
      <h2 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '24px' }}>
        {t('converter')}
      </h2>

      {/* Sélection du type */}
      <div style={{ marginBottom: '24px' }}>
        <label style={{ display: 'block', marginBottom: '12px', fontWeight: '600', fontSize: '15px' }}>
          Type de fichier
        </label>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px' }}>
          {Object.entries(formats).map(([key, data]) => (
            <button
              key={key}
              onClick={() => {
                setConvertType(key);
                setFormat(data.output[0]);
                setFile(null);
                setResult(null);
              }}
              className={`btn ${convertType === key ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '16px', fontSize: '14px' }}
            >
              {data.label}
            </button>
          ))}
        </div>
      </div>

      {/* Upload */}
      <div style={{ marginBottom: '24px' }}>
        <label className="btn btn-secondary upload-zone" style={{ 
          cursor: 'pointer', 
          width: '100%', 
          justifyContent: 'center',
          minHeight: '120px',
          flexDirection: 'column'
        }}>
          <Upload size={32} style={{ marginBottom: '12px' }} />
          <span style={{ fontWeight: '600', fontSize: '15px' }}>
            {file ? file.name : 'Sélectionner un fichier'}
          </span>
          {file && (
            <span style={{ fontSize: '13px', color: 'var(--text-tertiary)', marginTop: '8px' }}>
              {(file.size / 1024 / 1024).toFixed(2)} MB
            </span>
          )}
          <input
            type="file"
            style={{ display: 'none' }}
            onChange={handleFileChange}
            accept={formats[convertType].input.map(f => `.${f}`).join(',')}
          />
        </label>
      </div>

      {/* Aperçu image */}
      {filePreview && (
        <div className="fade-in" style={{ marginBottom: '24px', textAlign: 'center' }}>
          <img 
            src={filePreview} 
            alt="Aperçu" 
            style={{ 
              maxWidth: '100%', 
              maxHeight: '300px', 
              borderRadius: '12px',
              border: '2px solid var(--border-color)'
            }} 
          />
        </div>
      )}

      {/* Sélection format de sortie */}
      <div style={{ marginBottom: '24px' }}>
        <label style={{ display: 'block', marginBottom: '12px', fontWeight: '600', fontSize: '15px' }}>
          Format de sortie
        </label>
        <select
          className="input"
          value={format}
          onChange={(e) => setFormat(e.target.value)}
          style={{ cursor: 'pointer', padding: '14px' }}
        >
          {formats[convertType].output.map(fmt => (
            <option key={fmt} value={fmt}>
              {fmt.toUpperCase()}
            </option>
          ))}
        </select>
      </div>

      <button
        className="btn btn-primary"
        onClick={handleConvert}
        disabled={!file || converting}
        style={{ width: '100%', justifyContent: 'center', padding: '16px', fontSize: '16px' }}
      >
        {converting ? (
          <>
            <div className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }} />
            Conversion en cours...
          </>
        ) : (
          <>
            <Sparkles size={20} />
            {t('convert')} vers {format.toUpperCase()}
          </>
        )}
      </button>

      {/* Résultat */}
      {result && (
        <div className="fade-in" style={{ 
          marginTop: '24px', 
          padding: '24px', 
          background: 'var(--bg-tertiary)', 
          borderRadius: '16px',
          border: '2px solid var(--accent-color)'
        }}>
          <p style={{ marginBottom: '16px', fontWeight: '700', fontSize: '16px', color: 'var(--success-color)' }}>
            ✅ Conversion réussie !
          </p>
          
          {result.data && convertType === 'image' && (
            <div style={{ marginBottom: '16px' }}>
              <img 
                src={result.data} 
                alt="Résultat" 
                style={{ 
                  maxWidth: '100%', 
                  borderRadius: '12px',
                  border: '2px solid var(--border-color)'
                }} 
              />
            </div>
          )}
          
          {result.content && (
            <div style={{ 
              marginBottom: '16px',
              padding: '16px',
              background: 'var(--bg-secondary)',
              borderRadius: '8px',
              maxHeight: '200px',
              overflowY: 'auto',
              fontSize: '14px',
              fontFamily: 'monospace'
            }}>
              {result.content}
            </div>
          )}

          {result.note && (
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              💡 {result.note}
            </p>
          )}
          
          {result.data && (
            <a
              href={result.data}
              download={`converted.${result.format}`}
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center' }}
            >
              <Download size={20} />
              Télécharger {result.format.toUpperCase()}
            </a>
          )}
        </div>
      )}
    </div>
  );
};

// Section UNO
const UNOSection = () => {
  const [view, setView] = useState('menu');
  const [socket, setSocket] = useState(null);
  const [gameId, setGameId] = useState('');
  const { user } = useContext(AuthContext);
  const t = useTranslation();

  useEffect(() => {
    const newSocket = io(SOCKET_URL);
    setSocket(newSocket);

    return () => newSocket.close();
  }, []);

  const createGame = () => {
    const newGameId = Math.random().toString(36).substring(7);
    setGameId(newGameId);
    
    socket.emit('uno:createGame', {
      gameId: newGameId,
      userId: user.id,
      username: user.username,
      settings: {
        maxPlayers: 4,
        isPrivate: false
      }
    });

    socket.on('uno:gameCreated', (data) => {
      if (data.success) {
        setView('game');
      }
    });
  };

  return (
    <div className="card">
      <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '24px' }}>
        {t('uno')}
      </h2>

      {view === 'menu' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
          <button
            className="btn btn-primary"
            onClick={createGame}
            style={{ padding: '32px', flexDirection: 'column', gap: '12px' }}
          >
            <Plus size={32} />
            <span style={{ fontSize: '18px' }}>{t('createGame')}</span>
          </button>

          <button
            className="btn btn-secondary"
            style={{ padding: '32px', flexDirection: 'column', gap: '12px' }}
          >
            <Users size={32} />
            <span style={{ fontSize: '18px' }}>{t('joinGame')}</span>
          </button>

          <button
            className="btn btn-secondary"
            style={{ padding: '32px', flexDirection: 'column', gap: '12px' }}
          >
            <Trophy size={32} />
            <span style={{ fontSize: '18px' }}>{t('leaderboard')}</span>
          </button>
        </div>
      )}

      {view === 'game' && (
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <h3 style={{ fontSize: '20px', marginBottom: '16px' }}>Partie créée !</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
            Code de la partie: <span className="badge badge-primary">{gameId}</span>
          </p>
          <p>En attente des joueurs...</p>
          <button
            className="btn btn-secondary"
            onClick={() => setView('menu')}
            style={{ marginTop: '24px' }}
          >
            Retour au menu
          </button>
        </div>
      )}
    </div>
  );
};

// Application principale
const App = () => {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <div className="loading">
        <div className="loading-spinner" />
      </div>
    );
  }

  return user ? <Dashboard /> : <LoginPage />;
};

// Rendu
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  </React.StrictMode>
);
