import Image from 'next/image';
import { photos, type PhotoName } from '@/lib/content/v2-photos';

/** A render from public/photos, with its real size so nothing jumps while it loads. */
export default function Photo({ name, alt = '', sizes = '100vw', className, priority }: { name: PhotoName; alt?: string; sizes?: string; className?: string; priority?: boolean }) {
  const [width, height] = photos[name];
  return <Image src={`/photos/${name}.webp`} alt={alt} width={width} height={height} sizes={sizes} className={className} priority={priority} quality={86} />;
}
