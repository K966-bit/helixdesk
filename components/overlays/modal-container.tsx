"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { Dialog } from "radix-ui";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ModalContainerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg";
  className?: string;
};

const sizeClassMap = {
  sm: "max-w-xl",
  md: "max-w-3xl",
  lg: "max-w-5xl",
} as const;

export function ModalContainer({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  size = "md",
  className,
}: ModalContainerProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open ? (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                className="fixed inset-0 z-50 bg-slate-950/18 backdrop-blur-[6px]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
              />
            </Dialog.Overlay>

            <Dialog.Content asChild forceMount>
              <motion.div
                initial={{ opacity: 0, y: 14, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.98 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className={cn(
                  "dashboard-modal fixed left-1/2 top-1/2 z-50 flex max-h-[min(90vh,56rem)] w-[calc(100%-1rem)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[1.75rem] text-foreground sm:w-[calc(100%-2rem)]",
                  sizeClassMap[size],
                  className,
                )}
              >
                <div className="flex items-start justify-between gap-4 border-b border-slate-200/85 bg-white/75 px-5 py-4 sm:px-6 sm:py-5">
                  <div>
                    <Dialog.Title className="text-lg font-semibold tracking-[0.01em] text-foreground">
                      {title}
                    </Dialog.Title>
                    {description ? (
                      <Dialog.Description className="mt-1.5 max-w-2xl text-sm leading-6 text-text-secondary">
                        {description}
                      </Dialog.Description>
                    ) : null}
                  </div>

                  <Dialog.Close asChild>
                    <Button
                      variant="outline"
                      size="icon-sm"
                      aria-label="Close modal"
                      className="border-white/80 bg-white/84 text-text-muted shadow-[0_10px_24px_rgba(15,23,42,0.08)] hover:bg-white"
                    >
                      <X className="size-4" aria-hidden="true" />
                    </Button>
                  </Dialog.Close>
                </div>

                <div className="max-h-[calc(min(90vh,56rem)-6.5rem)] overflow-y-auto overscroll-contain">
                  {children}
                </div>

                {footer ? (
                  <div className="border-t border-slate-200/85 bg-slate-50/82 px-5 py-4 sm:px-6">
                    {footer}
                  </div>
                ) : null}
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        ) : null}
      </AnimatePresence>
    </Dialog.Root>
  );
}
