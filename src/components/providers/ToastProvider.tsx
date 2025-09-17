'use client';

import React from 'react';
import { Toaster } from 'react-hot-toast';

export const ToastProvider: React.FC = () => {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 4000,
        style: {
          background: '#FEFCFB',
          color: '#0A1128',
          border: '1px solid #034078',
          borderRadius: '8px',
          padding: '12px 16px',
          fontSize: '14px',
          fontWeight: '500',
          boxShadow: '0 4px 12px rgba(10, 17, 40, 0.15)',
        },
        success: {
          duration: 3000,
          style: {
            background: '#FEFCFB',
            color: '#0A1128',
            border: '1px solid #1282A2',
          },
          iconTheme: {
            primary: '#1282A2',
            secondary: '#FEFCFB',
          },
        },
        error: {
          duration: 5000,
          style: {
            background: '#FEFCFB',
            color: '#0A1128',
            border: '1px solid #dc2626',
          },
          iconTheme: {
            primary: '#dc2626',
            secondary: '#FEFCFB',
          },
        },
        loading: {
          style: {
            background: '#FEFCFB',
            color: '#034078',
            border: '1px solid #034078',
          },
          iconTheme: {
            primary: '#034078',
            secondary: '#FEFCFB',
          },
        },
      }}
    />
  );
}; 