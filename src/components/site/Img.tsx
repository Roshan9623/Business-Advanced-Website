import Image from 'next/image';

interface Props { src?: string; alt: string; className?: string; priority?: boolean; sizes?: string }

/** Optimised image wrapper. Parent controls size via className (e.g. "aspect-[4/3] w-full"). */
export default function Img({ src, alt, className = '', priority, sizes = '(max-width: 768px) 100vw, 33vw' }: Props) {
  if (!src) {
    return <div role="img" aria-label={alt} className={`bg-gradient-to-br from-brand/25 to-accent/25 ${className}`} />;
  }
  const pos = /\babsolute\b/.test(className) ? '' : 'relative';
  const optimisable = /^https:\/\/res\.cloudinary\.com\//.test(src) && !src.endsWith('.svg');
  return (
    <div className={`${pos} overflow-hidden ${className}`}>
      {optimisable ? (
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover transition-transform duration-700 group-hover:scale-105" />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} loading={priority ? 'eager' : 'lazy'} decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
      )}
    </div>
  );
}
