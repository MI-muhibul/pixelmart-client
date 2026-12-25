"use client";

import { useState, type FormEvent } from "react";
import { Mail, MapPin, Send } from "lucide-react";
import { toast } from "sonner";
import { PublicShell } from "@/components/PublicShell";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || message.trim().length < 10) {
      toast.error("Please fill out your name, email, and a short message.");
      return;
    }
    toast.success("Message received! Our support team will reply shortly.");
    setName("");
    setEmail("");
    setMessage("");
  }

  return (
    <PublicShell>
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            <p className="font-mono text-xs uppercase tracking-widest text-accent">Support</p>
            <h1 className="heading-display text-4xl text-foreground">Contact PixelMart</h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Questions about licensing, seller onboarding, or an order? Reach out and we will get
              back to you within one business day.
            </p>
            <div className="pt-4 space-y-3 text-sm text-muted-foreground">
              <p className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-accent" />
                support@pixelmart.studio
              </p>
              <p className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-accent" />
                Remote Studio, Worldwide
              </p>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 rounded-2xl border border-border bg-surface p-6 sm:p-8 space-y-4"
          >
            <div>
              <label htmlFor="contact-name" className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Name
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-accent"
              />
            </div>
            <div>
              <label htmlFor="contact-email" className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Email
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-accent"
              />
            </div>
            <div>
              <label htmlFor="contact-message" className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Message
              </label>
              <textarea
                id="contact-message"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-border bg-background p-3.5 text-sm text-foreground outline-none focus:border-accent"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground hover:bg-accent-hover transition-colors cursor-pointer"
            >
              <Send className="h-4 w-4" />
              Send Message
            </button>
          </form>
        </div>
      </div>
    </PublicShell>
  );
}
