export function VoidEntrance() {
  return (
    <div aria-hidden="true" className="w-full select-none bg-[#07070a]">
      <div className="h-[100svh] w-full bg-[#07070a]" />
      <div className="pointer-events-none h-32 w-full bg-gradient-to-b from-[#07070a] to-background" />
    </div>
  );
}
