import BmiCalculator from "@/components/bmi-calculator";

export default function Home() {
  return (
    <main className="flex min-h-dvh w-full items-center justify-center bg-background font-body p-4">
      <BmiCalculator />
    </main>
  );
}
