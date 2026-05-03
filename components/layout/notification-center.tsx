"use client";

import * as React from "react";
import Link from "next/link";
import { Bell, CheckCheck, CheckCircle2 } from "lucide-react";

import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/app/(dashboard)/actions/notifications";
import { Button } from "@/components/ui/button";
import type { AppNotification } from "@/lib/notifications/notifications";
import { cn } from "@/lib/utils";

type NotificationCenterProps = {
  notifications: AppNotification[];
  unreadCount: number;
};

function formatNotificationTime(value: string): string {
  return new Date(value).toLocaleString();
}

export function NotificationCenter({
  notifications,
  unreadCount,
}: NotificationCenterProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        aria-label="Notifications"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="relative border-white/70 bg-white/86 text-muted-foreground shadow-[0_10px_26px_rgba(15,23,42,0.08)] transition-all duration-200 hover:bg-white"
      >
        <Bell className="size-[18px] text-text-muted" aria-hidden="true" />
        {unreadCount > 0 ? (
          <span className="absolute -right-1.5 -top-1.5 inline-flex min-h-5 min-w-5 items-center justify-center rounded-full border border-white bg-[#24211e] px-1.5 text-[10px] font-semibold text-white shadow-[0_12px_24px_rgba(36,33,30,0.22)]">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        ) : null}
      </Button>

      {open ? (
        <div className="absolute right-0 top-[calc(100%+0.75rem)] z-50 w-[min(92vw,26rem)] overflow-hidden rounded-[1.5rem] border border-slate-200/90 bg-white/96 shadow-[0_30px_60px_rgba(15,23,42,0.14)] backdrop-blur">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200/85 px-4 py-4 sm:px-5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                Notifications
              </p>
              <p className="mt-1 text-sm text-slate-600">
                {unreadCount > 0
                  ? `${unreadCount} unread update${unreadCount === 1 ? "" : "s"}`
                  : "All caught up"}
              </p>
            </div>

            {unreadCount > 0 ? (
              <form action={markAllNotificationsReadAction}>
                <Button
                  type="submit"
                  size="sm"
                  variant="outline"
                  className="border-stone-300 bg-white/90 text-slate-700 hover:bg-stone-50"
                >
                  <CheckCheck className="size-4" aria-hidden="true" />
                  Mark all read
                </Button>
              </form>
            ) : null}
          </div>

          {notifications.length === 0 ? (
            <div className="px-5 py-8 text-center">
              <p className="text-sm font-medium text-slate-900">No notifications yet</p>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Ticket activity, assignments, and alerts will appear here once they happen.
              </p>
            </div>
          ) : (
            <ul className="max-h-[28rem] divide-y divide-slate-200/80 overflow-y-auto">
              {notifications.map((notification) => (
                <li
                  key={notification.id}
                  className={cn(
                    "px-4 py-4 sm:px-5",
                    !notification.isRead && "bg-stone-50/65",
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        {!notification.isRead ? (
                          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-[#24211e]" />
                        ) : (
                          <CheckCircle2 className="size-4 text-slate-300" aria-hidden="true" />
                        )}
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {notification.title}
                        </p>
                      </div>
                      {notification.body ? (
                        <p className="mt-2 text-sm leading-6 text-slate-600 text-safe-wrap">
                          {notification.body}
                        </p>
                      ) : null}
                      <div className="mt-3 flex flex-wrap items-center gap-3">
                        <span className="text-[12px] text-slate-500">
                          {formatNotificationTime(notification.createdAt)}
                        </span>
                        {notification.href ? (
                          <Link
                            href={notification.href}
                            onClick={() => setOpen(false)}
                            className="text-[12px] font-medium text-slate-700 underline decoration-slate-300 underline-offset-4 hover:text-slate-900"
                          >
                            Open
                          </Link>
                        ) : null}
                      </div>
                    </div>

                    {!notification.isRead ? (
                      <form action={markNotificationReadAction}>
                        <input
                          type="hidden"
                          name="notificationId"
                          value={notification.id}
                        />
                        <Button
                          type="submit"
                          size="sm"
                          variant="ghost"
                          className="text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                        >
                          Read
                        </Button>
                      </form>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}
