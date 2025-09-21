import React, { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext();

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

const translations = {
  en: {
    // Navigation
    home: 'Home',
    report: 'Report',
    myReports: 'My Reports',
    notifications: 'Notifications',
    login: 'Login',
    logout: 'Logout',
    register: 'Register',
    adminPanel: 'Admin Panel',
    
    // Categories
    cheat: 'Cheat',
    boost: 'Boost',
    wintrade: 'Wintrade',
    
    // Status
    banned: 'Banned',
    processing: 'Processing',
    archived: 'Archived',
    useless: 'Useless',
    
    // Forms
    brawlStarsId: 'Brawl Stars ID',
    category: 'Category',
    description: 'Description',
    mainScreenshot: 'Main Screenshot',
    additionalScreenshots: 'Additional Screenshots',
    submit: 'Submit',
    
    // Filters
    filterByCategory: 'Filter by Category',
    filterByStatus: 'Filter by Status',
    sortBy: 'Sort by',
    popularity: 'Popularity',
    newest: 'Newest',
    
    // Messages
    loginRequired: 'Login required to submit reports',
    reportSubmitted: 'Report submitted successfully!',
    dailyLimitReached: 'Daily limit of 3 reports reached',
    
    // Common
    loading: 'Loading...',
    noReports: 'No reports found',
    viewDetails: 'View Details',
    likes: 'Likes',
    email: 'Email or Username',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    username: 'Username',
    usernameRequired: 'Username is required',
    usernameTaken: 'Username already taken',
  },
  fr: {
    // Navigation
    home: 'Accueil',
    report: 'Signaler',
    myReports: 'Mes Signalements',
    notifications: 'Notifications',
    login: 'Connexion',
    logout: 'Déconnexion',
    register: 'Inscription',
    adminPanel: 'Panel Admin',
    
    // Categories
    cheat: 'Triche',
    boost: 'Boost',
    wintrade: 'Wintrade',
    
    // Status
    banned: 'Banni',
    processing: 'En traitement',
    archived: 'Archivé',
    useless: 'Inutile',
    
    // Forms
    brawlStarsId: 'ID Brawl Stars',
    category: 'Catégorie',
    description: 'Description',
    mainScreenshot: 'Capture principale',
    additionalScreenshots: 'Captures supplémentaires',
    submit: 'Soumettre',
    
    // Filters
    filterByCategory: 'Filtrer par catégorie',
    filterByStatus: 'Filtrer par statut',
    sortBy: 'Trier par',
    popularity: 'Popularité',
    plusRecent: 'Plus récent',
    
    // Messages
    loginRequired: 'Connexion requise pour soumettre des signalements',
    reportSubmitted: 'Signalement soumis avec succès !',
    dailyLimitReached: 'Limite quotidienne de 3 signalements atteinte',
    
    // Common
    loading: 'Chargement...',
    noReports: 'Aucun signalement trouvé',
    viewDetails: 'Voir les détails',
    likes: 'J\'aime',
    email: 'Email ou Nom d\'utilisateur',
    password: 'Mot de passe',
    confirmPassword: 'Confirmer le mot de passe',
    username: 'Nom d\'utilisateur',
    usernameRequired: 'Le nom d\'utilisateur est requis',
    usernameTaken: 'Ce nom d\'utilisateur est déjà pris',
  }
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    const saved = localStorage.getItem('language');
    return saved || (navigator.language.startsWith('fr') ? 'fr' : 'en');
  });

  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  const t = (key) => {
    return translations[language][key] || key;
  };

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'fr' : 'en');
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, toggleLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};