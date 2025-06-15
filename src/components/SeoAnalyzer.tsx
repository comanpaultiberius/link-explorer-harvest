
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Search, Loader2, BarChart3 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { SeoData } from '@/pages/Index';

interface SeoAnalyzerProps {
  onAnalysisComplete: (data: SeoData) => void;
}

export const SeoAnalyzer: React.FC<SeoAnalyzerProps> = ({ onAnalysisComplete }) => {
  const [url, setUrl] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { toast } = useToast();

  const validateUrl = (urlString: string): boolean => {
    try {
      new URL(urlString);
      return true;
    } catch {
      return false;
    }
  };

  const simulatePageSpeedAnalysis = async (url: string): Promise<number> => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    // Return random score between 50-100 for demo
    return Math.floor(Math.random() * 50) + 50;
  };

  const analyzeSeo = async (targetUrl: string) => {
    if (!validateUrl(targetUrl)) {
      toast({
        title: "Invalid URL",
        description: "Please enter a valid URL (including http:// or https://)",
        variant: "destructive",
      });
      return;
    }

    setIsAnalyzing(true);

    try {
      console.log(`Analyzing SEO for: ${targetUrl}`);

      // Simulate SEO analysis (in real implementation, this would fetch the actual page)
      const pageSpeedScore = await simulatePageSpeedAnalysis(targetUrl);

      // Simulated SEO data
      const seoData: SeoData = {
        title: "Example Website - Professional Services",
        meta_description: "Professional services company providing innovative solutions for businesses worldwide. Contact us today for consultation.",
        page_speed_score: pageSpeedScore,
        h1_tags: [
          "Welcome to Our Professional Services",
          "Why Choose Us",
          "Our Services"
        ],
        meta_keywords: "professional services, business solutions, consulting, innovation",
        canonical_url: targetUrl,
        og_title: "Example Website - Professional Services",
        og_description: "Professional services company providing innovative solutions for businesses worldwide."
      };

      onAnalysisComplete(seoData);

      toast({
        title: "Analysis Complete",
        description: "SEO analysis has been completed successfully",
      });

    } catch (error) {
      console.error('SEO analysis error:', error);
      toast({
        title: "Analysis Failed",
        description: "An error occurred while analyzing the website",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <BarChart3 className="w-16 h-16 text-green-600 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">SEO Analyzer</h2>
        <p className="text-gray-600">
          Comprehensive SEO analysis including page speed insights and meta data
        </p>
      </div>

      <div className="max-w-md mx-auto space-y-4">
        <div className="space-y-2">
          <Label htmlFor="seo-url">Website URL</Label>
          <Input
            id="seo-url"
            type="url"
            placeholder="https://example.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={isAnalyzing}
          />
        </div>

        <Button
          onClick={() => analyzeSeo(url)}
          disabled={!url || isAnalyzing}
          size="lg"
          className="w-full"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Analyzing SEO...
            </>
          ) : (
            <>
              <Search className="w-4 h-4 mr-2" />
              Analyze SEO
            </>
          )}
        </Button>
      </div>
    </div>
  );
};
