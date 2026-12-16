import Image from "next/image";
import Link from "next/link";

type BrandMarkProps = {
  href?: string | null;
  size?: "sm" | "md" | "lg";
  /**
   * `horizontal`: pin + wordmark oficial ("Whe" Índigo + "Recipe" Laranja)
   * `tagline`: horizontal com a frase "o que eu faço com o que tenho aqui?"
   * `symbol`: somente o pin da tigela sorridente
   * `appIcon`: ícone quadrado com fundo Índigo
   * `negative`: versão horizontal negativa para fundos escuros (Carvão/Índigo)
   */
  variant?: "horizontal" | "tagline" | "symbol" | "appIcon" | "negative";
  className?: string;
};

const assetMap = {
  horizontal: {
    src: "/brand/wherecipe-logo-cor.svg",
    width: 1051,
    height: 239,
    alt: "WheRecipe",
    heights: { sm: "h-7", md: "h-9", lg: "h-12" },
  },
  negative: {
    src: "/brand/wherecipe-logo-negativo.svg",
    width: 1051,
    height: 239,
    alt: "WheRecipe",
    heights: { sm: "h-7", md: "h-9", lg: "h-12" },
  },
  tagline: {
    src: "/brand/wherecipe-logo-frase-cor.svg",
    width: 1051,
    height: 329,
    alt: "WheRecipe — o que eu faço com o que tenho aqui?",
    heights: { sm: "h-10", md: "h-14", lg: "h-20 sm:h-24" },
  },
  symbol: {
    src: "/brand/wherecipe-simbolo-cor.svg",
    width: 176,
    height: 231,
    alt: "WheRecipe",
    heights: { sm: "h-7", md: "h-10", lg: "h-16" },
  },
  appIcon: {
    src: "/brand/wherecipe-icone-app.svg",
    width: 1024,
    height: 1024,
    alt: "WheRecipe",
    heights: { sm: "h-9", md: "h-14", lg: "h-20 sm:h-24" },
  },
} as const;

export default function BrandMark({
  href = "/",
  size = "md",
  variant = "horizontal",
  className = "",
}: BrandMarkProps) {
  const asset = assetMap[variant];
  const rounded = variant === "appIcon" ? "rounded-2xl shadow-md" : "";

  const content = (
    <span className={`inline-flex items-center ${className}`}>
      <Image
        src={asset.src}
        alt={asset.alt}
        width={asset.width}
        height={asset.height}
        className={`w-auto ${asset.heights[size]} ${rounded}`}
        priority
      />
    </span>
  );

  if (!href) return content;

  return (
    <Link
      href={href}
      aria-label="WheRecipe — início"
      className="inline-flex items-center no-underline transition-opacity hover:opacity-90"
    >
      {content}
    </Link>
  );
}
