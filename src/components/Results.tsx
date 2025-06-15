
import React, { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { FileText, Filter, Search, Download, Loader2 } from 'lucide-react';
import { ScanResult, SeoData } from '@/pages/Index';
import { useToast } from '@/hooks/use-toast';

interface ResultsProps {
  results?: ScanResult[];
  seoData?: SeoData;
  type: 'scan' | 'seo';
  isLoading?: boolean;
}

export const Results: React.FC<ResultsProps> = ({ results = [], seoData, type, isLoading = false }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const { toast } = useToast();

  const filteredResults = useMemo(() => {
    if (type !== 'scan') return [];
    
    return results.filter(result => {
      const matchesSearch = result.url.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           result.anchor.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = filterType === 'all' || result.link_type === filterType;
      const matchesStatus = filterStatus === 'all' || 
                           (filterStatus === 'success' && result.status_code && result.status_code < 400) ||
                           (filterStatus === 'error' && (!result.status_code || result.status_code >= 400));
      
      return matchesSearch && matchesType && matchesStatus;
    });
  }, [results, searchTerm, filterType, filterStatus, type]);

  const exportToCsv = () => {
    if (type === 'scan' && results.length > 0) {
      const csvContent = [
        ['link_type', 'url', 'anchor', 'status_code'],
        ...filteredResults.map(result => [
          result.link_type,
          result.url,
          result.anchor,
          result.status_code?.toString() || 'N/A'
        ])
      ].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'url_scan_results.csv';
      a.click();
      URL.revokeObjectURL(url);

      toast({
        title: "Export Complete",
        description: "Results exported to CSV successfully",
      });
    }
  };

  const getStatusBadge = (statusCode: number | null) => {
    if (!statusCode) return <Badge variant="secondary">Unknown</Badge>;
    if (statusCode < 300) return <Badge variant="default" className="bg-green-500">Success</Badge>;
    if (statusCode < 400) return <Badge variant="secondary">Redirect</Badge>;
    return <Badge variant="destructive">Error</Badge>;
  };

  const getLinkTypeBadge = (linkType: ScanResult['link_type']) => {
    const colors = {
      internal: 'bg-blue-500',
      external: 'bg-purple-500',
      email: 'bg-orange-500',
      phone: 'bg-green-500',
      anchor: 'bg-gray-500'
    };
    
    return <Badge className={colors[linkType]}>{linkType}</Badge>;
  };

  const getPageSpeedColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 50) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (type === 'seo' && seoData) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold flex items-center gap-2">
            <Search className="w-5 h-5" />
            SEO Analysis Results
          </h3>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Page Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-600">Title</label>
                <p className="text-sm mt-1">{seoData.title}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Meta Description</label>
                <p className="text-sm mt-1">{seoData.meta_description}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Canonical URL</label>
                <p className="text-sm mt-1 break-all">{seoData.canonical_url}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Performance Metrics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-600">Page Speed Score</label>
                <div className="flex items-center gap-3 mt-2">
                  <Progress value={seoData.page_speed_score || 0} className="flex-1" />
                  <span className={`text-lg font-bold ${getPageSpeedColor(seoData.page_speed_score || 0)}`}>
                    {seoData.page_speed_score}/100
                  </span>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Meta Keywords</label>
                <p className="text-sm mt-1">{seoData.meta_keywords || 'Not specified'}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">H1 Tags</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {seoData.h1_tags.map((tag, index) => (
                  <div key={index} className="p-2 bg-gray-50 rounded text-sm">
                    {tag}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Open Graph Data</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-600">OG Title</label>
                <p className="text-sm mt-1">{seoData.og_title}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">OG Description</label>
                <p className="text-sm mt-1">{seoData.og_description}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold flex items-center gap-2">
          <FileText className="w-5 h-5" />
          Scan Results {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : `(${filteredResults.length})`}
        </h3>
        {filteredResults.length > 0 && (
          <Button onClick={exportToCsv} variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
        )}
      </div>

      {results.length > 0 && (
        <>
          {/* Filters */}
          <div className="flex flex-wrap gap-4 p-4 bg-gray-50 rounded-lg">
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input
                  placeholder="Search URLs or anchor text..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Link Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="internal">Internal</SelectItem>
                <SelectItem value="external">External</SelectItem>
                <SelectItem value="email">Email</SelectItem>
                <SelectItem value="phone">Phone</SelectItem>
                <SelectItem value="anchor">Anchor</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="success">Success</SelectItem>
                <SelectItem value="error">Error</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Results Table */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3 font-medium">Type</th>
                  <th className="text-left p-3 font-medium">URL</th>
                  <th className="text-left p-3 font-medium">Anchor Text</th>
                  <th className="text-left p-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredResults.map((result, index) => (
                  <tr key={index} className="border-b hover:bg-gray-50">
                    <td className="p-3">
                      {getLinkTypeBadge(result.link_type)}
                    </td>
                    <td className="p-3">
                      <a 
                        href={result.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline break-all text-sm"
                      >
                        {result.url}
                      </a>
                    </td>
                    <td className="p-3 text-sm">{result.anchor}</td>
                    <td className="p-3">
                      {getStatusBadge(result.status_code)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredResults.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <Filter className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No results match your current filters</p>
            </div>
          )}
        </>
      )}
    </div>
  );
};
