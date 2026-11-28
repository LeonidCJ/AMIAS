'use client';

import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface PasswordFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  minLength?: number;
  autoComplete?: string;
  icon?: React.ReactNode;
  inputClassName?: string;
  feedback?: { type: 'error' | 'success'; text: string };
}

export const PasswordField: React.FC<PasswordFieldProps> = ({
  label,
  value,
  onChange,
  placeholder = '••••••••',
  required = false,
  minLength,
  autoComplete,
  icon,
  inputClassName = 'h-11',
  feedback,
}) => {
  const [showPassword, setShowPassword] = useState(false);

  const borderClass =
    feedback?.type === 'error'
      ? 'border-red-400 focus:border-red-500'
      : feedback?.type === 'success'
        ? 'border-emerald-500 focus:border-emerald-600'
        : 'border-[#cccccc] focus:border-[#C9A45C]';

  return (
    <div className="space-y-1.5">
      <label className="text-[11px] uppercase tracking-wider font-semibold text-neutral-700 flex items-center gap-1.5">
        {icon}
        <span>{label}</span>
      </label>
      <div className="relative">
        <input
          type={showPassword ? 'text' : 'password'}
          required={required}
          minLength={minLength}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`w-full pl-3.5 pr-10 border text-xs focus:outline-none rounded-xl font-sans transition-colors ${borderClass} ${inputClassName}`}
        />
        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          aria-label={showPassword ? `Ocultar ${label}` : `Mostrar ${label}`}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-neutral-400 hover:text-[#121212] transition cursor-pointer"
        >
          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
      {feedback && (
        <p
          className={`text-[11px] font-medium ${
            feedback.type === 'error' ? 'text-red-600' : 'text-emerald-700'
          }`}
        >
          {feedback.text}
        </p>
      )}
    </div>
  );
};
