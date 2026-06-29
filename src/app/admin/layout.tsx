import Link from "next/link";

const links = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/practices", label: "Practices" },
  { href: "/admin/senseis", label: "Senseis" },
  { href: "/admin/locations", label: "Locations" },
  { href: "/admin/members", label: "Members" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <h1 className="text-2xl font-bold text-charcoal mb-4">Admin Panel</h1>
      <nav className="flex gap-1 overflow-x-auto mb-6 border-b border-charcoal/10">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="tap-target px-3 py-2 text-sm font-medium text-charcoal/70 hover:text-navy whitespace-nowrap"
          >
            {l.label}
          </Link>
        ))}
      </nav>
      {children}
    </div>
  );
}
