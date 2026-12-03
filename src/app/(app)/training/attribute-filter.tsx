'use client';

import { useRouter } from 'next/navigation';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const ALL = 'all';

export function AttributeFilter({
  categorySlug,
  attributes,
  value,
}: {
  categorySlug: string;
  attributes: { slug: string; name: string }[];
  value: string | null;
}) {
  const router = useRouter();
  const items = {
    [ALL]: 'All attributes',
    ...Object.fromEntries(attributes.map((a) => [a.slug, a.name])),
  };

  function onChange(next: string | null) {
    const qs = new URLSearchParams({ category: categorySlug });
    if (next && next !== ALL) qs.set('attribute', next);
    router.push(`/training?${qs}`);
  }

  return (
    <div className="flex items-center gap-2">
      <span id="attribute-filter-label" className="text-sm text-muted-foreground">
        Attribute
      </span>
      <Select
        items={items}
        value={value ?? ALL}
        onValueChange={(v) => onChange(v as string | null)}
      >
        <SelectTrigger className="min-w-48" aria-labelledby="attribute-filter-label">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>All attributes</SelectItem>
          {attributes.map((a) => (
            <SelectItem key={a.slug} value={a.slug}>
              {a.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
