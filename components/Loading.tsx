interface SpinnerProps {
  size?: number;
  color?: string;
}

export function Loading() {
  return (
    <div className="flex justify-center mt-20">
      <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}