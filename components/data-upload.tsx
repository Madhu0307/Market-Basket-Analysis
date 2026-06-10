'use client';

import { useState, useRef } from 'react';
import { Upload, FileUp, Zap } from 'lucide-react';
import { generateSampleData, parseCSV, validateCSV } from '@/lib/sample-data';
import { Transaction } from '@/lib/algorithms';
import { Button } from '@/components/ui/button';

interface DataUploadProps {
  onDataLoad: (data: Transaction[]) => void;
  onError: (error: string) => void;
  transactionCount: number;
}

export default function DataUpload({
  onDataLoad,
  onError,
  transactionCount,
}: DataUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSampleData = () => {
    try {
      const data = generateSampleData(1000);
      onDataLoad(data);
    } catch (err) {
      onError('Failed to generate sample data');
    }
  };

  const handleFileUpload = async (file: File) => {
    try {
      const text = await file.text();
      const validation = validateCSV(text);

      if (!validation.valid) {
        onError(validation.error || 'Invalid CSV format');
        return;
      }

      const data = parseCSV(text);
      if (data.length === 0) {
        onError('No valid transactions found in CSV');
        return;
      }

      onDataLoad(data);
    } catch (err) {
      onError('Failed to parse CSV file');
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileUpload(files[0]);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (files && files.length > 0) {
      handleFileUpload(files[0]);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Sample Data Button */}
        <div
          onClick={handleSampleData}
          className="p-6 border border-primary/30 rounded-lg bg-card hover:bg-card/80 cursor-pointer transition-all hover:border-primary/60 group"
        >
          <div className="flex items-start gap-4">
            <div className="p-3 bg-primary/20 rounded-lg group-hover:bg-primary/30 transition-colors">
              <Zap className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-foreground mb-1">
                Sample Data
              </h3>
              <p className="text-sm text-muted-foreground mb-3">
                Load 1,000 realistic grocery transactions
              </p>
              <Button
                size="sm"
                variant="outline"
                onClick={(e) => {
                  e.stopPropagation();
                  handleSampleData();
                }}
              >
                Load Sample
              </Button>
            </div>
          </div>
        </div>

        {/* Upload File Button */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`p-6 border-2 border-dashed rounded-lg transition-all cursor-pointer ${
            isDragging
              ? 'border-primary bg-primary/10'
              : 'border-muted/50 bg-card hover:border-primary/50'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleInputChange}
            className="hidden"
          />

          <div className="flex flex-col items-center gap-2 text-center">
            <div className="p-3 bg-primary/20 rounded-lg">
              <FileUp className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Upload CSV</h3>
              <p className="text-sm text-muted-foreground">
                Drag and drop or click to browse
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Info Section */}
      {transactionCount > 0 && (
        <div className="p-4 bg-accent/20 border border-accent/30 rounded-lg">
          <p className="text-sm text-accent-foreground">
            Loaded <span className="font-semibold">{transactionCount}</span>{' '}
            transactions. Adjust parameters below and run analysis.
          </p>
        </div>
      )}

      {/* CSV Format Info */}
      <div className="p-4 bg-muted/20 border border-muted/30 rounded-lg">
        <h4 className="text-sm font-semibold text-foreground mb-2">
          CSV Format
        </h4>
        <p className="text-xs text-muted-foreground mb-2">
          Each row should be one transaction with items separated by commas, or
          one item per line:
        </p>
        <code className="text-xs bg-background p-2 rounded block text-primary overflow-x-auto">
          {`Milk,Bread,Eggs\nChicken,Rice\nApples,Oranges`}
        </code>
      </div>
    </div>
  );
}
