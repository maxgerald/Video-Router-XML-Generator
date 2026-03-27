'use client';

import { useEffect, useCallback } from 'react';

interface UseGlobalDragDropOptions {
  onFileDrop: (files: FileList) => void;
  acceptedTypes?: string[];
  maxFiles?: number;
}

export function useGlobalDragDrop({
  onFileDrop,
  acceptedTypes = ['.csv', '.xlsx', '.xls'],
  maxFiles = 1
}: UseGlobalDragDropOptions) {
  
  const handleDragOver = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Add visual feedback
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'copy';
    }
  }, []);

  const handleDragEnter = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Add visual feedback
    document.body.classList.add('drag-over');
  }, []);

  const handleDragLeave = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Only remove visual feedback if leaving the entire window
    if (!e.relatedTarget || e.relatedTarget === document.body) {
      document.body.classList.remove('drag-over');
    }
  }, []);

  const handleDrop = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Remove visual feedback
    document.body.classList.remove('drag-over');
    
    const files = e.dataTransfer?.files;
    if (!files || files.length === 0) {
      return;
    }

    // Filter files by accepted types
    const acceptedFiles: File[] = [];
    for (let i = 0; i < Math.min(files.length, maxFiles); i++) {
      const file = files[i];
      const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
      
      if (acceptedTypes.includes(fileExtension)) {
        acceptedFiles.push(file);
      }
    }

    if (acceptedFiles.length > 0) {
      onFileDrop(acceptedFiles as any);
    }
  }, [onFileDrop, acceptedTypes, maxFiles]);

  useEffect(() => {
    // Add global event listeners
    document.addEventListener('dragover', handleDragOver);
    document.addEventListener('dragenter', handleDragEnter);
    document.addEventListener('dragleave', handleDragLeave);
    document.addEventListener('drop', handleDrop);

    // Cleanup
    return () => {
      document.removeEventListener('dragover', handleDragOver);
      document.removeEventListener('dragenter', handleDragEnter);
      document.removeEventListener('dragleave', handleDragLeave);
      document.removeEventListener('drop', handleDrop);
      document.body.classList.remove('drag-over');
    };
  }, [handleDragOver, handleDragEnter, handleDragLeave, handleDrop]);
}
