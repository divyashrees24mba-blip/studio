"use client";

import { useState, useMemo, useEffect } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Moon, Sun } from "lucide-react";

type UnitSystem = "metric" | "imperial";

export default function BmiCalculator() {
  const [isMounted, setIsMounted] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [unit, setUnit] = useState<UnitSystem>("metric");
  const [weight, setWeight] = useState("");
  const [heightM, setHeightM] = useState("");
  const [heightFt, setHeightFt] = useState("");
  const [heightIn, setHeightIn] = useState("");

  useEffect(() => {
    setIsMounted(true);
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    setDarkMode(prefersDark);
  }, []);

  useEffect(() => {
    if (isMounted) {
      if (darkMode) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    }
  }, [darkMode, isMounted]);

  const handleUnitChange = (newUnit: UnitSystem) => {
    if (unit === newUnit) return;

    const w = parseFloat(weight);
    const hM = parseFloat(heightM);
    const hFt = parseFloat(heightFt);
    const hIn = parseFloat(heightIn);

    if (newUnit === "imperial") {
      // metric to imperial
      if (!isNaN(w)) setWeight((w * 2.20462).toFixed(1));
      if (!isNaN(hM)) {
        const totalInches = hM * 39.3701;
        const feet = Math.floor(totalInches / 12);
        const inches = (totalInches % 12).toFixed(1);
        setHeightFt(feet.toString());
        setHeightIn(inches);
      }
    } else {
      // imperial to metric
      if (!isNaN(w)) setWeight((w * 0.453592).toFixed(1));
      const totalInches = (hFt || 0) * 12 + (hIn || 0);
      if (totalInches > 0) {
        setHeightM((totalInches * 0.0254).toFixed(2));
      }
    }
    setUnit(newUnit);
  };

  const { bmi, category, colorClass } = useMemo(() => {
    const w = parseFloat(weight);
    let weightInKg: number;
    let heightInM: number;

    if (isNaN(w) || w <= 0) return { bmi: null, category: "N/A", colorClass: "text-muted-foreground" };

    if (unit === "metric") {
      const hM = parseFloat(heightM);
      if (isNaN(hM) || hM <= 0) return { bmi: null, category: "N/A", colorClass: "text-muted-foreground" };
      weightInKg = w;
      heightInM = hM;
    } else {
      const hFt = parseFloat(heightFt);
      const hIn = parseFloat(heightIn);
      const totalInches = (hFt || 0) * 12 + (hIn || 0);
      if (totalInches <= 0) return { bmi: null, category: "N/A", colorClass: "text-muted-foreground" };
      weightInKg = w * 0.453592;
      heightInM = totalInches * 0.0254;
    }
    
    if (heightInM <= 0) return { bmi: null, category: "N/A", colorClass: "text-muted-foreground" };

    const calculatedBmi = weightInKg / (heightInM * heightInM);
    
    if (calculatedBmi < 18.5) return { bmi: calculatedBmi, category: 'Underweight', colorClass: 'text-[hsl(var(--chart-1))]' };
    if (calculatedBmi < 25) return { bmi: calculatedBmi, category: 'Normal', colorClass: 'text-[hsl(var(--chart-2))]' };
    if (calculatedBmi < 30) return { bmi: calculatedBmi, category: 'Overweight', colorClass: 'text-[hsl(var(--chart-3))]' };
    return { bmi: calculatedBmi, category: 'Obese', colorClass: 'text-[hsl(var(--chart-5))]' };

  }, [unit, weight, heightM, heightFt, heightIn]);

  const bmiScalePosition = useMemo(() => {
    if (bmi === null) return -10;
    const minBmi = 15;
    const maxBmi = 40;
    const percentage = ((bmi - minBmi) / (maxBmi - minBmi)) * 100;
    return Math.max(0, Math.min(100, percentage));
  }, [bmi]);
  
  if (!isMounted) return null;

  return (
    <Card className="w-full max-w-md shadow-2xl">
      <CardHeader className="flex-row items-center justify-between">
        <div>
          <CardTitle className="text-2xl font-bold tracking-tight text-primary">BodyMetrics</CardTitle>
          <CardDescription>Your personal BMI calculator</CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <Sun className="h-5 w-5" />
          <Switch checked={darkMode} onCheckedChange={setDarkMode} aria-label="Toggle dark mode" />
          <Moon className="h-5 w-5" />
        </div>
      </CardHeader>
      <CardContent className="grid gap-6">
        <RadioGroup value={unit} onValueChange={(val) => handleUnitChange(val as UnitSystem)} className="grid grid-cols-2 gap-4">
          <div>
            <RadioGroupItem value="metric" id="metric" className="peer sr-only" />
            <Label htmlFor="metric" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
              Metric
            </Label>
          </div>
          <div>
            <RadioGroupItem value="imperial" id="imperial" className="peer sr-only" />
            <Label htmlFor="imperial" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
              Imperial
            </Label>
          </div>
        </RadioGroup>

        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="weight">Weight</Label>
            <div className="relative">
              <Input id="weight" type="number" placeholder="0" value={weight} onChange={(e) => setWeight(e.target.value)} className="pr-12 text-lg" />
              <span className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground">{unit === 'metric' ? 'kg' : 'lbs'}</span>
            </div>
          </div>
          <div className="grid gap-2">
            <Label>Height</Label>
            {unit === 'metric' ? (
              <div className="relative">
                <Input id="heightM" type="number" placeholder="0.00" value={heightM} onChange={(e) => setHeightM(e.target.value)} className="pr-12 text-lg" />
                <span className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground">m</span>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                <div className="relative">
                  <Input id="heightFt" type="number" placeholder="0" value={heightFt} onChange={(e) => setHeightFt(e.target.value)} className="pr-12 text-lg" />
                  <span className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground">ft</span>
                </div>
                <div className="relative">
                  <Input id="heightIn" type="number" placeholder="0" value={heightIn} onChange={(e) => setHeightIn(e.target.value)} className="pr-12 text-lg" />
                  <span className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground">in</span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4 rounded-lg bg-muted/50 p-6 text-center">
          <p className="text-sm font-medium text-muted-foreground">YOUR BMI</p>
          <div className="flex items-center justify-center gap-2">
            <p className="text-5xl font-bold tracking-tighter text-foreground">{bmi ? bmi.toFixed(1) : "--"}</p>
            <p className={`text-lg font-semibold ${colorClass}`}>{category}</p>
          </div>
          <div className="w-full pt-4">
            <div className="relative h-2 w-full rounded-full bg-gradient-to-r from-[hsl(var(--chart-1))] via-[hsl(var(--chart-2))] via-30% to-[hsl(var(--chart-5))]">
              <div
                className="absolute -top-1.5 h-5 w-5 rounded-full border-4 border-background bg-foreground shadow-lg transition-all duration-300"
                style={{ left: `${bmiScalePosition}%`, transform: 'translateX(-50%)' }}
              />
            </div>
            <div className="mt-2 flex justify-between text-xs text-muted-foreground">
              <span>15</span>
              <span>20</span>
              <span>25</span>
              <span>30</span>
              <span>35</span>
              <span>40</span>
            </div>
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="item-1">
            <AccordionTrigger>What is BMI?</AccordionTrigger>
            <AccordionContent className="space-y-2">
              <p>Body Mass Index (BMI) is a value derived from the mass (weight) and height of a person. The BMI is defined as the body mass divided by the square of the body height, and is expressed in units of kg/m<sup>2</sup>.</p>
              <p>Formula: BMI = weight(kg) / height(m)<sup>2</sup></p>
              <p className="text-sm text-muted-foreground">Note: BMI is a useful measurement for most people over 20 years. However, it is only an estimate and it doesn’t take into account age, gender, ethnicity, or body composition such as muscle mass.</p>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardFooter>
    </Card>
  );
}
