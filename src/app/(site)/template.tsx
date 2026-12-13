/** Re-mounts on every navigation → gentle page fade-in. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="animate-fadeIn">{children}</div>;
}
