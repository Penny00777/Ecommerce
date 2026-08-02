import Link from "next/link";
import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Star } from "lucide-react";
import { Product } from "@/types";
import { productImageUrl } from "@/lib/product-images";

interface ProductCardProps {
  product: Product;
  onAddToCart?: (productId: string) => void;
  isAdding?: boolean;
}

export function ProductCard({ product, onAddToCart, isAdding }: ProductCardProps) {
  const imageSrc = product.image.includes("picsum.photos")
    ? product.image
    : productImageUrl(product.slug);

  return (
    <Card className="overflow-hidden flex flex-col group shadow-sm border hover:shadow-lg transition-all duration-300 h-full">
      <Link href={`/products/${product.slug}`} className="block relative aspect-square bg-muted overflow-hidden">
        <Image
          src={imageSrc}
          alt={product.title}
          fill
          loading="lazy"
          className="object-cover group-hover:scale-105 transition-transform duration-500"
          sizes="(max-width: 640px) 50vw, 25vw"
        />
        {!product.inStock && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="bg-destructive text-destructive-foreground text-[10px] font-semibold px-2 py-1 rounded-full">
              Out of Stock
            </span>
          </div>
        )}
        {product.discountPrice && (
          <Badge className="absolute top-2 left-2 text-[10px] rounded-full">Sale</Badge>
        )}
      </Link>

      <CardHeader className="p-3 space-y-1 flex-1">
        <span className="text-[10px] text-muted-foreground uppercase font-semibold tracking-wider">
          {product.category}
        </span>
        <CardTitle className="text-sm font-semibold line-clamp-2 leading-snug">
          <Link href={`/products/${product.slug}`} className="hover:text-primary transition-colors">
            {product.title}
          </Link>
        </CardTitle>
        <div className="flex items-center gap-1 text-[10px] text-amber-500 font-semibold">
          <Star className="h-3 w-3 fill-current" />
          <span>{product.rating}</span>
        </div>
      </CardHeader>

      <CardContent className="p-3 pt-0 space-y-3">
        <div className="text-base font-bold">
          Rs. {product.price}
          {product.discountPrice && (
            <span className="text-xs font-normal text-muted-foreground line-through ml-1.5">
              Rs. {product.discountPrice}
            </span>
          )}
        </div>
        {onAddToCart && (
          <Button
            onClick={(e) => {
              e.preventDefault();
              onAddToCart(product.id);
            }}
            disabled={!product.inStock || isAdding}
            variant="outline"
            size="sm"
            className="w-full rounded-full text-xs h-8"
          >
            {isAdding ? "Adding..." : "Quick Add"}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
