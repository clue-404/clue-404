import Link from 'next/link';
import type { ButtonHTMLAttributes, ComponentProps } from 'react';
import { cn } from '@/utils/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'soft' | 'ghost';
export type ButtonSize = 'md' | 'sm';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-on-accent hover:brightness-110',
  secondary: 'border border-line-strong bg-surface text-ink hover:bg-surface-raised',
  soft: 'bg-surface-raised text-ink hover:brightness-125',
  ghost: 'text-ink-muted hover:bg-surface-raised hover:text-ink',
};

const sizes: Record<ButtonSize, string> = {
  md: 'h-11 px-5 text-body-sm',
  sm: 'h-8 px-3 text-caption',
};

export function buttonStyles(variant: ButtonVariant = 'secondary', size: ButtonSize = 'md') {
  return cn(
    'inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors duration-150',
    'disabled:pointer-events-none disabled:opacity-40',
    variants[variant],
    sizes[size],
  );
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

/** 화면의 핵심 행동(투표, 지목)은 primary를 한 화면에 하나만 쓴다. */
export function Button({
  variant = 'secondary',
  size = 'md',
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return <button type={type} className={cn(buttonStyles(variant, size), className)} {...props} />;
}

export interface ButtonLinkProps extends ComponentProps<typeof Link> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

/** 버튼처럼 보이는 페이지 이동 링크 */
export function ButtonLink({
  variant = 'secondary',
  size = 'md',
  className,
  ...props
}: ButtonLinkProps) {
  return <Link className={cn(buttonStyles(variant, size), className)} {...props} />;
}
