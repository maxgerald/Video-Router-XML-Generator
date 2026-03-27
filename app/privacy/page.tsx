'use client';

import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Shield, Lock, Database, Eye, CheckCircle } from 'lucide-react';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link href="/">
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to App
            </Button>
          </Link>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Privacy & Data Security</h1>
          <p className="text-gray-600">How we handle your data and protect your privacy</p>
        </div>

        {/* Data Collection */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Eye className="h-5 w-5 text-blue-600" />
              <span>Data Collection</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">What We Collect</h3>
              <ul className="list-disc ml-6 space-y-1 text-gray-700">
                <li>Routing tables and configuration data you paste or upload</li>
                <li>Temporary data for file processing (CSV, Excel files)</li>
                <li>Your selections and preferences (device model, modifications)</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-2">What We DON&apos;T Collect</h3>
              <ul className="list-disc ml-6 space-y-1 text-gray-700">
                <li>No personal information or user accounts</li>
                <li>No analytics or tracking data</li>
                <li>No third-party data sharing</li>
                <li>No persistent storage of your files</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Data Processing */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Database className="h-5 w-5 text-green-600" />
              <span>Data Processing</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">Where Your Data Is Processed</h3>
              <p className="text-gray-700 mb-2">
                All data processing happens in your browser (client-side) or on our secure server for API calls only. 
                Your data is never sent to third-party services.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">How Long We Keep Your Data</h3>
              <p className="text-gray-700 mb-2">
                Your data is kept <strong>in memory only</strong> during your session. When you close the browser tab or 
                refresh the page, all data is automatically cleared.
              </p>
              <ul className="list-disc ml-6 space-y-1 text-gray-700 mt-2">
                <li>Files are processed in memory and never stored on disk</li>
                <li>No database storage - your data never touches our database</li>
                <li>Session data is cleared immediately when the browser tab closes</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Data Transmission</h3>
              <p className="text-gray-700">
                Data is only transmitted for file processing (parsing CSV/Excel files). No data is shared with third 
                parties for analytics, advertising, or any other purpose.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Data Storage */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Database className="h-5 w-5 text-purple-600" />
              <span>Data Storage</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start space-x-3 p-4 bg-green-50 rounded-lg border border-green-200">
              <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-green-900 mb-1">No Persistent Storage</h3>
                <p className="text-green-800 text-sm">
                  We do not store your files or data on our servers. Everything is processed in memory and cleared 
                  immediately after your session ends.
                </p>
              </div>
            </div>
            <ul className="list-disc ml-6 space-y-1 text-gray-700">
              <li><strong>No database:</strong> We don&apos;t have a database to store your data</li>
              <li><strong>No file storage:</strong> Uploaded files are processed in memory only</li>
              <li><strong>No cookies or tracking:</strong> We don&apos;t use tracking cookies or analytics</li>
              <li><strong>No user accounts:</strong> No login required, so no user data to store</li>
            </ul>
          </CardContent>
        </Card>

        {/* Security Measures */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Shield className="h-5 w-5 text-red-600" />
              <span>Security Measures</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">Encryption & HTTPS</h3>
              <p className="text-gray-700 mb-2">
                All connections to our application are encrypted using HTTPS. This ensures your data is protected 
                during transmission.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Input Validation</h3>
              <p className="text-gray-700 mb-2">
                All user inputs are validated and sanitized before processing to prevent security vulnerabilities 
                and ensure data integrity.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Secure Headers</h3>
              <p className="text-gray-700 mb-2">
                Our application uses security headers (CSP, HSTS, X-Frame-Options) to protect against common 
                web vulnerabilities.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">No Third-Party Sharing</h3>
              <p className="text-gray-700">
                We do not share your data with any third parties for any purpose, including analytics, advertising, 
                or data processing.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* User Rights */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Lock className="h-5 w-5 text-indigo-600" />
              <span>Your Rights</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">Data Deletion</h3>
              <p className="text-gray-700 mb-2">
                Your data is automatically deleted when you close the browser tab. No manual action required - 
                we don&apos;t store anything to delete.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Data Access</h3>
              <p className="text-gray-700 mb-2">
                All processing happens in your browser, so you have full access to your data at all times. 
                You can download your generated files at any time.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Data Portability</h3>
              <p className="text-gray-700">
                You can download your generated XML/TXT files at any time. Your data is yours - we just help 
                you format it.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Contact */}
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <h3 className="font-semibold mb-2">Questions or Concerns?</h3>
            <p className="text-gray-700 mb-4">
              If you have any questions about how we handle your data or this privacy policy, please review 
              this page or contact the application maintainer.
            </p>
            <Link href="/">
              <Button variant="outline">
                Return to App
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Last Updated */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>Last Updated: January 2025</p>
        </div>
      </div>
    </div>
  );
}
