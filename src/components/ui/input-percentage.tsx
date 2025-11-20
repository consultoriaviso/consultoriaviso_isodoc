
import React from "react";
import { Input, InputProps } from "./input";

export interface InputPercentageProps extends Omit<InputProps, "onChange"> {
  value: string;
  onChange: (value: React.ChangeEvent<HTMLInputElement>) => void;
}

export function InputPercentage({ value, onChange, ...props }: InputPercentageProps) {
  // Simple implementation that just uses the standard Input component
  // In a production app, you would use a proper percentage input library
  return (
    <Input
      type="text"
      value={value}
      onChange={onChange}
      {...props}
    />
  );
}
