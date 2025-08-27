// src/screens/PDFViewerScreen.tsx
import React, { useState } from 'react';

// Core viewer, we don't need the plugin anymore
import { Viewer, Worker } from '@react-pdf-viewer/core';

// Import ONLY the core styles
import '@react-pdf-viewer/core/lib/styles/index.css';

import { ChevronLeftIcon, ChevronRightIcon } from '../components/Icons';

interface PDFViewerScreenProps {
  bookTitle: string;
  pdfUrl: string; // This will be the secure, pre-signed URL
  onBack: () => void;
}

const PDFViewerScreen: React.FC<PDFViewerScreenProps> = ({ bookTitle, pdfUrl, onBack }) => {
  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
  };

  const goToPrevPage = () => setPageNumber(prev => Math.max(prev - 1, 1));
  const goToNextPage = () => setPageNumber(prev => Math.min(prev + 1, numPages));

  return (
    <div 
      className="fixed inset-0 bg-gray-900 z-50 flex flex-col text-white" 
      // This prevents the browser's default right-click menu (Save as..., Print...)
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* --- Header with Title and Back Button --- */}
      <header className="flex-shrink-0 flex items-center justify-between p-2 bg-gray-800 border-b border-gray-700">
        <button onClick={onBack} className="p-2 rounded-full hover:bg-gray-700">
          <ChevronLeftIcon className="w-6 h-6" />
        </button>
        <h1 className="font-bold text-lg truncate mx-4">{bookTitle}</h1>
        {/* Empty div to keep the title centered */}
        <div className="w-10 h-10"></div> 
      </header>

      {/* --- The PDF Viewer Container --- */}
      {/* This container will handle the scrolling */}
      <div className="flex-1 overflow-y-auto">
        <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js">
          <Viewer
            fileUrl={pdfUrl}
            onDocumentLoadSuccess={onDocumentLoadSuccess}
          />
        </Worker>
      </div>

      {/* --- Our Custom Page Navigation Footer --- */}
      {numPages > 0 && (
        <footer className="flex-shrink-0 flex items-center justify-center p-2 bg-gray-800 border-t border-gray-700">
          <button onClick={goToPrevPage} disabled={pageNumber <= 1} className="p-2 rounded-full hover:bg-gray-700 disabled:opacity-50">
            <ChevronLeftIcon className="w-6 h-6" />
          </button>
          <p className="mx-4 font-semibold tabular-nums">
            Page {pageNumber} / {numPages}
          </p>
          <button onClick={goToNextPage} disabled={pageNumber >= numPages} className="p-2 rounded-full hover:bg-gray-700 disabled:opacity-50">
            <ChevronRightIcon className="w-6 h-6" />
          </button>
        </footer>
      )}
    </div>
  );
};

export default PDFViewerScreen;