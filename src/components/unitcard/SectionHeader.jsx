export default function SectionHeader({ title }) {
  return (
    <div
      className="px-4 py-2 rounded-t text-sm font-semibold text-white tracking-wide uppercase"
      style={{ backgroundColor: '#0D2137' }}
    >
      {title}
    </div>
  );
}