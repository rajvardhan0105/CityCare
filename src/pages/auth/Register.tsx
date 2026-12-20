import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { Loader2, Sparkles, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Navbar } from "@/components/common/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { isLocalDemoMode } from "@/config/app.config";
import { registerSchema, type RegisterFormValues } from "@/schemas/authSchema";
import { registerCitizen } from "@/services/authService";
import { extractFirebaseErrorMessage } from "@/utils/helpers";

export function Register() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const localMode = isLocalDemoMode();

  const { register, handleSubmit, formState: { errors } } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setSubmitting(true);
    try {
      await registerCitizen({ name: values.name, email: values.email, phone: values.phone, password: values.password });
      toast.success("Account created! Welcome to CityCare.");
      navigate("/citizen/dashboard", { replace: true });
    } catch (err) {
      toast.error(extractFirebaseErrorMessage(err, "Registration failed."));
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
            <CardTitle className="text-2xl">Create Citizen Account</CardTitle>
            <CardDescription>Register to report public issues and receive live resolution alerts</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {localMode && (
              <div className="flex items-start gap-2 rounded-lg border border-sky-200 bg-sky-50 p-3 text-xs text-sky-900">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                <span>Running in Local Demo Workspace — accounts save directly in your browser so you can submit and track issues right away.</span>
              </div>
            )}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5"><Label htmlFor="name">Full Name</Label><Input id="name" placeholder="Aarav Sharma" {...register("name")} />{errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}</div>
              <div className="space-y-1.5"><Label htmlFor="email">Email Address</Label><Input id="email" type="email" placeholder="aarav@example.com" {...register("email")} />{errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}</div>
              <div className="space-y-1.5"><Label htmlFor="phone">Phone Number</Label><Input id="phone" placeholder="+91 9876543210" {...register("phone")} />{errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}</div>
              <div className="space-y-1.5"><Label htmlFor="password">Password</Label><Input id="password" type="password" placeholder="Min 8 chars, 1 uppercase, 1 number" {...register("password")} />{errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}</div>
              <div className="space-y-1.5"><Label htmlFor="confirmPassword">Confirm Password</Label><Input id="confirmPassword" type="password" placeholder="Repeat password" {...register("confirmPassword")} />{errors.confirmPassword && <p className="text-xs text-destructive">{errors.confirmPassword.message}</p>}</div>
              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
                {submitting ? "Creating Account..." : "Register"}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="justify-center border-t pt-4 text-sm text-muted-foreground">
            Already have an account? <Link to="/login" className="ml-1 font-semibold text-primary hover:underline">Sign In</Link>
          </CardFooter>
        </Card>
      </main>
    </div>
  );
}
