export function VoidEntrance() {
  return (
    <div aria-hidden="true" className="w-full select-none bg-[#000000]">
      <div className="h-[220svh] w-full bg-[#000000]" />
      <div className="pointer-events-none relative h-[90svh] w-full overflow-hidden bg-gradient-to-b from-[#000000] via-[#07070a] to-background">
        <div className="absolute inset-x-0 bottom-0 h-full bg-[radial-gradient(ellipse_80%_60%_at_50%_100%,var(--glow),transparent_70%)] opacity-45" />
      </div>
    </div>
  );
}
