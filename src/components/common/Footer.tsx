import { Link } from "react-router-dom";
import { Mail, MapPin, Phone } from "lucide-react";
import { appConfig } from "@/config/app.config";
import { assetUrl } from "@/utils/helpers";

export function Footer() {
  return (
    <footer className="border-t bg-slate-900 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="space-y-3 md:col-span-2">
          <div className="flex items-center gap-2.5">
            <img src={assetUrl("logo.svg")} alt="CityCare" className="h-8 w-8" />
            <span className="text-lg font-bold text-white">{appConfig.appName}</span>
          </div>
          <p className="max-w-md text-sm text-slate-400">
            {appConfig.tagline}. Powered by Firebase Authentication, Cloud Firestore, Cloud Storage, and Cloud Functions for transparent municipal governance.
          </p>
        </div>
        <div className="space-y-2.5">
          <h4 className="text-sm font-semibold uppercase tracking-wider text-white">Quick Links</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/" className="hover:text-white">Home</Link></li>
            <li><Link to="/explore" className="hover:text-white">Public Issue Map</Link></li>
            <li><Link to="/track" className="hover:text-white">Track Complaint ID</Link></li>
            <li><Link to="/about" className="hover:text-white">About System</Link></li>
            <li><Link to="/contact" className="hover:text-white">Contact Desk</Link></li>
            <li><Link to="/login" className="hover:text-white">Citizen & Admin Sign In</Link></li>
          </ul>
        </div>
        <div className="space-y-2.5 text-sm">
          <h4 className="text-sm font-semibold uppercase tracking-wider text-white">Civic Helpdesk</h4>
          <p className="flex items-center gap-2 text-slate-400"><Mail className="h-4 w-4 text-sky-400" />{appConfig.supportEmail}</p>
          <p className="flex items-center gap-2 text-slate-400"><Phone className="h-4 w-4 text-sky-400" />{appConfig.supportPhone}</p>
          <p className="flex items-center gap-2 text-slate-400"><MapPin className="h-4 w-4 text-sky-400" />{appConfig.cityName}</p>
        </div>
      </div>
      <div className="border-t border-slate-800 py-5 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} CityCare Smart City Platform. Built on Google Firebase.
      </div>
    </footer>
  );
}
