
import React from "react";
import { Input, InputProps } from "./input";

export interface InputCurrencyProps extends Omit<InputProps, "onChange"> {
  value: string;
  onChange: (value: React.ChangeEvent<HTMLInputElement>) => void;
}

export function InputCurrency({ value, onChange, ...props }: InputCurrencyProps) {
  // Simple implementation that just uses the standard Input component
  // In a production app, you would use a proper currency input library
  return (
    <Input
      type="text"
      value={value}
      onChange={onChange}
      {...props}
    />
  );
}
