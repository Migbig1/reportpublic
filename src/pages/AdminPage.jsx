import React, { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/lib/customSupabaseClient';
import { toast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';

const AdminPage = () => {
  const { t } = useLanguage();
  const [reportedPosts, setReportedPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReportedPosts = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('reports')
      .select('*, profiles(username)')
      .gt('reports_count', 0)
      .order('reports_count', { ascending: false });

    if (error) {
      console.error('Error fetching reported posts:', error);
      toast({ title: "Error", description: "Could not fetch reported posts.", variant: "destructive" });
    } else {
      setReportedPosts(data);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchReportedPosts();
  }, [fetchReportedPosts]);

  const handleStatusChange = async (reportId, newStatus) => {
    const { error } = await supabase
      .from('reports')
      .update({ status: newStatus })
      .eq('id', reportId);

    if (error) {
      toast({ title: "Error", description: "Failed to update status.", variant: "destructive" });
    } else {
      setReportedPosts(prev => prev.map(p => p.id === reportId ? { ...p, status: newStatus } : p));
      toast({ title: "Success", description: "Status updated." });
    }
  };

  const resetReportCount = async (reportId) => {
    // First, delete from post_reports table
    const { error: deleteError } = await supabase.from('post_reports').delete().eq('report_id', reportId);
    if (deleteError) {
      toast({ title: "Error", description: "Failed to clear individual reports.", variant: "destructive" });
      return;
    }

    // Then, reset the count on the main report
    const { error } = await supabase
      .from('reports')
      .update({ reports_count: 0 })
      .eq('id', reportId);
    
    if (error) {
      toast({ title: "Error", description: "Failed to reset report count.", variant: "destructive" });
    } else {
      setReportedPosts(prev => prev.filter(p => p.id !== reportId));
      toast({ title: "Success", description: "Report count reset and post removed from this list." });
    }
  };

  return (
    <>
      <Helmet>
        <title>{t('adminPanel')} - Brawl Stars Reports</title>
        <meta name="description" content="Admin panel for managing reported posts." />
      </Helmet>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <h1 className="text-3xl font-bold text-foreground">🛡️ {t('adminPanel')}</h1>
        <p className="text-muted-foreground">Manage posts that have been reported by users.</p>

        {loading ? (
          <div className="flex justify-center items-center py-12">
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
            <span className="ml-3 text-muted-foreground">{t('loading')}</span>
          </div>
        ) : reportedPosts.length === 0 ? (
          <div className="text-center py-12 bg-card rounded-lg border border-border">
            <p className="text-muted-foreground">No posts have been reported yet.</p>
          </div>
        ) : (
          <div className="bg-card rounded-lg border border-border overflow-x-auto">
            <table className="w-full min-w-[640px] text-left">
              <thead className="bg-muted/50">
                <tr>
                  <th className="p-4 font-semibold">Reported Post</th>
                  <th className="p-4 font-semibold">Author</th>
                  <th className="p-4 font-semibold text-center">Reports</th>
                  <th className="p-4 font-semibold text-center">Current Status</th>
                  <th className="p-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {reportedPosts.map((post) => (
                  <tr key={post.id} className="border-t border-border">
                    <td className="p-4">
                      <Link to={`/post/${post.id}`} className="hover:text-primary hover:underline font-medium">
                        {post.brawl_stars_id}
                      </Link>
                    </td>
                    <td className="p-4 text-muted-foreground">{post.profiles?.username || 'N/A'}</td>
                    <td className="p-4 text-center font-bold text-red-500">{post.reports_count}</td>
                    <td className="p-4 text-center">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        post.status === 'banned' ? 'status-banned' :
                        post.status === 'processing' ? 'status-processing' :
                        post.status === 'archived' ? 'status-archived' :
                        'status-useless'
                      }`}>
                        {t(post.status)}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <select onChange={(e) => handleStatusChange(post.id, e.target.value)} value={post.status} className="bg-background border border-border rounded-md px-2 py-1 text-sm">
                          <option value="processing">Processing</option>
                          <option value="banned">Banned</option>
                          <option value="archived">Archived</option>
                          <option value="useless">Useless</option>
                        </select>
                        <Button variant="outline" size="sm" onClick={() => resetReportCount(post.id)}>
                          Dismiss
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </>
  );
};

export default AdminPage;