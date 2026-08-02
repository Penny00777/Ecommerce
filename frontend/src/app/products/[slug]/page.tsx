"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { useProductBySlug } from "@/hooks/useProducts";
import { useAddToCart } from "@/hooks/useCart";
import { useProductReviews, useAddReview, useDeleteReview } from "@/hooks/useReviews";
import { useUserStore } from "@/store/useUserStore";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Star,
  ArrowLeft,
  ShoppingBag,
  Send,
  Trash2,
  ShieldAlert,
  Truck,
  RotateCcw,
  Check,
} from "lucide-react";
import Image from "next/image";
import { productImageUrl } from "@/lib/product-images";

const COLORS = ["Black", "Navy", "White", "Beige"];

function getSizesForCategory(category: string): string[] {
  if (category === "footwear") return ["7", "8", "9", "10", "11", "12"];
  if (["watches", "accessories", "bags"].includes(category)) return ["One Size"];
  return ["XS", "S", "M", "L", "XL", "XXL"];
}

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;
  const { user, isAuthenticated } = useUserStore();

  const [quantity, setQuantity] = React.useState(1);
  const [selectedSize, setSelectedSize] = React.useState("");
  const [selectedColor, setSelectedColor] = React.useState(COLORS[0]);
  const [activeTab, setActiveTab] = React.useState<"description" | "details" | "shipping">("description");
  const [rating, setRating] = React.useState(5);
  const [comment, setComment] = React.useState("");
  const [addedToCart, setAddedToCart] = React.useState(false);

  const { data: product, isLoading: productLoading, isError } = useProductBySlug(slug);
  const { data: reviews, isLoading: reviewsLoading } = useProductReviews(product?.id || "");

  const addToCartMutation = useAddToCart();
  const addReviewMutation = useAddReview();
  const deleteReviewMutation = useDeleteReview();

  const sizes = product ? getSizesForCategory(product.category) : [];

  React.useEffect(() => {
    if (sizes.length > 0 && !selectedSize) {
      setSelectedSize(sizes.includes("M") ? "M" : sizes[0]);
    }
  }, [sizes, selectedSize]);

  const imageSrc = product
    ? product.image.includes("picsum.photos")
      ? product.image
      : productImageUrl(product.slug, 800, 800)
    : "";

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      router.push(`/login?redirect=/products/${slug}`);
      return;
    }
    if (!product) return;
    addToCartMutation.mutate(
      { productId: product.id, quantity },
      {
        onSuccess: () => {
          setAddedToCart(true);
          setTimeout(() => setAddedToCart(false), 2500);
        },
      }
    );
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || comment.trim().length < 3) return;
    addReviewMutation.mutate(
      { productId: product.id, rating, comment },
      { onSuccess: () => { setComment(""); setRating(5); } }
    );
  };

  if (productLoading) {
    return (
      <div className="container mx-auto px-4 py-12 space-y-8">
        <Skeleton className="h-8 w-32 rounded-full" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <Skeleton className="aspect-square w-full rounded-3xl" />
          <div className="space-y-6">
            <Skeleton className="h-4 w-1/4" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-32 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="container mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold">Product not found</h2>
        <p className="text-muted-foreground">The product you are looking for does not exist.</p>
        <Button asChild className="rounded-full">
          <Link href="/products">Back to Shop</Link>
        </Button>
      </div>
    );
  }

  const userHasReviewed = reviews?.some((r) => r.userId === user?.id);
  const savings = product.discountPrice ? product.price - product.discountPrice : 0;

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-12">
      <Link
        href="/products"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to products
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start">
        {/* Large product image */}
        <div className="space-y-4 lg:sticky lg:top-24">
          <div className="relative aspect-square rounded-3xl overflow-hidden bg-muted border shadow-sm">
            <Image
              src={imageSrc}
              alt={product.title}
              fill
              priority
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            {!product.inStock && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <span className="bg-destructive text-destructive-foreground text-sm font-semibold px-4 py-2 rounded-full">
                  Out of Stock
                </span>
              </div>
            )}
          </div>
          <div className="grid grid-cols-4 gap-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="relative aspect-square rounded-xl overflow-hidden border bg-muted opacity-80">
                <Image
                  src={productImageUrl(`${product.slug}-${i}`, 200, 200)}
                  alt={`${product.title} view ${i + 1}`}
                  fill
                  className="object-cover"
                  sizes="100px"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Product info */}
        <div className="space-y-6">
          <div className="space-y-3">
            <Badge variant="secondary" className="capitalize rounded-full px-3">
              {product.category}
            </Badge>
            <h1 className="text-3xl lg:text-4xl font-bold tracking-tight leading-tight">
              {product.title}
            </h1>
            <div className="flex items-center gap-3">
              <div className="flex items-center text-amber-500 gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${i < Math.round(product.rating) ? "fill-current" : "text-muted"}`}
                  />
                ))}
              </div>
              <span className="text-sm font-semibold">{product.rating}</span>
              <span className="text-sm text-muted-foreground">({reviews?.length || 0} reviews)</span>
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold">Rs. {product.price}</span>
            {product.discountPrice && (
              <>
                <span className="text-xl text-muted-foreground line-through">Rs. {product.discountPrice}</span>
                <Badge variant="destructive" className="rounded-full">Save Rs. {savings}</Badge>
              </>
            )}
          </div>

          <p className="text-muted-foreground leading-relaxed">{product.description}</p>

          <Separator />

          {/* Size selector */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">Size: {selectedSize}</span>
              <button type="button" className="text-xs text-primary hover:underline">Size guide</button>
            </div>
            <div className="flex flex-wrap gap-2">
              {sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSelectedSize(size)}
                  className={`min-w-12 h-10 px-3 rounded-lg border text-sm font-medium transition-all cursor-pointer ${
                    selectedSize === size
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Color selector */}
          <div className="space-y-3">
            <span className="text-sm font-semibold">Color: {selectedColor}</span>
            <div className="flex flex-wrap gap-2">
              {COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  className={`px-4 h-9 rounded-full border text-xs font-medium transition-all cursor-pointer ${
                    selectedColor === color
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border hover:border-primary/40"
                  }`}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>

          <Separator />

          {/* Quantity + Add to cart */}
          {product.inStock ? (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <span className="text-sm font-semibold">Quantity</span>
                <div className="flex items-center border rounded-lg h-10">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-4 h-full hover:bg-muted font-bold cursor-pointer"
                  >
                    −
                  </button>
                  <span className="px-4 text-sm font-bold min-w-[2rem] text-center">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    className="px-4 h-full hover:bg-muted font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>
                <span className="text-xs text-muted-foreground">{product.stock} in stock</span>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  onClick={handleAddToCart}
                  disabled={addToCartMutation.isPending}
                  size="lg"
                  className="flex-1 rounded-full gap-2 h-12"
                >
                  {addedToCart ? (
                    <>
                      <Check className="h-5 w-5" />
                      Added to Cart!
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-5 w-5" />
                      {addToCartMutation.isPending ? "Adding..." : "Add to Cart"}
                    </>
                  )}
                </Button>
                <Button asChild variant="outline" size="lg" className="rounded-full h-12">
                  <Link href="/checkout">Buy Now</Link>
                </Button>
              </div>
            </div>
          ) : (
            <div className="bg-destructive/10 text-destructive text-sm p-4 rounded-xl border border-destructive/20 flex gap-2 items-center">
              <ShieldAlert className="h-5 w-5 shrink-0" />
              This product is currently out of stock.
            </div>
          )}

          {/* Trust badges */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground p-3 rounded-xl bg-muted/50">
              <Truck className="h-4 w-4 text-primary shrink-0" />
              Free shipping over Rs. 100
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground p-3 rounded-xl bg-muted/50">
              <RotateCcw className="h-4 w-4 text-primary shrink-0" />
              30-day easy returns
            </div>
          </div>
        </div>
      </div>

      {/* Info tabs */}
      <div className="space-y-6">
        <div className="flex gap-1 border-b">
          {(["description", "details", "shipping"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2.5 text-sm font-medium capitalize border-b-2 transition-colors cursor-pointer ${
                activeTab === tab
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="prose prose-sm max-w-none text-muted-foreground">
          {activeTab === "description" && (
            <p className="leading-relaxed">{product.description}</p>
          )}
          {activeTab === "details" && (
            <ul className="space-y-2 list-none p-0">
              <li><strong>Category:</strong> {product.category}</li>
              <li><strong>SKU:</strong> LUM-{product.id.slice(0, 8).toUpperCase()}</li>
              <li><strong>Material:</strong> Premium quality fabric</li>
              <li><strong>Care:</strong> Machine wash cold, tumble dry low</li>
              <li><strong>Origin:</strong> Designed in Nepal</li>
            </ul>
          )}
          {activeTab === "shipping" && (
            <ul className="space-y-2 list-none p-0">
              <li>Standard delivery: 3–5 business days (Rs. 15)</li>
              <li>Express delivery: 1–2 business days (Rs. 25)</li>
              <li>Free shipping on orders over Rs. 100</li>
              <li>Cash on Delivery available across Nepal</li>
            </ul>
          )}
        </div>
      </div>

      <Separator />

      {/* Reviews */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-6">
          <h2 className="text-2xl font-bold">Customer Reviews</h2>
          {reviewsLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-20 w-full rounded-xl" />
              <Skeleton className="h-20 w-full rounded-xl" />
            </div>
          ) : !reviews?.length ? (
            <p className="text-sm text-muted-foreground">No reviews yet. Be the first!</p>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => (
                <div key={review.id} className="border p-4 rounded-2xl bg-card space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-sm">{review.userName}</h4>
                      <div className="flex text-amber-500 gap-0.5 mt-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={`h-3 w-3 ${i < review.rating ? "fill-current" : "text-muted"}`} />
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </span>
                      {(review.userId === user?.id || user?.role === "ADMIN") && (
                        <button
                          type="button"
                          onClick={() => deleteReviewMutation.mutate({ id: review.id, productId: product.id })}
                          className="p-1 text-muted-foreground hover:text-destructive rounded"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">{review.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Write a Review</CardTitle>
            </CardHeader>
            <CardContent>
              {!isAuthenticated ? (
                <div className="text-center py-4 space-y-3">
                  <p className="text-sm text-muted-foreground">Sign in to leave a review.</p>
                  <Button asChild size="sm" className="rounded-full">
                    <Link href={`/login?redirect=/products/${slug}`}>Sign In</Link>
                  </Button>
                </div>
              ) : userHasReviewed ? (
                <p className="text-sm text-muted-foreground text-center py-4">You already reviewed this product.</p>
              ) : (
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div className="flex gap-1 text-amber-500">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button key={star} type="button" onClick={() => setRating(star)} className="cursor-pointer">
                        <Star className={`h-6 w-6 ${star <= rating ? "fill-current" : "text-muted"}`} />
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={4}
                    placeholder="Share your experience..."
                    className="w-full text-sm rounded-lg border px-3 py-2 bg-transparent"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    required
                  />
                  <Button type="submit" disabled={addReviewMutation.isPending} className="w-full rounded-full gap-2">
                    <Send className="h-4 w-4" />
                    Submit Review
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
