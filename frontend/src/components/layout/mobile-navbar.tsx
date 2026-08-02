"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, Search, Home, ShoppingBag, Heart, User, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { productService } from "@/services/product.service";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export function MobileNavbar() {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [isOpen, setIsOpen] = React.useState(false);
  const [debouncedSearch, setDebouncedSearch] = React.useState("");

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { data: searchData, isLoading: searchLoading } = useQuery({
    queryKey: ["mobile-search", debouncedSearch],
    queryFn: () => productService.getProducts({ search: debouncedSearch }),
    enabled: debouncedSearch.trim().length > 0,
  });

  const searchProducts = searchData?.products?.slice(0, 5) || [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setOpen(false);
    }
  };

  const handleProductClick = () => {
    setSearchQuery("");
    setIsOpen(false);
    setOpen(false);
  };

  const handleBlur = () => {
    setTimeout(() => setIsOpen(false), 200);
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant="ghost" size="icon" className="md:hidden" />}>
        <Menu className="h-5 w-5" />
        <span className="sr-only">Toggle Menu</span>
      </SheetTrigger>
      <SheetContent side="left" className="w-[300px] sm:w-[400px]">
        <SheetHeader className="text-left">
          <SheetTitle className="flex items-center gap-2">
            <div className="bg-primary text-primary-foreground p-1 rounded-md">
              <ShoppingBag className="h-4 w-4" />
            </div>
            Lumina
          </SheetTitle>
        </SheetHeader>
        <div className="py-6 flex flex-col gap-6">
          <div className="relative w-full">
            <form onSubmit={handleSearchSubmit} className="w-full">
              <div className="relative w-full">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search..."
                  value={searchQuery}
                  onFocus={() => setIsOpen(true)}
                  onBlur={handleBlur}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setIsOpen(true);
                  }}
                  className="w-full bg-muted/50 pl-9 rounded-xl"
                />
              </div>
            </form>

            {/* Mobile Autocomplete Dropdown */}
            {isOpen && searchQuery.trim().length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-card text-card-foreground border rounded-2xl shadow-xl z-50 max-h-[300px] overflow-y-auto divide-y">
                {searchLoading ? (
                  <div className="p-4 text-center text-xs text-muted-foreground flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin text-primary" />
                    Searching...
                  </div>
                ) : searchProducts.length === 0 ? (
                  <div className="p-4 text-center text-xs text-muted-foreground">
                    No products found
                  </div>
                ) : (
                  searchProducts.map((prod) => (
                    <Link
                      key={prod.id}
                      href={`/products/${prod.slug}`}
                      onClick={handleProductClick}
                      className="flex items-center gap-3 p-3 hover:bg-muted/50 transition-colors"
                    >
                      <div className="relative h-10 w-10 rounded-lg overflow-hidden border bg-muted flex-shrink-0">
                        <Image src={prod.image} alt={prod.title} fill className="object-cover" sizes="40px" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate">{prod.title}</p>
                        <p className="text-xs text-muted-foreground capitalize">{prod.category}</p>
                      </div>
                      <span className="text-sm font-bold shrink-0">Rs. {prod.price}</span>
                    </Link>
                  ))
                )}
              </div>
            )}
          </div>
          <nav className="flex flex-col gap-4">
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 text-lg font-medium text-muted-foreground hover:text-foreground"
            >
              <Home className="h-5 w-5" />
              Home
            </Link>
            <Link
              href="/products"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 text-lg font-medium text-muted-foreground hover:text-foreground"
            >
              <ShoppingBag className="h-5 w-5" />
              Products
            </Link>
            <Link
              href="/wishlist"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 text-lg font-medium text-muted-foreground hover:text-foreground"
            >
              <Heart className="h-5 w-5" />
              Wishlist
            </Link>
            <Link
              href="/profile"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 text-lg font-medium text-muted-foreground hover:text-foreground"
            >
              <User className="h-5 w-5" />
              Profile
            </Link>
          </nav>
        </div>
      </SheetContent>
    </Sheet>
  );
}
