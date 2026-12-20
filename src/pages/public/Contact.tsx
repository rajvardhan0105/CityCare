import { useState, type FormEvent } from "react";
import { CheckCircle2, Mail, MapPin, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import { Footer } from "@/components/common/Footer";
import { Navbar } from "@/components/common/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { appConfig } from "@/config/app.config";

export function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [ticketId, setTicketId] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      toast.error("Please fill in your name, email, and message.");
      return;
    }
    const refId = `INQ-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`;
    try {
      const existing = JSON.parse(localStorage.getItem("citycare_inquiries") || "[]") as Array<Record<string, string>>;
      localStorage.setItem(
        "citycare_inquiries",
        JSON.stringify([{ ticketId: refId, name: name.trim(), email: email.trim(), message: message.trim(), createdAt: new Date().toISOString() }, ...existing.slice(0, 9)])
      );
    } catch {
      // ignore storage quota error
    }
    setTicketId(refId);
    toast.success(`Inquiry ${refId} logged for our municipal desk.`);
    setName("");
    setEmail("");
    setMessage("");
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-5xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-slate-900">Contact Municipal Helpdesk</h1>
          <p className="mt-2 text-sm text-muted-foreground">Need help tracking an issue or onboarding a municipal department? Reach out below.</p>
        </div>
        <div className="grid gap-8 md:grid-cols-5">
          <Card className="md:col-span-2">
            <CardHeader><CardTitle>Support Channels</CardTitle></CardHeader>
            <CardContent className="space-y-4 text-sm text-slate-600">
              <div className="flex items-start gap-3"><Mail className="mt-0.5 h-4 w-4 text-primary" /><div><p className="font-medium text-slate-900">Email</p><p>{appConfig.supportEmail}</p></div></div>
              <div className="flex items-start gap-3"><Phone className="mt-0.5 h-4 w-4 text-primary" /><div><p className="font-medium text-slate-900">24x7 Civic Helpline</p><p>{appConfig.supportPhone}</p></div></div>
              <div className="flex items-start gap-3"><MapPin className="mt-0.5 h-4 w-4 text-primary" /><div><p className="font-medium text-slate-900">Command Center</p><p>{appConfig.cityName}</p></div></div>
            </CardContent>
          </Card>
          <Card className="md:col-span-3">
            <CardHeader><CardTitle>Send an Inquiry</CardTitle></CardHeader>
            <CardContent>
              {ticketId && (
                <div className="mb-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Inquiry registered! Reference Ticket: <strong className="font-mono">{ticketId}</strong></span>
                </div>
              )}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5"><Label htmlFor="contact-name">Your Name</Label><Input id="contact-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" /></div>
                <div className="space-y-1.5"><Label htmlFor="contact-email">Email Address</Label><Input id="contact-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></div>
                <div className="space-y-1.5"><Label htmlFor="contact-msg">Message</Label><Textarea id="contact-msg" rows={4} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Write your question or feedback..." /></div>
                <Button type="submit"><Send className="h-4 w-4" />Send Message</Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
