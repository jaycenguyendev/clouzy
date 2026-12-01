import { LocaleProvider } from '@/lib/LocaleProvider';

export function ViLocale({ children }: { children: React.ReactNode }) {
  return <LocaleProvider locale="vi">{children}</LocaleProvider>;
}
