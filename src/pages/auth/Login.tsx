import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { Loader2, LogIn, ShieldCheck, Sparkles, UserCheck } from "lucide-react";
import { toast } from "sonner";
import { Navbar } from "@/components/common/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { isLocalDemoMode } from "@/config/app.config";
import { loginSchema, type LoginFormValues } from "@/schemas/authSchema";
import { demoQuickLogin, loginUser } from "@/services/authService";
import type { UserRole } from "@/types/user.types";
import { extractFirebaseErrorMessage } from "@/utils/helpers";

export function Login() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [quickRole, setQuickRole] = useState<UserRole | null>(null);
  const localMode = isLocalDemoMode();

  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const handleQuickDemo = async (targetRole: UserRole) => {
    setQuickRole(targetRole);
    try {
      const { role, profile } = await demoQuickLogin(targetRole);
      toast.success(`Signed in as ${profile.name} (${role}).`);
      navigate(role === "admin" ? "/admin/dashboard" : "/citizen/dashboard", { replace: true });
    } catch (err) {
      toast.error(extractFirebaseErrorMessage(err, "Unable to sign in."));
    } finally {
      setQuickRole(null);
    }
  };

  const onSubmit = async (values: LoginFormValues) => {
    setSubmitting(true);
    try {
      const { role, profile } = await loginUser(values.email, values.password);
      if (profile?.isActive === false) {
        toast.error("Your account has been deactivated by an administrator.");
        return;
      }
      toast.success(`Signed in successfully as ${role}.`);
      navigate(role === "admin" ? "/admin/dashboard" : "/citizen/dashboard", { replace: true });
    } catch (err) {
      toast.error(extractFirebaseErrorMessage(err, "Unable to sign in."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md shadow-sm">
          <CardHeader className="space-y-1 text-center">
            <CardTitle className="text-2xl">Welcome Back</CardTitle>
            <CardDescription>Sign in to access your CityCare Citizen or Admin portal</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {localMode && (
              <div className="space-y-3 rounded-xl border border-sky-200 bg-gradient-to-br from-sky-50 to-teal-50 p-3.5 text-xs text-slate-800">
                <div className="flex items-center gap-2 font-semibold text-sky-900">
                  <Sparkles className="h-4 w-4 shrink-0 text-sky-600" />
                  <span>Instant Demo Workspace Active</span>
                </div>
                <p className="text-slate-600">
                  Launch directly with pre-seeded civic complaints, live map pins, and local persistence — no `.env` setup required:
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="border-sky-300 bg-white text-sky-800 hover:bg-sky-50"
                    disabled={quickRole !== null}
                    onClick={() => void handleQuickDemo("citizen")}
                  >
                    {quickRole === "citizen" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <UserCheck className="h-3.5 w-3.5" />}
                    Demo Citizen
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    className="bg-slate-900 text-white hover:bg-slate-800"
                    disabled={quickRole !== null}
                    onClick={() => void handleQuickDemo("admin")}
                  >
                    {quickRole === "admin" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ShieldCheck className="h-3.5 w-3.5" />}
                    Demo Admin
                  </Button>
                </div>
                <p className="text-[11px] text-slate-500">
                  Credentials: <code>citizen@citycare.org</code> / <code>admin@citycare.org</code> (Password: <code>Password1</code>)
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" type="email" autoComplete="email" placeholder={localMode ? "citizen@citycare.org" : "citizen@example.com"} {...register("email")} />
                {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Link to="/forgot-password" className="text-xs font-medium text-primary hover:underline">Forgot password?</Link>
                </div>
                <Input id="password" type="password" autoComplete="current-password" placeholder="••••••••" {...register("password")} />
                {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
              </div>
              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
                {submitting ? "Signing in..." : "Sign In"}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="justify-center border-t pt-4 text-sm text-muted-foreground">
            New to CityCare? <Link to="/register" className="ml-1 font-semibold text-primary hover:underline">Create a Citizen Account</Link>
          </CardFooter>
        </Card>
      </main>
    </div>
  );
}
