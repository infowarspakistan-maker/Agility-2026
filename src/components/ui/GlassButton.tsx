import React from 'react';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { Link } from 'react-router-dom';

interface GlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  className?: string;
  as?: any;
  to?: string;
  href?: string;
}

export function GlassButton({ children, className, as, to, href, ...props }: GlassButtonProps) {
  let Component: any = "button";
  if (to) Component = Link;
  else if (href) Component = "a";
  else if (as) Component = as;

  return (
    <Component 
      to={to}
      href={href}
      className={cn("group relative inline-flex items-center h-10 rounded-full cursor-pointer transition-transform hover:scale-105 active:scale-95", className)}
      {...props}
    >
      {/* Base Orange Background */}
      <div className="absolute inset-0 bg-orange-500 rounded-full shadow-[inset_0_-2px_4px_rgba(0,0,0,0.2)]" />
      
      {/* Chevron Icon Container */}
      <div className="absolute left-0 top-0 bottom-0 w-10 flex items-center justify-center text-orange-100 group-hover:text-white transition-colors z-0">
        <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
      </div>
      
      {/* Glassmorphism Foreground */}
      <div className="relative ml-8 h-full rounded-full bg-white/20 backdrop-blur-md border border-white/40 shadow-[inset_0_2px_4px_rgba(255,255,255,0.6),_inset_0_-2px_4px_rgba(0,0,0,0.1),_0_4px_12px_rgba(0,0,0,0.2)] flex items-center justify-center px-5 transition-all group-hover:bg-white/30 text-slate-900 font-bold overflow-hidden min-w-[100px] text-[11px] uppercase tracking-wider">
        <span className="relative z-10 drop-shadow-sm">{children}</span>
      </div>
    </Component>
  );
}
