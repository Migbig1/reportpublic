import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Eye } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const ReportCard = ({ report, index }) => {
  const { t } = useLanguage();

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'cheat': return '👾';
      case 'boost': return '🚀';
      case 'wintrade': return '🏰';
      default: return '❓';
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'banned': return 'status-banned';
      case 'processing': return 'status-processing';
      case 'archived': return 'status-archived';
      case 'useless': return 'status-useless';
      default: return 'bg-gray-500';
    }
  };

  const getCategoryClass = (category) => {
    switch (category) {
      case 'cheat': return 'category-cheat';
      case 'boost': return 'category-boost';
      case 'wintrade': return 'category-club'; // Keep club for color
      default: return 'text-gray-500';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      className="bg-card rounded-lg shadow-md overflow-hidden hover:shadow-lg smooth-transition border border-border"
    >
      <Link to={`/post/${report.id}`}>
        <div className="aspect-video bg-muted relative overflow-hidden">
          <img
            src={report.mainScreenshot}
            alt="Report screenshot"
            className="w-full h-full object-cover hover:scale-105 smooth-transition"
          />
          <div className="absolute top-2 left-2">
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getCategoryClass(report.category)}`}>
              {getCategoryIcon(report.category)} {t(report.category)}
            </span>
          </div>
          {report.status && (
            <div className="absolute top-2 right-2">
              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusClass(report.status)}`}>
                {t(report.status)}
              </span>
            </div>
          )}
        </div>
      </Link>

      <div className="p-4">
        <Link to={`/post/${report.id}`}>
          <h3 className="font-semibold text-foreground mb-2 hover:text-primary smooth-transition line-clamp-2">
            {report.brawlStarsId}
          </h3>
          <p className="text-muted-foreground text-sm mb-3 line-clamp-2">
            {report.description}
          </p>
        </Link>

        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center space-x-4">
            <span className="flex items-center space-x-1">
              <Heart className="h-4 w-4" />
              <span>{report.likes || 0}</span>
            </span>
            <span className="flex items-center space-x-1">
              <Eye className="h-4 w-4" />
              <span>{report.views || 0}</span>
            </span>
          </div>
          <span className="text-xs">
            By {report.author}
          </span>
        </div>
      </div>
    </motion.div>
  );
};

export default ReportCard;