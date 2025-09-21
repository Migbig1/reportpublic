import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Heart, Eye, Share2, Flag } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const PostDetailPage = () => {
  const { id } = useParams();
  const { t } = useLanguage();
  const { user, profile } = useAuth();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [isReported, setIsReported] = useState(false);

  const fetchReport = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('reports')
      .select(`*, profiles ( username )`)
      .eq('id', id)
      .single();

    if (error) {
      console.error('Error fetching report:', error);
      setReport(null);
    } else {
      const formattedData = {
        id: data.id,
        brawlStarsId: data.brawl_stars_id,
        category: data.category,
        status: data.status,
        description: data.description,
        mainScreenshot: data.main_screenshot_url,
        additionalScreenshots: data.additional_screenshot_urls,
        likes: data.likes_count,
        views: data.views_count,
        reports_count: data.reports_count,
        createdAt: data.created_at,
        author: data.profiles?.username || 'Anonymous'
      };
      setReport(formattedData);

      if (user) {
        const { data: likeData } = await supabase.from('likes').select('id').eq('user_id', user.id).eq('report_id', id).single();
        if (likeData) setLiked(true);

        const { data: reportData } = await supabase.from('post_reports').select('id').eq('user_id', user.id).eq('report_id', id).single();
        if (reportData) setIsReported(true);
      }
    }
    setLoading(false);
  }, [id, user]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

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

  const handleLike = async () => {
    if (!user) {
      toast({ title: "Login Required", description: "You need to be logged in to like reports", variant: "destructive" });
      return;
    }
    
    const newLikedState = !liked;
    const newLikesCount = newLikedState ? report.likes + 1 : report.likes - 1;
    setLiked(newLikedState);
    setReport(prev => ({ ...prev, likes: newLikesCount }));

    if (newLikedState) {
      await supabase.from('likes').insert({ user_id: user.id, report_id: report.id });
    } else {
      await supabase.from('likes').delete().match({ user_id: user.id, report_id: report.id });
    }
    await supabase.from('reports').update({ likes_count: newLikesCount }).eq('id', report.id);
  };

  const handleReportPost = async () => {
    if (!user) {
      toast({ title: "Login Required", description: "You need to be logged in to report posts", variant: "destructive" });
      return;
    }
    if (isReported) {
      toast({ description: "You have already reported this post." });
      return;
    }
    
    const newReportsCount = (report.reports_count || 0) + 1;
    setIsReported(true);
    setReport(prev => ({ ...prev, reports_count: newReportsCount }));

    await supabase.from('post_reports').insert({ user_id: user.id, report_id: report.id });
    await supabase.from('reports').update({ reports_count: newReportsCount }).eq('id', report.id);
    
    toast({ title: "Post Reported", description: "Thank you for your feedback. Admins will review this post." });
  };

  const handleStatusChange = async (newStatus) => {
    if (!profile?.is_admin) return;
    const { error } = await supabase.from('reports').update({ status: newStatus }).eq('id', report.id);
    if (error) {
      toast({ title: "Error", description: "Failed to update status", variant: "destructive" });
    } else {
      setReport(prev => ({ ...prev, status: newStatus }));
      toast({ title: "Success", description: `Status updated to ${newStatus}` });
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({ description: "Link copied to clipboard!" });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
        <span className="ml-3 text-muted-foreground">{t('loading')}</span>
      </div>
    );
  }

  if (!report) {
    return <div className="text-center py-12"><p className="text-muted-foreground text-lg">Report not found</p></div>;
  }

  return (
    <>
      <Helmet>
        <title>{report.brawlStarsId} - Brawl Stars Reports</title>
        <meta name="description" content={report.description} />
      </Helmet>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto space-y-6">
        {profile?.is_admin && (
          <div className="bg-yellow-100 dark:bg-yellow-900/30 border-l-4 border-yellow-500 text-yellow-700 dark:text-yellow-300 p-4 rounded-md flex items-center justify-between">
            <p className="font-bold">Admin Controls</p>
            <div className="flex items-center gap-2">
              <select onChange={(e) => handleStatusChange(e.target.value)} value={report.status} className="bg-background border border-border rounded-md px-3 py-1 text-sm text-foreground">
                <option value="processing">Processing</option>
                <option value="banned">Banned</option>
                <option value="archived">Archived</option>
                <option value="useless">Useless</option>
              </select>
            </div>
          </div>
        )}

        <div className="bg-card rounded-lg p-6 border border-border">
          <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">{report.brawlStarsId}</h1>
              <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                <span>By {report.author}</span>
                <span>{new Date(report.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${report.category === 'cheat' ? 'text-purple-600 bg-purple-100 dark:bg-purple-900/20' : report.category === 'boost' ? 'text-blue-600 bg-blue-100 dark:bg-blue-900/20' : 'text-green-600 bg-green-100 dark:bg-green-900/20'}`}>
                {getCategoryIcon(report.category)} {t(report.category)}
              </span>
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusClass(report.status)}`}>{t(report.status)}</span>
            </div>
          </div>
          <p className="text-foreground leading-relaxed">{report.description}</p>
        </div>

        <div className="bg-card rounded-lg p-6 border border-border">
          <h2 className="text-xl font-semibold text-foreground mb-4">Screenshots</h2>
          <div className="mb-6">
            <img src={report.mainScreenshot} alt="Main evidence" className="w-full max-h-96 object-contain rounded-lg border border-border" />
          </div>
          {report.additionalScreenshots && report.additionalScreenshots.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {report.additionalScreenshots.map((screenshot, index) => (
                <img key={index} src={screenshot} alt={`Additional evidence ${index + 1}`} className="w-full h-32 object-cover rounded-lg border border-border hover:scale-105 smooth-transition cursor-pointer" />
              ))}
            </div>
          )}
        </div>

        <div className="bg-card rounded-lg p-6 border border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <button onClick={handleLike} className={`flex items-center space-x-2 text-sm smooth-transition ${liked ? 'text-red-500' : 'text-muted-foreground hover:text-red-500'}`}>
                <Heart className={`h-5 w-5 ${liked ? 'fill-current' : ''}`} />
                <span>{report.likes} {t('likes')}</span>
              </button>
              <span className="flex items-center space-x-2 text-sm text-muted-foreground">
                <Eye className="h-5 w-5" />
                <span>{report.views} Views</span>
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" onClick={handleShare}><Share2 className="h-4 w-4 mr-2" />Share</Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" size="sm" disabled={isReported}>
                    <Flag className="h-4 w-4 mr-2" />
                    {isReported ? "Reported" : "Report Post"}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure you want to report this post?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action will flag the post for review by administrators. False reports may result in penalties.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleReportPost}>Report</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </div>
      </motion.div>
    </>
  );
};

export default PostDetailPage;