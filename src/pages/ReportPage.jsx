import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Upload, X, AlertCircle } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import AuthModal from '@/components/AuthModal';
import { supabase } from '@/lib/customSupabaseClient';
import { useNavigate } from 'react-router-dom';

const ReportPage = () => {
  const { t } = useLanguage();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    brawlStarsId: '',
    category: '',
    description: '',
    mainScreenshot: null,
    additionalScreenshots: []
  });
  const [loading, setLoading] = useState(false);

  const canSubmitReport = () => {
    if (!user || !profile) return false;
    const today = new Date().toISOString().split('T')[0];
    if (profile.last_report_date !== today) {
      return true;
    }
    return profile.reports_today < 3;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }

    if (!canSubmitReport()) {
      toast({
        title: "Error",
        description: t('dailyLimitReached'),
        variant: "destructive"
      });
      return;
    }

    if (!formData.mainScreenshot) {
      toast({
        title: "Error",
        description: "Main screenshot is required",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);

    try {
      const mainScreenshotFile = formData.mainScreenshot;
      const mainScreenshotPath = `${user.id}/${Date.now()}_${mainScreenshotFile.name}`;
      const { error: uploadError } = await supabase.storage
        .from('screenshots')
        .upload(mainScreenshotPath, mainScreenshotFile);

      if (uploadError) throw uploadError;

      const { data: { publicUrl: mainScreenshotUrl } } = supabase.storage
        .from('screenshots')
        .getPublicUrl(mainScreenshotPath);

      const additionalUrls = [];
      for (const file of formData.additionalScreenshots) {
        const filePath = `${user.id}/${Date.now()}_${file.name}`;
        const { error: additionalUploadError } = await supabase.storage
          .from('screenshots')
          .upload(filePath, file);
        if (additionalUploadError) throw additionalUploadError;
        const { data: { publicUrl } } = supabase.storage.from('screenshots').getPublicUrl(filePath);
        additionalUrls.push(publicUrl);
      }

      const { error: reportError } = await supabase.from('reports').insert({
        user_id: user.id,
        brawl_stars_id: formData.brawlStarsId,
        category: formData.category,
        description: formData.description,
        main_screenshot_url: mainScreenshotUrl,
        additional_screenshot_urls: additionalUrls,
      });

      if (reportError) throw reportError;

      const today = new Date().toISOString().split('T')[0];
      let newCount = 1;
      if (profile.last_report_date === today) {
        newCount = profile.reports_today + 1;
      }
      
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ reports_today: newCount, last_report_date: today })
        .eq('id', user.id);

      if (profileError) throw profileError;

      toast({
        title: "Success",
        description: t('reportSubmitted')
      });

      navigate('/');

    } catch (error) {
      console.error("Error submitting report:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to submit report",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (e, type) => {
    const files = Array.from(e.target.files);
    
    if (type === 'main') {
      setFormData(prev => ({ ...prev, mainScreenshot: files[0] }));
    } else {
      setFormData(prev => ({ 
        ...prev, 
        additionalScreenshots: [...prev.additionalScreenshots, ...files].slice(0, 5)
      }));
    }
  };

  const removeFile = (index, type) => {
    if (type === 'main') {
      setFormData(prev => ({ ...prev, mainScreenshot: null }));
    } else {
      setFormData(prev => ({
        ...prev,
        additionalScreenshots: prev.additionalScreenshots.filter((_, i) => i !== index)
      }));
    }
  };

  const categories = [
    { value: 'cheat', label: t('cheat'), icon: '👾' },
    { value: 'boost', label: t('boost'), icon: '🚀' },
    { value: 'wintrade', label: t('wintrade'), icon: '🏰' }
  ];

  if (!user) {
    return (
      <>
        <Helmet>
          <title>{t('report')} - Brawl Stars Reports</title>
          <meta name="description" content="Submit a report for cheaters, boosters or problematic clubs in Brawl Stars" />
        </Helmet>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md mx-auto text-center py-12"
        >
          <AlertCircle className="h-16 w-16 text-yellow-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-foreground mb-4">{t('loginRequired')}</h1>
          <p className="text-muted-foreground mb-6">
            You need to be logged in to submit reports
          </p>
          <Button onClick={() => setIsAuthModalOpen(true)}>
            {t('login')}
          </Button>
        </motion.div>

        <AuthModal 
          isOpen={isAuthModalOpen} 
          onClose={() => setIsAuthModalOpen(false)} 
        />
      </>
    );
  }

  const reportsToday = profile?.last_report_date === new Date().toISOString().split('T')[0] ? profile.reports_today : 0;

  return (
    <>
      <Helmet>
        <title>{t('report')} - Brawl Stars Reports</title>
        <meta name="description" content="Submit a report for cheaters, boosters or problematic clubs in Brawl Stars" />
      </Helmet>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-4">
            📝 {t('report')}
          </h1>
          <p className="text-muted-foreground">
            {reportsToday}/3 reports today
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-card rounded-lg p-6 border border-border space-y-6">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              {t('brawlStarsId')} *
            </label>
            <input
              type="text"
              value={formData.brawlStarsId}
              onChange={(e) => setFormData(prev => ({ ...prev, brawlStarsId: e.target.value }))}
              required
              className="w-full px-4 py-2 border border-border rounded-md bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-transparent smooth-transition"
              placeholder="#ABC123DEF"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              {t('category')} *
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {categories.map((category) => (
                <button
                  key={category.value}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, category: category.value }))}
                  className={`p-4 border rounded-md text-center smooth-transition ${
                    formData.category === category.value
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <div className="text-2xl mb-2">{category.icon}</div>
                  <div className="font-medium">{category.label}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              {t('description')} *
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              required
              rows={4}
              className="w-full px-4 py-2 border border-border rounded-md bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-transparent smooth-transition resize-none"
              placeholder="Describe the issue in detail..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              {t('mainScreenshot')} *
            </label>
            <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
              {formData.mainScreenshot ? (
                <div className="relative">
                  <img
                    src={URL.createObjectURL(formData.mainScreenshot)}
                    alt="Main screenshot"
                    className="max-h-48 mx-auto rounded"
                  />
                  <button
                    type="button"
                    onClick={() => removeFile(0, 'main')}
                    className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div>
                  <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground mb-2">Upload main screenshot</p>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, 'main')}
                    className="hidden"
                    id="main-screenshot"
                  />
                  <label
                    htmlFor="main-screenshot"
                    className="inline-flex items-center px-4 py-2 border border-border rounded-md bg-background text-foreground hover:bg-accent cursor-pointer smooth-transition"
                  >
                    Choose File
                  </label>
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              {t('additionalScreenshots')} (max 5)
            </label>
            <div className="border-2 border-dashed border-border rounded-lg p-6">
              {formData.additionalScreenshots.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                  {formData.additionalScreenshots.map((file, index) => (
                    <div key={index} className="relative">
                      <img
                        src={URL.createObjectURL(file)}
                        alt={`Additional screenshot ${index + 1}`}
                        className="w-full h-24 object-cover rounded"
                      />
                      <button
                        type="button"
                        onClick={() => removeFile(index, 'additional')}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              
              {formData.additionalScreenshots.length < 5 && (
                <div className="text-center">
                  <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => handleFileUpload(e, 'additional')}
                    className="hidden"
                    id="additional-screenshots"
                  />
                  <label
                    htmlFor="additional-screenshots"
                    className="inline-flex items-center px-4 py-2 border border-border rounded-md bg-background text-foreground hover:bg-accent cursor-pointer smooth-transition"
                  >
                    Add More Screenshots
                  </label>
                </div>
              )}
            </div>
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={loading || !canSubmitReport()}
          >
            {loading ? t('loading') : t('submit')}
          </Button>
        </form>
      </motion.div>
    </>
  );
};

export default ReportPage;