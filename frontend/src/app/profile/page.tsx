"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useProfile, useUpdateProfile, useChangePassword } from "@/hooks/useUser";
import { useOrders } from "@/hooks/useOrders";
import { useUserStore } from "@/store/useUserStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  User,
  Package,
  Lock,
  Loader2,
  Eye,
  EyeOff,
  MapPin,
  Calendar,
} from "lucide-react";
import Image from "next/image";
import { productImageUrl } from "@/lib/product-images";

const profileSchema = z.object({
  firstName: z.string().min(2, "First name must be at least 2 characters"),
  lastName: z.string().min(2, "Last name must be at least 2 characters"),
  phone: z.string().optional(),
});

const passwordSchema = z
  .object({
    oldPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Must contain uppercase")
      .regex(/[a-z]/, "Must contain lowercase")
      .regex(/[0-9]/, "Must contain number")
      .regex(/[^A-Za-z0-9]/, "Must contain special character"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type ProfileForm = z.infer<typeof profileSchema>;
type PasswordForm = z.infer<typeof passwordSchema>;

const statusColors: Record<string, string> = {
  PENDING: "bg-yellow-500/10 text-yellow-700",
  PROCESSING: "bg-blue-500/10 text-blue-700",
  SHIPPED: "bg-purple-500/10 text-purple-700",
  DELIVERED: "bg-green-500/10 text-green-700",
  CANCELLED: "bg-red-500/10 text-red-700",
};

export default function ProfilePage() {
  const router = useRouter();
  const { isAuthenticated, user: sessionUser, setSession } = useUserStore();
  const [activeTab, setActiveTab] = React.useState<"profile" | "orders" | "security">("profile");
  const [showOldPw, setShowOldPw] = React.useState(false);
  const [showNewPw, setShowNewPw] = React.useState(false);
  const [profileMsg, setProfileMsg] = React.useState<string | null>(null);
  const [passwordMsg, setPasswordMsg] = React.useState<{ type: "success" | "error"; text: string } | null>(null);

  const { data: profile, isLoading } = useProfile();
  const { data: orders, isLoading: ordersLoading } = useOrders();
  const updateProfile = useUpdateProfile();
  const changePassword = useChangePassword();

  const profileForm = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    values: {
      firstName: profile?.firstName || "",
      lastName: profile?.lastName || "",
      phone: profile?.phone || "",
    },
  });

  const passwordForm = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { oldPassword: "", newPassword: "", confirmPassword: "" },
  });

  React.useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login?redirect=/profile");
    }
  }, [isAuthenticated, router]);

  const initials = profile
    ? `${profile.firstName[0] || ""}${profile.lastName[0] || ""}`.toUpperCase()
    : sessionUser?.name?.slice(0, 2).toUpperCase() || "U";

  const onProfileSubmit = (data: ProfileForm) => {
    setProfileMsg(null);
    updateProfile.mutate(
      { firstName: data.firstName, lastName: data.lastName, phone: data.phone || null },
      {
        onSuccess: (updated) => {
          setProfileMsg("Profile updated successfully.");
          if (sessionUser) {
            setSession(
              { ...sessionUser, name: `${updated.firstName} ${updated.lastName}`.trim() },
              useUserStore.getState().accessToken!
            );
          }
        },
        onError: (err: any) => {
          setProfileMsg(err.response?.data?.message || "Failed to update profile.");
        },
      }
    );
  };

  const onPasswordSubmit = (data: PasswordForm) => {
    setPasswordMsg(null);
    changePassword.mutate(
      { oldPassword: data.oldPassword, newPassword: data.newPassword },
      {
        onSuccess: () => {
          setPasswordMsg({ type: "success", text: "Password changed successfully." });
          passwordForm.reset();
        },
        onError: (err: any) => {
          setPasswordMsg({
            type: "error",
            text: err.response?.data?.message || "Failed to change password.",
          });
        },
      }
    );
  };

  if (!isAuthenticated) return null;

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">My Account</h1>
        <p className="text-muted-foreground text-sm mt-1">Manage your profile, orders, and security settings</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar */}
        <aside className="lg:col-span-3 space-y-4">
          <Card className="overflow-hidden">
            <CardContent className="p-6 flex flex-col items-center text-center gap-3">
              <Avatar className="h-20 w-20">
                <AvatarFallback className="text-2xl font-bold bg-primary text-primary-foreground">
                  {initials}
                </AvatarFallback>
              </Avatar>
              {isLoading ? (
                <Skeleton className="h-5 w-32" />
              ) : (
                <>
                  <div>
                    <p className="font-semibold">{profile?.firstName} {profile?.lastName}</p>
                    <p className="text-xs text-muted-foreground">{profile?.email}</p>
                  </div>
                  <Badge variant="secondary" className="rounded-full capitalize text-xs">
                    {profile?.role?.toLowerCase()}
                  </Badge>
                </>
              )}
            </CardContent>
          </Card>

          <nav className="flex lg:flex-col gap-1">
            {[
              { id: "profile" as const, label: "Profile Info", icon: User },
              { id: "orders" as const, label: "Order History", icon: Package },
              { id: "security" as const, label: "Security", icon: Lock },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  activeTab === id
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Main content */}
        <div className="lg:col-span-9 space-y-6">
          {activeTab === "profile" && (
            <Card>
              <CardHeader>
                <CardTitle>Profile Information</CardTitle>
                <CardDescription>Update your personal details</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-4">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                ) : (
                  <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-4 max-w-lg">
                    {profileMsg && (
                      <div className="text-sm p-3 rounded-lg bg-muted">{profileMsg}</div>
                    )}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-muted-foreground">First Name</label>
                        <Input {...profileForm.register("firstName")} />
                        {profileForm.formState.errors.firstName && (
                          <p className="text-xs text-destructive">{profileForm.formState.errors.firstName.message}</p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-muted-foreground">Last Name</label>
                        <Input {...profileForm.register("lastName")} />
                        {profileForm.formState.errors.lastName && (
                          <p className="text-xs text-destructive">{profileForm.formState.errors.lastName.message}</p>
                        )}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-muted-foreground">Email</label>
                      <Input value={profile?.email || ""} disabled className="bg-muted/50" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-muted-foreground">Phone</label>
                      <Input {...profileForm.register("phone")} placeholder="+977 98XXXXXXXX" />
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Calendar className="h-3.5 w-3.5" />
                      Member since {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : "—"}
                    </div>
                    <Button type="submit" disabled={updateProfile.isPending} className="rounded-full">
                      {updateProfile.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Save Changes
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          )}

          {activeTab === "orders" && (
            <Card>
              <CardHeader>
                <CardTitle>Order History</CardTitle>
                <CardDescription>Track and review your past orders</CardDescription>
              </CardHeader>
              <CardContent>
                {ordersLoading ? (
                  <div className="space-y-4">
                    <Skeleton className="h-24 w-full rounded-xl" />
                    <Skeleton className="h-24 w-full rounded-xl" />
                  </div>
                ) : !orders?.length ? (
                  <div className="text-center py-12 space-y-3">
                    <Package className="h-12 w-12 text-muted-foreground mx-auto opacity-40" />
                    <p className="text-muted-foreground text-sm">No orders yet.</p>
                    <Button asChild className="rounded-full">
                      <Link href="/products">Start Shopping</Link>
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <div key={order.id} className="border rounded-xl p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold">
                              Order #{order.id.slice(0, 8).toUpperCase()}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(order.createdAt).toLocaleDateString("en-US", {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              })}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={`rounded-full text-xs ${statusColors[order.status] || ""}`}>
                              {order.status}
                            </Badge>
                            {order.paymentMethod && (
                              <Badge variant="outline" className="rounded-full text-xs">
                                {order.paymentMethod === "ESEWA" ? "eSewa" : "COD"}
                              </Badge>
                            )}
                          </div>
                        </div>
                        <div className="space-y-2">
                          {order.items.map((item) => (
                            <div key={item.id} className="flex items-center gap-3">
                              <div className="relative h-12 w-12 rounded-lg overflow-hidden bg-muted border shrink-0">
                                <Image
                                  src={productImageUrl(item.productId, 100, 100)}
                                  alt={item.title}
                                  fill
                                  className="object-cover"
                                  sizes="48px"
                                />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium line-clamp-1">{item.title}</p>
                                <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                              </div>
                              <span className="text-sm font-semibold">Rs. {item.price * item.quantity}</span>
                            </div>
                          ))}
                        </div>
                        <Separator />
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">Total</span>
                          <span className="font-bold">Rs. {order.total}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {activeTab === "security" && (
            <Card>
              <CardHeader>
                <CardTitle>Change Password</CardTitle>
                <CardDescription>Keep your account secure with a strong password</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-4 max-w-lg">
                  {passwordMsg && (
                    <div
                      className={`text-sm p-3 rounded-lg ${
                        passwordMsg.type === "success"
                          ? "bg-green-500/10 text-green-700 border border-green-500/20"
                          : "bg-destructive/10 text-destructive border border-destructive/20"
                      }`}
                    >
                      {passwordMsg.text}
                    </div>
                  )}
                  {(["oldPassword", "newPassword", "confirmPassword"] as const).map((field) => (
                    <div key={field} className="space-y-2">
                      <label className="text-xs font-medium text-muted-foreground capitalize">
                        {field === "oldPassword" ? "Current Password" : field === "newPassword" ? "New Password" : "Confirm Password"}
                      </label>
                      <div className="relative">
                        <Input
                          type={(field === "oldPassword" ? showOldPw : showNewPw) ? "text" : "password"}
                          {...passwordForm.register(field)}
                          className="pr-10"
                        />
                        {field !== "confirmPassword" && (
                          <button
                            type="button"
                            onClick={() => (field === "oldPassword" ? setShowOldPw(!showOldPw) : setShowNewPw(!showNewPw))}
                            className="absolute right-3 top-2.5 text-muted-foreground"
                          >
                            {(field === "oldPassword" ? showOldPw : showNewPw) ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                        )}
                      </div>
                      {passwordForm.formState.errors[field] && (
                        <p className="text-xs text-destructive">{passwordForm.formState.errors[field]?.message}</p>
                      )}
                    </div>
                  ))}
                  <Button type="submit" disabled={changePassword.isPending} className="rounded-full">
                    {changePassword.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Update Password
                  </Button>
                </form>
                <div className="mt-6 pt-6 border-t">
                  <Link
                    href="/forgot-password"
                    className="text-sm text-primary hover:underline flex items-center gap-1.5"
                  >
                    <MapPin className="h-4 w-4" />
                    Forgot your password? Reset it here
                  </Link>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
