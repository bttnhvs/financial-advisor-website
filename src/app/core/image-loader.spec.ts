import { webpImageLoader } from './image-loader';

describe('webpImageLoader', () => {
  it('picks the smallest generated width that covers the request', () => {
    expect(webpImageLoader({ src: 'images/hero-kezfogas.jpg', width: 640 })).toBe('images/hero-kezfogas-800.webp');
    expect(webpImageLoader({ src: 'images/hero-kezfogas.jpg', width: 400 })).toBe('images/hero-kezfogas-400.webp');
  });

  it('falls back to the largest version without a width or above the largest', () => {
    expect(webpImageLoader({ src: 'images/hero-kezfogas.jpg' })).toBe('images/hero-kezfogas-1600.webp');
    expect(webpImageLoader({ src: 'images/kezfogas-oltony.jpg', width: 3000 })).toBe('images/kezfogas-oltony-1280.webp');
  });

  it('serves the small avatar size for the portrait', () => {
    expect(webpImageLoader({ src: 'images/babarczi-balazs-portre.webp', width: 144 })).toBe('images/babarczi-balazs-portre-160.webp');
  });

  it('leaves unknown images untouched', () => {
    expect(webpImageLoader({ src: 'logo.svg', width: 100 })).toBe('logo.svg');
  });
});
