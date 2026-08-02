"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCart } from "@/hooks/useCart";
import { useCreateOrder } from "@/hooks/useOrders";
import { useUserStore } from "@/store/useUserStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Loader2,
  CheckCircle2,
  ArrowLeft,
  MapPin,
  Truck,
  ShieldCheck,
  Banknote,
  Wallet,
} from "lucide-react";
import Image from "next/image";

const checkoutSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  phone: z.string().min(10, "Enter a valid phone number"),
  street: z.string().min(5, "Street address must be at least 5 characters"),
  city: z.string().min(2, "City must be at least 2 characters"),
  state: z.string().min(2, "State must be at least 2 characters"),
  zip: z.string().min(4, "Invalid ZIP/Postal code"),
  country: z.string().min(2, "Country must be at least 2 characters"),
});

type CheckoutInput = z.infer<typeof checkoutSchema>;
type PaymentMethod = "ESEWA" | "COD";

export default function CheckoutPage() {
  const router = useRouter();
  const { isAuthenticated } = useUserStore();
  const { data: items = [], isLoading: cartLoading } = useCart();
  const createOrderMutation = useCreateOrder();

  const [paymentMethod, setPaymentMethod] = React.useState<PaymentMethod>("ESEWA");
  const [isSuccess, setIsSuccess] = React.useState(false);
  const [orderId, setOrderId] = React.useState<string | null>(null);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [isProcessingPayment, setIsProcessingPayment] = React.useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutInput>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      street: "",
      city: "",
      state: "",
      zip: "",
      country: "Nepal",
    },
  });

  React.useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login?redirect=/checkout");
    }
  }, [isAuthenticated, router]);

  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
  const shipping = subtotal > 0 ? 15 : 0;
  const tax = Math.round(subtotal * 0.08);
  const total = subtotal + shipping + tax;

  const onSubmit = async (data: CheckoutInput) => {
    setErrorMessage(null);
    setIsProcessingPayment(true);

    const shippingAddress = {
      fullName: data.fullName,
      phone: data.phone,
      city: data.city,
      state: data.state,
      country: data.country,
      postalCode: data.zip,
    };

    // Simulate payment processing delay for eSewa
    if (paymentMethod === "ESEWA") {
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }

    createOrderMutation.mutate(
      { shippingAddress, paymentMethod },
      {
        onSuccess: (result) => {
          setOrderId(result.order.id);
          setIsSuccess(true);
          setIsProcessingPayment(false);
        },
        onError: (err: any) => {
          setErrorMessage(err.response?.data?.message || "An error occurred while placing your order.");
          setIsProcessingPayment(false);
        },
      }
    );
  };

  if (cartLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-lg mx-auto gap-6">
        <div className="bg-green-500/10 p-5 rounded-full text-green-600">
          <CheckCircle2 className="h-20 w-20" />
        </div>
        <div className="space-y-2">
          <h2 className="text-3xl font-bold tracking-tight">Order Confirmed!</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {paymentMethod === "ESEWA"
              ? "Your eSewa payment was processed successfully."
              : "Your Cash on Delivery order has been placed successfully."}
          </p>
        </div>
        {orderId && (
          <Badge variant="secondary" className="text-sm px-4 py-1.5 rounded-full">
            Order ID: {orderId.slice(0, 8).toUpperCase()}
          </Badge>
        )}
        <div className="flex flex-col sm:flex-row gap-3 w-full max-w-sm">
          <Button asChild className="rounded-full flex-1">
            <Link href="/products">Continue Shopping</Link>
          </Button>
          <Button asChild variant="outline" className="rounded-full flex-1">
            <Link href="/">Back to Home</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center gap-4">
        <div className="bg-muted p-4 rounded-full">
          <Truck className="h-10 w-10 text-muted-foreground" />
        </div>
        <h3 className="font-semibold text-xl">Your cart is empty</h3>
        <p className="text-sm text-muted-foreground max-w-xs">
          Add items to your cart before proceeding to checkout.
        </p>
        <Button asChild className="rounded-full">
          <Link href="/products">Browse Products</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link
          href="/products"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8"
        >
          <ArrowLeft className="h-4 w-4" />
          Continue shopping
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Checkout</h1>
          <p className="text-muted-foreground text-sm mt-1">Complete your order in a few simple steps</p>
        </div>

        {/* Progress steps */}
        <div className="flex items-center gap-2 mb-10 text-sm">
          <span className="flex items-center gap-1.5 font-medium text-primary">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs">1</span>
            Shipping
          </span>
          <div className="h-px flex-1 bg-border max-w-12" />
          <span className="flex items-center gap-1.5 font-medium text-primary">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs">2</span>
            Payment
          </span>
          <div className="h-px flex-1 bg-border max-w-12" />
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <span className="flex h-6 w-6 items-center justify-center rounded-full border text-xs">3</span>
            Confirm
          </span>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-6">
              {errorMessage && (
                <div className="bg-destructive/10 text-destructive text-sm p-4 rounded-xl border border-destructive/20">
                  {errorMessage}
                </div>
              )}

              {/* Shipping */}
              <Card className="shadow-sm border-0 ring-1 ring-border/50">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-primary" />
                    Shipping Address
                  </CardTitle>
                  <CardDescription>Where should we deliver your order?</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-muted-foreground" htmlFor="fullName">Full Name</label>
                      <Input id="fullName" placeholder="John Doe" {...register("fullName")} className={errors.fullName ? "border-destructive" : ""} />
                      {errors.fullName && <p className="text-xs text-destructive">{errors.fullName.message}</p>}
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-muted-foreground" htmlFor="phone">Phone Number</label>
                      <Input id="phone" placeholder="98XXXXXXXX" {...register("phone")} className={errors.phone ? "border-destructive" : ""} />
                      {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-muted-foreground" htmlFor="street">Street Address</label>
                    <Input id="street" placeholder="Ward 5, Thamel" {...register("street")} className={errors.street ? "border-destructive" : ""} />
                    {errors.street && <p className="text-xs text-destructive">{errors.street.message}</p>}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-muted-foreground" htmlFor="city">City</label>
                      <Input id="city" placeholder="Kathmandu" {...register("city")} className={errors.city ? "border-destructive" : ""} />
                      {errors.city && <p className="text-xs text-destructive">{errors.city.message}</p>}
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-muted-foreground" htmlFor="state">Province</label>
                      <Input id="state" placeholder="Bagmati" {...register("state")} className={errors.state ? "border-destructive" : ""} />
                      {errors.state && <p className="text-xs text-destructive">{errors.state.message}</p>}
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-muted-foreground" htmlFor="zip">Postal Code</label>
                      <Input id="zip" placeholder="44600" {...register("zip")} className={errors.zip ? "border-destructive" : ""} />
                      {errors.zip && <p className="text-xs text-destructive">{errors.zip.message}</p>}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-muted-foreground" htmlFor="country">Country</label>
                    <Input id="country" placeholder="Nepal" {...register("country")} className={errors.country ? "border-destructive" : ""} />
                    {errors.country && <p className="text-xs text-destructive">{errors.country.message}</p>}
                  </div>
                </CardContent>
              </Card>

              {/* Payment Method */}
              <Card className="shadow-sm border-0 ring-1 ring-border/50">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Wallet className="h-5 w-5 text-primary" />
                    Payment Method
                  </CardTitle>
                  <CardDescription>Choose how you would like to pay</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("ESEWA")}
                    className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left cursor-pointer ${
                      paymentMethod === "ESEWA"
                        ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                        : "border-border hover:border-primary/40 hover:bg-muted/30"
                    }`}
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#60BB46] text-white font-bold text-sm shrink-0">
                      eS
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-sm">eSewa</p>
                      <p className="text-xs text-muted-foreground">Pay instantly with your eSewa wallet</p>
                    </div>
                    <div className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${paymentMethod === "ESEWA" ? "border-primary" : "border-muted-foreground/30"}`}>
                      {paymentMethod === "ESEWA" && <div className="h-2.5 w-2.5 rounded-full bg-primary" />}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("COD")}
                    className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left cursor-pointer ${
                      paymentMethod === "COD"
                        ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                        : "border-border hover:border-primary/40 hover:bg-muted/30"
                    }`}
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500 text-white shrink-0">
                      <Banknote className="h-6 w-6" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-sm">Cash on Delivery</p>
                      <p className="text-xs text-muted-foreground">Pay when your order arrives at your doorstep</p>
                    </div>
                    <div className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${paymentMethod === "COD" ? "border-primary" : "border-muted-foreground/30"}`}>
                      {paymentMethod === "COD" && <div className="h-2.5 w-2.5 rounded-full bg-primary" />}
                    </div>
                  </button>

                  <div className="flex items-center gap-2 text-xs text-muted-foreground pt-2">
                    <ShieldCheck className="h-4 w-4 text-green-600" />
                    <span>Your payment information is secure and encrypted</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-5 lg:sticky lg:top-24">
              <Card className="shadow-md border-0 ring-1 ring-border/50 overflow-hidden">
                <CardHeader className="bg-muted/30">
                  <CardTitle className="text-lg">Order Summary</CardTitle>
                  <CardDescription>{items.length} item{items.length !== 1 ? "s" : ""} in your cart</CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y max-h-64 overflow-y-auto px-6">
                    {items.map((item) => (
                      <div key={item.id} className="flex gap-3 py-4">
                        <div className="relative h-14 w-14 rounded-lg bg-muted overflow-hidden flex-shrink-0 border">
                          <Image src={item.image} alt={item.title} fill className="object-cover" sizes="56px" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-sm line-clamp-1">{item.title}</h4>
                          <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                        </div>
                        <span className="font-semibold text-sm">Rs. {item.price * item.quantity}</span>
                      </div>
                    ))}
                  </div>

                  <div className="p-6 space-y-3 bg-muted/20">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>Rs. {subtotal}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Shipping</span>
                      <span>Rs. {shipping}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Tax (8%)</span>
                      <span>Rs. {tax}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-bold text-lg">
                      <span>Total</span>
                      <span>Rs. {total}</span>
                    </div>

                    <Button
                      type="submit"
                      className="w-full rounded-full h-12 text-base font-semibold shadow-md"
                      disabled={createOrderMutation.isPending || isProcessingPayment}
                    >
                      {(createOrderMutation.isPending || isProcessingPayment) && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      {paymentMethod === "ESEWA"
                        ? `Pay Rs. ${total} with eSewa`
                        : `Place Order — Rs. ${total} COD`}
                    </Button>

                    <p className="text-[11px] text-center text-muted-foreground">
                      By placing your order, you agree to our Terms of Service
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
