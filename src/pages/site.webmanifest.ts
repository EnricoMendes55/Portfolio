import { withBase } from '@/config';
export const GET = () =>
  new Response(
    JSON.stringify({
      name: 'Enrico Mendes Vienhage',
      short_name: 'EMV',
      start_url: withBase(''),
      scope: withBase(''),
      display: 'browser',
      background_color: '#101010',
      theme_color: '#101010',
      icons: [
        { src: withBase('apple-touch-icon.png'), sizes: '180x180', type: 'image/png' },
        { src: withBase('icon-512.png'), sizes: '512x512', type: 'image/png' },
      ],
    }),
    { headers: { 'Content-Type': 'application/manifest+json' } },
  );
