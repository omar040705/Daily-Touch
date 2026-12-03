import Link from 'next/link';
import { cn } from '@/lib/utils';

/** The page title block used on every screen: a small mono eyebrow, a big display title, a line of help. */
export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  back,
  className,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  back?: { href: string; label: string };
  className?: string;
}) {
  return (
    <div className={cn('space-y-3', className)}>
      {back && (
        <Link href={back.href} className="text-sm text-muted-foreground hover:text-foreground">
          ← {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          {eyebrow && (
            <p className="font-mono text-xs tracking-[0.16em] text-primary uppercase">{eyebrow}</p>
          )}
          <h1 className="mt-1 font-display text-5xl leading-[0.95] font-black tracking-tight uppercase sm:text-6xl">
            {title}
          </h1>
          {description && <p className="mt-3 max-w-2xl text-muted-foreground">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </div>
  );
}

/** A section heading in the display face. */
export function SectionTitle({
  children,
  className,
  id,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <h2
      id={id}
      className={cn('font-display text-3xl leading-none font-extrabold uppercase', className)}
    >
      {children}
    </h2>
  );
}
