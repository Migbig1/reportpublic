import React, { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import ReportCard from '@/components/ReportCard';
import { supabase } from '@/lib/customSupabaseClient';

const AccountReportsPage = () => {
  const { t } = useLanguage();
  const { user, profile } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUserReports = useCallback(async () => {
    if (!user) return;
    setLoading(true);

    const { data, error } = await supabase
      .from('reports')
      .select('*, profiles(username)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching user reports:', error);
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
  }, [user]);

  useEffect(() => {
    fetchUserReports();
  }, [fetchUserReports]);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full"
        />
      </div>
    );
  }

  const reportsToday = profile?.last_report_date === new Date().toISOString().split('T')[0] ? profile.reports_today : 0;

  return (
    <>
      <Helmet>
        <title>{t('myReports')} - Brawl Stars Reports</title>
        <meta name="description" content="View and manage your submitted Brawl Stars reports" />
      </Helmet>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        <div className="text-center">
          <h1 className="text-3xl font-bold text-foreground mb-4">
            📋 {t('myReports')}
          </h1>
          <p className="text-muted-foreground">
            You have submitted {reports.length} reports
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            Today: {reportsToday}/3 reports
          </p>
        </div>

        {reports.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <p className="text-muted-foreground text-lg">You haven't submitted any reports yet</p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reports.map((report, index) => (
              <ReportCard key={report.id} report={report} index={index} />
            ))}
          </div>
        )}
      </motion.div>
    </>
  );
};

export default AccountReportsPage;