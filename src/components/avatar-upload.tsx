'use client';

import React, { useState, useRef } from 'react';
import { Upload, CheckCircle2, AlertTriangle, User } from 'lucide-react';
import { useApp } from '@/lib/store/app-context';

export function AvatarUpload() {
  const { currentUser, updateProfile } = useApp();
  const [preview, setPreview] = useState<string | null>(currentUser?.avatar_url || null);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Strict client validation
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setMessage({
        type: 'error',
        text: 'Invalid file format. Only JPEG, PNG, and WebP images are allowed.',
      });
      return;
    }

    // 2MB size limit
    const MAX_SIZE = 2 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      setMessage({
        type: 'error',
        text: 'File size exceeds 2MB limit. Please select a smaller photo.',
      });
      return;
    }

    setIsUploading(true);
    setMessage(null);

    try {
      // Create local object URL for preview & strip EXIF via HTML Canvas redraw
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const maxDim = 400;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > maxDim) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            }
          } else {
            if (height > maxDim) {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            // Draw strips EXIF metadata
            ctx.drawImage(img, 0, 0, width, height);
            const sanitizedDataUrl = canvas.toDataURL('image/webp', 0.9);
            setPreview(sanitizedDataUrl);

            // Update in app state (and avatars bucket)
            updateProfile({ avatarUrl: sanitizedDataUrl });
            setMessage({
              type: 'success',
              text: 'Avatar updated and sanitized successfully!',
            });
          }
          setIsUploading(false);
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    } catch {
      setIsUploading(false);
      setMessage({ type: 'error', text: 'Error processing avatar image.' });
    }
  };

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/50 dark:bg-neutral-900/50">
      {/* Avatar Preview */}
      <div className="relative group">
        <img
          src={preview || `https://api.dicebear.com/7.x/identicon/svg?seed=${currentUser?.username || 'user'}`}
          alt="Avatar Preview"
          className="w-24 h-24 rounded-full border-2 border-neutral-300 dark:border-neutral-700 object-cover bg-neutral-200 dark:bg-neutral-800 shadow-sm"
        />
        {isUploading && (
          <div className="absolute inset-0 bg-neutral-950/60 rounded-full flex items-center justify-center text-[10px] text-neutral-100 font-bold">
            Processing...
          </div>
        )}
      </div>

      {/* Upload Controls & Specifications */}
      <div className="space-y-2 flex-1 text-center sm:text-left">
        <div className="space-y-0.5">
          <h4 className="font-bold text-sm text-neutral-900 dark:text-neutral-100">
            Profile Avatar Image
          </h4>
          <p className="text-xs text-neutral-500">
            JPG, PNG or WebP format. Maximum file size: 2.0MB. EXIF metadata is automatically stripped.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="px-3.5 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-xs font-semibold text-neutral-900 dark:text-neutral-100 transition-colors flex items-center gap-1.5 shadow-xs"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Choose New Photo</span>
          </button>
        </div>

        {message && (
          <div className={`text-xs flex items-center gap-1.5 font-medium ${
            message.type === 'success' ? 'text-neutral-800 dark:text-neutral-200' : 'text-neutral-600 dark:text-neutral-400'
          }`}>
            {message.type === 'success' ? (
              <CheckCircle2 className="w-3.5 h-3.5" />
            ) : (
              <AlertTriangle className="w-3.5 h-3.5" />
            )}
            <span>{message.text}</span>
          </div>
        )}
      </div>
    </div>
  );
}
