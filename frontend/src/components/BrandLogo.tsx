interface BrandLogoProps {
  /** 'lockup' renders emblem + wordmark; 'mark' renders emblem only; 'wordmark' renders wordmark only. */
  variant?: 'lockup' | 'mark' | 'wordmark';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const MARK_HEIGHT: Record<NonNullable<BrandLogoProps['size']>, number> = {
  sm: 26,
  md: 32,
  lg: 44,
};

const TEXT_HEIGHT: Record<NonNullable<BrandLogoProps['size']>, number> = {
  sm: 22,
  md: 28,
  lg: 38,
};

export default function BrandLogo({ variant = 'lockup', size = 'md', className }: BrandLogoProps) {
  const markH = MARK_HEIGHT[size];
  const textH = TEXT_HEIGHT[size];

  return (
    <span className={className ? `brand-logo ${className}` : 'brand-logo'}>
      {variant !== 'wordmark' ? (
        <img
          src="/logo.png"
          alt={variant === 'mark' ? 'LexForge' : ''}
          aria-hidden={variant !== 'mark'}
          className="brand-logo-mark"
          style={{ height: markH, width: 'auto' }}
        />
      ) : null}
      {variant !== 'mark' ? (
        <img
          src="/logo-text.png"
          alt="LexForge — Analyze, Resolve, Comply"
          className="brand-logo-wordmark"
          style={{ height: textH, width: 'auto' }}
        />
      ) : null}
    </span>
  );
}
