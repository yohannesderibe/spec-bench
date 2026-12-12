import * as React from "react";
import { cn } from "./button";
export const Card = ({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) => <div className={cn("rounded-2xl border border-line bg-panel p-4", className)} {...p} />;
