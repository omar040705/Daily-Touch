import Link from 'next/link';
import { cn } from '@/lib/utils';

/** "DAILYTOUCH" with the second word in the accent colour. */
export function Wordmark({ href = '/', className }: { href?: string; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        'font-display text-[1.7rem] leading-none font-black tracking-wide text-foreground uppercase',
        className,
      )}
    >
      Daily<span className="text-primary">Touch</span>
    </Link>
  );
}
