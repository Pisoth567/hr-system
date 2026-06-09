"use client"

import * as React from "react"
import { ChevronDownIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/src/components/ui/dropdown-menu"

type ColorTheme = "blue" | "mono" | "claude" | "emerald"

const STORAGE_KEY = "hr-services-color-theme"

const colorThemes: {
  value: ColorTheme
  label: string
  swatch: string
}[] = [
  {
    value: "blue",
    label: "System blue",
    swatch: "bg-blue-600",
  },
  {
    value: "mono",
    label: "Mono",
    swatch: "bg-zinc-900 dark:bg-zinc-100",
  },
  {
    value: "claude",
    label: "Claude",
    swatch: "bg-[#d97745]",
  },
  {
    value: "emerald",
    label: "Emerald",
    swatch: "bg-emerald-600",
  },
]

function isColorTheme(value: string | null): value is ColorTheme {
  return colorThemes.some((theme) => theme.value === value)
}

function getStoredTheme(): ColorTheme {
  if (typeof window === "undefined") {
    return "blue"
  }

  const storedTheme = localStorage.getItem(STORAGE_KEY)
  return isColorTheme(storedTheme) ? storedTheme : "blue"
}

function getServerTheme(): ColorTheme {
  return "blue"
}

function subscribe(callback: () => void) {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      callback()
    }
  }

  window.addEventListener("storage", handleStorage)
  window.addEventListener("color-theme-change", callback)

  return () => {
    window.removeEventListener("storage", handleStorage)
    window.removeEventListener("color-theme-change", callback)
  }
}

function applyColorTheme(theme: ColorTheme) {
  document.documentElement.dataset.colorTheme = theme
}

export function ThemeColorPicker({
  className,
}: {
  className?: string
}) {
  const selectedTheme = React.useSyncExternalStore(
    subscribe,
    getStoredTheme,
    getServerTheme
  )

  React.useEffect(() => {
    applyColorTheme(selectedTheme)
  }, [selectedTheme])

  const handleThemeChange = React.useCallback((theme: ColorTheme) => {
    applyColorTheme(theme)
    localStorage.setItem(STORAGE_KEY, theme)
    window.dispatchEvent(new Event("color-theme-change"))
  }, [])

  const selectedThemeConfig =
    colorThemes.find((theme) => theme.value === selectedTheme) ?? colorThemes[0]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(
            "inline-flex h-8 items-center gap-2 rounded-lg border bg-background px-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            className
          )}
        >
          <span
            className={cn(
              "size-3 rounded-full shadow-sm",
              selectedThemeConfig.swatch
            )}
          />
          <span className="hidden sm:inline">{selectedThemeConfig.label}</span>
          <ChevronDownIcon className="size-3.5 text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuLabel>Theme color</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={selectedTheme}
          onValueChange={(value) => {
            if (isColorTheme(value)) {
              handleThemeChange(value)
            }
          }}
        >
          {colorThemes.map((theme) => (
            <DropdownMenuRadioItem key={theme.value} value={theme.value}>
              <span className={cn("size-3 rounded-full", theme.swatch)} />
              <span>{theme.label}</span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
