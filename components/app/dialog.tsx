"use client";

import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type DialogAction = {
  label: string;
  onClick: () => void;
  variant?: "primary" | "secondary" | "danger";
  disabled?: boolean;
};

/**
 * Diálogo modal (substitui o `Alert.alert` do app mobile). Usa o `<dialog>` nativo:
 * foco preso, Esc fecha e o fundo fica inerte sem biblioteca extra.
 */
export function Dialog({ open, title, children, actions, onClose }: {
  open: boolean;
  title: string;
  children?: React.ReactNode;
  actions: DialogAction[];
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="w-[calc(100%-32px)] max-w-[440px] rounded-3xl border border-line bg-white p-0 font-app text-ink backdrop:bg-ink/50"
    >
      <div className="flex flex-col gap-5 p-7">
        <div className="flex flex-col gap-2">
          <h2 className="text-[22px] font-extrabold tracking-[-0.025em]">{title}</h2>
          {children && <div className="text-[15px] leading-relaxed text-tone-2">{children}</div>}
        </div>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          {actions.map((action) => (
            <Button
              key={action.label}
              type="button"
              size="app-sm"
              variant={action.variant === "secondary" ? "light" : "ink"}
              disabled={action.disabled}
              onClick={action.onClick}
              className={cn("h-12 px-5 text-[15px]", action.variant === "danger" && "bg-danger hover:bg-danger/90")}
            >
              {action.label}
            </Button>
          ))}
        </div>
      </div>
    </dialog>
  );
}
