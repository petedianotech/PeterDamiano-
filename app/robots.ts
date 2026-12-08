import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/llms.txt'],
        disallow: ['/admin', '/admin/*', '/api/*'],
      },
      {
        userAgent: ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'anthropic-ai', 'PerplexityBot', 'Google-Extended'],
        allow: ['/', '/llms.txt'],
        disallow: ['/admin', '/api/*'],
      },
    ],
    sitemap: 'https://peterdamiano.vercel.app/sitemap.xml',
    host: 'https://peterdamiano.vercel.app',
  };
}
