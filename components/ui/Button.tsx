import type { ButtonHTMLAttributes, PropsWithChildren } from 'react';
import clsx from 'clsx';

type ButtonProps = PropsWithChildren<ButtonHTMLAttributes<HTMLButtonElement>> & {
  variant?: 'primary' | 'secondary' | 'ghost';
};

export default function Button(props: ButtonProps) {
  const { variant = 'primary', className, ...rest } = props;
  const base = 'inline-flex items-center justify-center rounded px-3 py-2 text-sm';
  const variants = {
    primary: 'bg-primary text-white hover:opacity-90',
    secondary: 'border border-gray-300 hover:bg-gray-50',
    ghost: 'hover:bg-gray-100'
  };
  return <button className={clsx(base, variants[variant], className)} {...rest} />;
}

