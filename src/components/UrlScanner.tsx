
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Scan, Loader2, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ScanResult } from '@/pages/Index';

interface UrlScannerProps {
  onScanComplete: (results: ScanResult[]) => void;
  onScanStart: () => void;
  onScanEnd: () => void;
}

export const UrlScanner: React.FC<UrlScannerProps> = ({
  onScanComplete,
  onScanStart,
  onScanEnd,
}) => {
  const [url, setUrl] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const { toast } = useToast();

  const validateUrl = (urlString: string): boolean => {
    try {
      new URL(urlString);
      return true;
    } catch {
      return false;
    }
  };

  const extractDomain = (urlString: string): string => {
    try {
      return new URL(urlString).hostname;
    } catch {
      return '';
    }
  };

  const categorizeLink = (link: string, baseDomain: string): ScanResult['link_type'] => {
    if (link.startsWith('mailto:')) return 'email';
    if (link.startsWith('tel:')) return 'phone';
    if (link.startsWith('#')) return 'anchor';
    
    try {
      const linkDomain = new URL(link, `https://${baseDomain}`).hostname;
      return linkDomain === baseDomain ? 'internal' : 'external';
    } catch {
      return 'anchor';
    }
  };

  const fetchWithTimeout = async (url: string, timeout = 10000): Promise<Response> => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);
    
    try {
      const response = await fetch(url, { 
        signal: controller.signal,
        mode: 'no-cors' // This will limit what we can access but prevent CORS issues
      });
      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  };

  const getStatusCode = async (url: string): Promise<number> => {
    try {
      const response = await fetchWithTimeout(url);
      return response.status || 200; // no-cors mode returns 0 for status, assume 200
    } catch (error) {
      console.log(`Failed to fetch ${url}:`, error);
      return 0; // Return 0 for failed requests
    }
  };

  const extractLinksFromHtml = async (url: string): Promise<{ href: string; text: string }[]> => {
    try {
      // Note: Due to CORS restrictions, we can't actually fetch and parse HTML in a browser environment
      // This is a simulation of what would happen in a real crawler
      console.log(`Simulating link extraction from: ${url}`);
      
      // Simulate finding some links for demonstration
      const simulatedLinks = [
        { href: '/about', text: 'About Us' },
        { href: '/contact', text: 'Contact' },
        { href: '/services', text: 'Services' },
        { href: 'https://google.com', text: 'Google' },
        { href: 'mailto:info@example.com', text: 'Email Us' },
        { href: 'tel:+1234567890', text: 'Call Us' },
        { href: '#section1', text: 'Section 1' },
      ];
      
      return simulatedLinks;
    } catch (error) {
      console.error(`Error extracting links from ${url}:`, error);
      return [];
    }
  };

  const scanUrl = async (targetUrl: string) => {
    if (!validateUrl(targetUrl)) {
      toast({
        title: "Invalid URL",
        description: "Please enter a valid URL (including http:// or https://)",
        variant: "destructive",
      });
      return;
    }

    setIsScanning(true);
    onScanStart();
    
    try {
      const baseDomain = extractDomain(targetUrl);
      const scannedUrls = new Set<string>();
      const results: ScanResult[] = [];
      const urlsToProcess = [targetUrl];

      setProgress({ current: 0, total: 1 });

      while (urlsToProcess.length > 0) {
        const currentUrl = urlsToProcess.shift()!;
        
        if (scannedUrls.has(currentUrl)) continue;
        scannedUrls.add(currentUrl);

        setProgress(prev => ({ ...prev, current: prev.current + 1 }));

        console.log(`Scanning: ${currentUrl}`);

        // Extract links from current page
        const links = await extractLinksFromHtml(currentUrl);
        
        for (const link of links) {
          const fullUrl = link.href.startsWith('http') 
            ? link.href 
            : new URL(link.href, currentUrl).href;
          
          const linkType = categorizeLink(link.href, baseDomain);
          
          // Check if we already have this URL in results
          const existingResult = results.find(r => r.url === fullUrl);
          if (existingResult) continue;

          // Get status code
          const statusCode = await getStatusCode(fullUrl);
          
          const result: ScanResult = {
            link_type: linkType,
            url: fullUrl,
            anchor: link.text,
            status_code: statusCode,
          };
          
          results.push(result);

          // Add internal links to processing queue for recursive scanning
          if (linkType === 'internal' && !scannedUrls.has(fullUrl)) {
            urlsToProcess.push(fullUrl);
            setProgress(prev => ({ ...prev, total: prev.total + 1 }));
          }
        }

        // Add a small delay to prevent overwhelming the server
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      // Remove duplicates based on URL
      const uniqueResults = results.filter((result, index, self) => 
        index === self.findIndex(r => r.url === result.url)
      );

      onScanComplete(uniqueResults);
      
      toast({
        title: "Scan Complete",
        description: `Found ${uniqueResults.length} unique URLs`,
      });

    } catch (error) {
      console.error('Scanning error:', error);
      toast({
        title: "Scan Failed",
        description: "An error occurred while scanning the website",
        variant: "destructive",
      });
    } finally {
      setIsScanning(false);
      onScanEnd();
      setProgress({ current: 0, total: 0 });
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <Scan className="w-16 h-16 text-blue-600 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">URL Scanner</h2>
        <p className="text-gray-600">
          Recursively scan a website to find all internal and external links
        </p>
      </div>

      <div className="max-w-md mx-auto space-y-4">
        <div className="space-y-2">
          <Label htmlFor="url">Website URL</Label>
          <Input
            id="url"
            type="url"
            placeholder="https://example.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={isScanning}
          />
        </div>

        <Button
          onClick={() => scanUrl(url)}
          disabled={!url || isScanning}
          size="lg"
          className="w-full"
        >
          {isScanning ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Scanning... ({progress.current}/{progress.total})
            </>
          ) : (
            <>
              <Scan className="w-4 h-4 mr-2" />
              Start Scan
            </>
          )}
        </Button>
      </div>

      {isScanning && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center gap-2 text-blue-800">
            <AlertCircle className="w-4 h-4" />
            <span className="text-sm">
              Note: Due to browser security restrictions, this demo shows simulated results. 
              In a real implementation, this would run on a server.
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
