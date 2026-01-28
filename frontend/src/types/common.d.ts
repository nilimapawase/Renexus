declare module '../../components/common' {
  import { FC, ReactNode } from 'react';

  interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline' | 'danger';
    size?: 'sm' | 'md' | 'lg';
    fullWidth?: boolean;
    children: ReactNode;
  }

  interface CardProps {
    className?: string;
    children: ReactNode;
  }

  interface BadgeProps {
    color?: string;
    className?: string;
    children: ReactNode;
  }

  interface AvatarProps {
    src: string;
    alt: string;
    size?: 'sm' | 'md' | 'lg';
    className?: string;
  }

  interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: ReactNode;
    className?: string;
  }

  interface ProgressProps {
    value: number;
    max: number;
    className?: string;
  }

  interface TooltipProps {
    content: string;
    children: ReactNode;
    position?: 'top' | 'bottom' | 'left' | 'right';
    className?: string;
  }

  export const Button: FC<ButtonProps>;
  export const Card: FC<CardProps>;
  export const Badge: FC<BadgeProps>;
  export const Avatar: FC<AvatarProps>;
  export const Modal: FC<ModalProps>;
  export const Progress: FC<ProgressProps>;
  export const Tooltip: FC<TooltipProps>;
} 