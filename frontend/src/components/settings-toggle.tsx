"use client";

import { useState } from "react";
import { Toggle } from "@/components/ui/toggle";

export const SettingsToggle = ({
  label,
  defaultChecked = false,
}: {
  label: string;
  defaultChecked?: boolean;
}) => {
  const [checked, setChecked] = useState(defaultChecked);
  return <Toggle checked={checked} onChange={setChecked} label={label} />;
};
