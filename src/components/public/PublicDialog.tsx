'use client';

import { useEffect, useRef, type KeyboardEventHandler, type ReactNode } from 'react';

interface PublicDialogProps {
  label: string;
  className: string;
  onDismiss: () => void;
  onKeyDown?: KeyboardEventHandler<HTMLDialogElement>;
  children: ReactNode;
}

export default function PublicDialog({
  label,
  className,
  onDismiss,
  onKeyDown,
  children,
}: PublicDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const page = document.documentElement;
    const previousOverflow = page.style.overflow;
    const previousFocus = document.activeElement;
    dialog.showModal();
    dialog.querySelector<HTMLElement>('[data-dialog-focus]')?.focus();
    page.style.overflow = 'hidden';

    return () => {
      dialog.close();
      page.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-label={label}
      aria-modal="true"
      className={`fixed inset-0 m-0 h-[100dvh] max-h-none w-full max-w-none border-0 backdrop:bg-transparent ${className}`}
      onCancel={(event) => {
        event.preventDefault();
        onDismiss();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onDismiss();
      }}
      onKeyDown={onKeyDown}
    >
      {children}
    </dialog>
  );
}
