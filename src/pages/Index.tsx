
import React, { useState } from 'react';
import { UrlScanner } from '@/components/UrlScanner';
import { SeoAnalyzer } from '@/components/SeoAnalyzer';
import { Results } from '@/components/Results';
import { Scan, Search, FileText, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export interface ScanResult {
  link_type: 'internal' | 'external' | 'phone' | 'email' | 'anchor';
  url: string;
  anchor: string;
  status_code: number | null;
}

export interface SeoData {
  title: string;
  meta_description: string;
  page_speed_score: number | null;
  h1_tags: string[];
  meta_keywords: string;
  canonical_url: string;
  og_title: string;
  og_description: string;
}

const Index = () => {
  const [activeTab, setActiveTab] = useState<'scanner' | 'seo'>('scanner');
  const [scanResults, setScanResults] = useState<ScanResult[]>([]);
  const [seoData, setSeoData] = useState<SeoData | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            SEO Scanner & URL Analyzer
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Comprehensive website analysis tool for URL scanning, SEO insights, and performance metrics
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex justify-center mb-8">
          <div className="bg-white rounded-lg p-1 shadow-lg">
            <Button
              variant={activeTab === 'scanner' ? 'default' : 'ghost'}
              onClick={() => setActiveTab('scanner')}
              className="flex items-center gap-2 px-6 py-3"
            >
              <Scan size={20} />
              URL Scanner
            </Button>
            <Button
              variant={activeTab === 'seo' ? 'default' : 'ghost'}
              onClick={() => setActiveTab('seo')}
              className="flex items-center gap-2 px-6 py-3"
            >
              <Search size={20} />
              SEO Analyzer
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-6xl mx-auto">
          {activeTab === 'scanner' ? (
            <div className="space-y-8">
              <Card className="p-6">
                <UrlScanner
                  onScanComplete={setScanResults}
                  onScanStart={() => setIsScanning(true)}
                  onScanEnd={() => setIsScanning(false)}
                />
              </Card>
              
              {scanResults.length > 0 && (
                <Card className="p-6">
                  <Results 
                    results={scanResults} 
                    type="scan"
                    isLoading={isScanning}
                  />
                </Card>
              )}
            </div>
          ) : (
            <div className="space-y-8">
              <Card className="p-6">
                <SeoAnalyzer
                  onAnalysisComplete={setSeoData}
                />
              </Card>
              
              {seoData && (
                <Card className="p-6">
                  <Results 
                    seoData={seoData} 
                    type="seo"
                  />
                </Card>
              )}
            </div>
          )}
        </div>

        {/* Feature Cards */}
        <div className="grid md:grid-cols-3 gap-6 mt-12 max-w-4xl mx-auto">
          <Card className="p-6 text-center hover:shadow-lg transition-shadow">
            <Scan className="w-12 h-12 text-blue-600 mx-auto mb-4" />
            <h3 className="font-semibold text-gray-900 mb-2">URL Scanning</h3>
            <p className="text-gray-600 text-sm">
              Recursively scan internal links and analyze external URLs with status codes
            </p>
          </Card>
          
          <Card className="p-6 text-center hover:shadow-lg transition-shadow">
            <BarChart3 className="w-12 h-12 text-green-600 mx-auto mb-4" />
            <h3 className="font-semibold text-gray-900 mb-2">SEO Analysis</h3>
            <p className="text-gray-600 text-sm">
              Comprehensive SEO metrics including page speed and meta data analysis
            </p>
          </Card>
          
          <Card className="p-6 text-center hover:shadow-lg transition-shadow">
            <FileText className="w-12 h-12 text-purple-600 mx-auto mb-4" />
            <h3 className="font-semibold text-gray-900 mb-2">CSV Export</h3>
            <p className="text-gray-600 text-sm">
              Export all results to CSV format for further analysis and reporting
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Index;
