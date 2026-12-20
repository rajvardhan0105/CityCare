import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { KeyRound, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Navbar } from "@/components/common/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { isLocalDemoMode } from "@/config/app.config";
import { forgotPasswordSchema, type ForgotPasswordFormValues } from "@/schemas/authSchema";
import { sendPasswordReset } from "@/services/authService";
import { extractFirebaseErrorMessage } from "@/utils/helpers";

export function ForgotPassword() {
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setSubmitting(true);
    try {
      await sendPasswordReset(values.email);
      setSent(true);
      toast.success(
        isLocalDemoMode()
          ? "Local Demo accounts use Password1 (no external email needed)."
          : "Password reset instructions sent to your email."
      );
    } catch (err) {
      toast.error(extractFirebaseErrorMessage(err, "Failed to send reset link."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md">
          <CardHeader className="space-y-1 text-center">
            <CardTitle className="text-2xl">Reset Password</CardTitle>
            <CardDescription>Enter your registered email to receive a Firebase password reset link</CardDescription>
          </CardHeader>
          <CardContent>
            {sent ? (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-center text-sm text-emerald-800">
                {isLocalDemoMode()
                  ? "Demo Workspace Note: Sign in with citizen@citycare.org or admin@citycare.org using password Password1, or use 1-Click Demo Sign In on the Login page."
                  : "Check your inbox (and spam folder) for the password reset email."}
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-1.5"><Label htmlFor="reset-email">Email Address</Label><Input id="reset-email" type="email" placeholder="you@example.com" {...register("email")} />{errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}</div>
                <Button type="submit" className="w-full" disabled={submitting}>
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
                  {submitting ? "Sending..." : "Send Reset Link"}
                </Button>
              </form>
            )}
          </CardContent>
          <CardFooter className="justify-center border-t pt-4 text-sm">
            <Link to="/login" className="font-medium text-primary hover:underline">Back to Sign In</Link>
          </CardFooter>
        </Card>
      </main>
    </div>
  );
}
