
import React from "react";
import { Input, InputProps } from "./input";

export interface InputMaskProps extends Omit<InputProps, "onChange"> {
  mask: string;
  value: string;
  onChange: (value: React.ChangeEvent<HTMLInputElement>) => void;
}

export function InputMask({ mask, value, onChange, ...props }: InputMaskProps) {
  // Simple implementation that just uses the standard Input component
  // In a production app, you would use a proper mask library
  return (
    <Input
      value={value}
      onChange={onChange}
      {...props}
    />
  );
}
