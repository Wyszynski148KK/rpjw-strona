export const imageSizes = {
  heroPortrait: '(min-width: 1021px) 400px, (min-width: 641px) 340px, calc(100vw - 54px)',
  aboutPhoto:
    '(min-width: 1200px) 420px, (min-width: 1021px) 34vw, (min-width: 641px) 480px, calc(100vw - 54px)',
  pagePortrait: '(min-width: 1021px) 480px, (min-width: 641px) 480px, calc(100vw - 54px)',
  card: '(min-width: 1021px) 360px, (min-width: 768px) 50vw, calc(100vw - 56px)',
  featuredPost: '(min-width: 1021px) 560px, calc(100vw - 56px)',
  gallery: '(min-width: 1021px) 380px, (min-width: 641px) 50vw, 100vw',
} as const
