import data from "@/lib/images.json";

const IMAGES = data as Record<string, { w: number; h: number; s: number[] }>;

export const src = (name: string, want = 9999) => {
  const s = IMAGES[name].s;
  return `/img/${name}-${s.find((w) => w >= want) ?? s[s.length - 1]}.webp`;
};

type Props = { name: string; alt: string; sizes: string; eager?: boolean; sync?: boolean; className?: string };

/** The files are already resized and compressed, so a plain img with srcset is all that is needed. */
export function Pic({ name, alt, sizes, eager = false, sync = false, className }: Props) {
  const i = IMAGES[name];
  return (
    <img className={className} src={src(name, 800)} srcSet={i.s.map((w) => `/img/${name}-${w}.webp ${w}w`).join(", ")} sizes={sizes}
      width={i.w} height={i.h} alt={alt} loading={eager ? "eager" : "lazy"} decoding={sync ? "sync" : "async"} />
  );
}
