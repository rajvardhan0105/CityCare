import { Database, Lock, Server, Smartphone } from "lucide-react";
import { Footer } from "@/components/common/Footer";
import { Navbar } from "@/components/common/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import civicIllustration from "@/assets/images/civic-illustration.svg";

const cloudPillars = [
  { icon: Server, title: "Serverless Cloud Functions", text: "Privileged operations such as atomic complaint ID generation, status transition validation, audit trails, and role claim management execute inside isolated Firebase Cloud Functions." },
  { icon: Database, title: "Cloud Firestore Real-Time Sync", text: "NoSQL document collections synchronize live between citizens and administrators via indexed onSnapshot listeners." },
  { icon: Lock, title: "Zero-Trust Security Rules", text: "Database and Storage rules verify authenticated identity, document ownership, custom admin JWT claims, file sizes, and MIME types." },
  { icon: Smartphone, title: "Responsive SaaS Experience", text: "Built with React, TypeScript, Tailwind CSS, Leaflet maps, and Recharts for desktop and mobile municipal workflows." },
];

export function About() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-6xl flex-1 space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 rounded-2xl border bg-white p-8 shadow-sm md:grid-cols-2">
          <div className="space-y-4">
            <h1 className="text-3xl font-bold text-slate-900">About CityCare</h1>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              CityCare is a cloud-based smart city issue reporting and management platform designed to eliminate communication gaps between residents and municipal departments. Every reported pothole, streetlight failure, water leak, or sanitation issue receives a trackable reference ID and transparent status audit history.
            </p>
          </div>
          <img src={civicIllustration} alt="Civic digital workflow" className="mx-auto w-full max-w-sm rounded-xl border" />
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {cloudPillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <Card key={pillar.title}>
                <CardHeader className="flex flex-row items-center gap-3"><div className="rounded-lg bg-sky-100 p-2.5 text-sky-700"><Icon className="h-5 w-5" /></div><CardTitle>{pillar.title}</CardTitle></CardHeader>
                <CardContent><p className="text-sm leading-relaxed text-muted-foreground">{pillar.text}</p></CardContent>
              </Card>
            );
          })}
        </div>
      </main>
      <Footer />
    </div>
  );
}
