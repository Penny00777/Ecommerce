import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getProducts, getCategories } from "@/lib/server-fetch";
import { ArrowRight, Sparkles } from "lucide-react";
import Image from "next/image";
import { ProductCarousel } from "@/components/products/product-carousel";
import { HERO_IMAGE_URL } from "@/lib/product-images";

export default async function Home() {
  const [productsData, categories] = await Promise.all([
    getProducts({ page: 1, limit: 12 }),
    getCategories(),
  ]);

  const products = productsData.products;

  return (
    <div className="flex flex-col">
      {/* Hero with background image */}
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden">
        <Image
          src={HERO_IMAGE_URL}
          alt="Lumina fashion collection"
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-background" />

        <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
          <Badge
            variant="secondary"
            className="px-3 py-1 text-xs rounded-full flex gap-1 items-center bg-white/10 backdrop-blur-md border border-white/20 text-white shadow-xs mx-auto w-fit mb-6"
          >
            <Sparkles className="h-3 w-3" />
            New Collection Available
          </Badge>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight max-w-4xl mx-auto leading-tight text-white">
            Elevate Your Style with{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-white/70">
              Lumina
            </span>
          </h1>
          <p className="text-lg md:text-xl text-white/80 max-w-2xl mx-auto px-4 mt-6">
            Discover our latest premium collection designed for the modern lifestyle.
            Experience comfort and elegance in every piece.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-8">
            <Button size="lg" className="rounded-full px-8 shadow-lg" asChild>
              <Link href="/products">Shop Now</Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="rounded-full px-8 bg-white/10 backdrop-blur-sm border-white/30 text-white hover:bg-white/20 hover:text-white"
              asChild
            >
              <Link href="/products">Explore Collection</Link>
            </Button>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 flex flex-col gap-16">
        {/* Categories */}
        <section className="space-y-6">
          <div className="space-y-1">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Browse by Category</h2>
            <p className="text-sm text-muted-foreground">Find exactly what you are looking for.</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
            {categories.map((cat) => (
              <Button
                key={cat.id}
                variant="outline"
                className="h-20 rounded-xl flex flex-col gap-1 items-center justify-center p-3 hover:border-primary/50 hover:bg-muted/30 transition-all"
                asChild
              >
                <Link href={`/products?category=${cat.slug}`}>
                  <span className="font-semibold text-xs sm:text-sm capitalize text-center leading-tight">
                    {cat.name}
                  </span>
                </Link>
              </Button>
            ))}
          </div>
        </section>

        {/* All Products */}
        <section className="space-y-6">
          <div className="flex items-end justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Shop Our Collection</h2>
              <p className="text-sm text-muted-foreground">
                {products.length} products from our catalog
              </p>
            </div>
            <Button variant="ghost" className="gap-1 rounded-full text-xs font-semibold shrink-0" asChild>
              <Link href="/products">
                View all <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          {products.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <p>Products loading soon. Make sure the backend server is running.</p>
              <Button asChild className="mt-4 rounded-full">
                <Link href="/products">Browse Products</Link>
              </Button>
            </div>
          ) : (
            <ProductCarousel products={products} />
          )}
        </section>
      </div>
    </div>
  );
}
