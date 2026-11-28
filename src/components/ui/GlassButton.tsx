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
      className={cn(
        "group relative inline-flex items-center justify-center gap-1.5 h-10 px-5 rounded-full cursor-pointer neu-orange-btn text-white font-bold text-[11px] uppercase tracking-wider whitespace-nowrap shrink-0",
        className
      )}
      {...props}
    >
      <span className="relative z-10">{children}</span>
      <ChevronRight size={14} className="relative z-10 group-hover:translate-x-0.5 transition-transform" />
    </Component>
  );
}
