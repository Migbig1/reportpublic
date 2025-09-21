import React, { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import ReportCard from '@/components/ReportCard';
import FilterBar from '@/components/FilterBar';
import { supabase } from '@/lib/customSupabaseClient';

const HomePage = () => {
  const { t } = useLanguage();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: '',
    status: '',
    sort: 'newest'
  });

  const fetchReports = useCallback(async () => {
    setLoading(true);
    let query = supabase.from('reports').select(`
      id,
      brawl_stars_id,
      category,
      status,
      description,
      main_screenshot_url,
      likes_count,
      views_count,
      created_at,
      profiles ( username )
    `);

    if (filters.category) {
      query = query.eq('category', filters.category);
    }
    if (filters.status) {
      query = query.eq('status', filters.status);
    }

    const orderBy = filters.sort === 'popularity' ? 'likes_count' : 'created_at';
    query = query.order(orderBy, { ascending: false });

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching reports:', error);
    } else {
      const formattedData = data.map(report => ({
        id: report.id,
        brawlStarsId: report.brawl_stars_id,
        category: report.category,
        status: report.status,
        description: report.description,
        mainScreenshot: report.main_screenshot_url,
        likes: report.likes_count,
        views: report.views_count,
        createdAt: report.created_at,
        author: report.profiles?.username || 'Anonymous'
      }));
      setReports(formattedData);
    }
    setLoading(false);
  }, [filters]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  return (
    <>
      <Helmet>
        <title>{t('home')} - Brawl Stars Reports</title>
        <meta name="description" content="Browse and filter Brawl Stars player reports for cheaters, boosters and problematic clubs" />
      </Helmet>

      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h1 className="text-4xl font-bold text-foreground mb-4">
            🎯 BS Reports
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            {t('language') === 'fr' 
              ? 'Communauté de signalement pour un Brawl Stars plus propre'
              : 'Community reporting for a cleaner Brawl Stars experience'
            }
          </p>
        </motion.div>

        <FilterBar filters={filters} onFilterChange={handleFilterChange} />

        {loading ? (
          <div className="flex justify-center items-center py-12">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full"
            />
            <span className="ml-3 text-muted-foreground">{t('loading')}</span>
          </div>
        ) : reports.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <p className="text-muted-foreground text-lg">{t('noReports')}</p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reports.map((report, index) => (
              <ReportCard key={report.id} report={report} index={index} />
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default HomePage;