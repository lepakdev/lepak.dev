export function SectionMarker({
  index,
  label,
}: {
  index: string;
  label: string;
}) {
  return (
    <p className="font-mono text-[12px] tracking-[0.14em]">
      <span className="text-[#E09F3E]">{index}</span>
      <span className="text-[#7D8590]"> / {label}</span>
    </p>
  );
}
