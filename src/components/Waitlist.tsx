import { useState, type FormEvent } from "react";

export default function Waitlist() {
    const [email, setEmail] = useState("");
    const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
    const send = async (e: FormEvent) => {
        e.preventDefault();
        setStatus("loading");
        try {
            const response = await fetch("https://formspree.io/f/xzdornwo", {
                method: "POST",
                headers: { "Content-Type": "application/json", Accept: "application/json" },
                body: JSON.stringify({ email }),
            });
            if (response.ok) setEmail("");
            setStatus(response.ok ? "success" : "error");
        } catch {
            setStatus("error");
        }
    };
    if (status === "success") return <p role="status" className="glass rounded-full px-8 py-4 text-lg">You are on the list. We will email you when Qylos opens.</p>;
    return (
        <form onSubmit={send} className="w-full max-w-md">
            <div className="glass flex items-center rounded-full p-1.5 focus-within:ring-2 focus-within:ring-ring" data-lens>
                <label htmlFor="email" className="sr-only">Email address</label>
                <input id="email" type="email" name="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} disabled={status === "loading"} placeholder="you@example.com" className="min-w-0 flex-1 bg-transparent px-5 py-3 text-base placeholder:text-muted-foreground focus:outline-none" />
                <button type="submit" disabled={status === "loading"} className="shrink-0 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-60">{status === "loading" ? "Joining…" : "Join waitlist"}</button>
            </div>
            <p role="status" className="mt-4 text-sm text-muted-foreground">{status === "error" ? "That did not go through. Check your connection and try again." : "One email when Qylos opens. Nothing else."}</p>
        </form>
    );
}
