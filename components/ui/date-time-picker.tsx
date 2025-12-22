"use client";

import * as React from "react";
import { format } from "date-fns";
import { CalendarIcon, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";

interface DateTimePickerProps {
  value?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

export function DateTimePicker({
  value,
  onChange,
  disabled,
  placeholder = "Pick a date and time",
}: DateTimePickerProps) {
  const [open, setOpen] = React.useState(false);

  // Parse the value into date and time parts
  const dateValue = React.useMemo(() => {
    if (!value) return undefined;
    const date = new Date(value);
    return isNaN(date.getTime()) ? undefined : date;
  }, [value]);

  const hours = dateValue ? dateValue.getHours().toString().padStart(2, "0") : "12";
  const minutes = dateValue ? dateValue.getMinutes().toString().padStart(2, "0") : "00";

  const handleDateSelect = (selectedDate: Date | undefined) => {
    if (!selectedDate) return;

    const newDate = new Date(selectedDate);
    // Preserve existing time or use defaults
    newDate.setHours(dateValue?.getHours() ?? 12);
    newDate.setMinutes(dateValue?.getMinutes() ?? 0);
    newDate.setSeconds(0);
    newDate.setMilliseconds(0);

    // Format as datetime-local value (YYYY-MM-DDTHH:mm)
    const formattedValue = formatDateTimeLocal(newDate);
    onChange?.(formattedValue);
  };

  const handleTimeChange = (type: "hours" | "minutes", val: string) => {
    const numValue = parseInt(val, 10);
    if (isNaN(numValue)) return;

    const newDate = dateValue ? new Date(dateValue) : new Date();

    if (type === "hours") {
      if (numValue < 0 || numValue > 23) return;
      newDate.setHours(numValue);
    } else {
      if (numValue < 0 || numValue > 59) return;
      newDate.setMinutes(numValue);
    }

    newDate.setSeconds(0);
    newDate.setMilliseconds(0);

    const formattedValue = formatDateTimeLocal(newDate);
    onChange?.(formattedValue);
  };

  const formatDateTimeLocal = (date: Date): string => {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const day = date.getDate().toString().padStart(2, "0");
    const hours = date.getHours().toString().padStart(2, "0");
    const minutes = date.getMinutes().toString().padStart(2, "0");
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const displayValue = dateValue
    ? format(dateValue, "PPP 'at' HH:mm")
    : placeholder;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          disabled={disabled}
          className={cn(
            "w-full justify-start text-left font-normal",
            !dateValue && "text-muted-foreground"
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {displayValue}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={dateValue}
          onSelect={handleDateSelect}
          initialFocus
        />
        <div className="border-t p-3">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Time:</span>
            <div className="flex items-center gap-1">
              <Input
                type="number"
                min={0}
                max={23}
                value={hours}
                onChange={(e) => handleTimeChange("hours", e.target.value)}
                className="w-14 text-center tabular-nums"
                aria-label="Hours"
              />
              <span className="text-muted-foreground">:</span>
              <Input
                type="number"
                min={0}
                max={59}
                value={minutes}
                onChange={(e) => handleTimeChange("minutes", e.target.value)}
                className="w-14 text-center tabular-nums"
                aria-label="Minutes"
              />
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
