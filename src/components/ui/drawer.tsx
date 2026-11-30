import type { ComponentProps, ReactNode } from 'react'
import { Drawer as Vaul } from 'vaul'
import { cn } from '@/lib/utils'

export const Drawer = Vaul.Root
export const DrawerTrigger = Vaul.Trigger
export const DrawerClose = Vaul.Close

export function DrawerContent({
  className,
  children,
  title,
  description,
  ...props
}: ComponentProps<typeof Vaul.Content> & { title: ReactNode; description?: ReactNode }) {
  return (
    <Vaul.Portal>
      <Vaul.Overlay className="fixed inset-0 z-40 bg-dusk-deep/70 backdrop-blur-[2px]" />
      <Vaul.Content
        className={cn(
          'fixed inset-x-0 bottom-0 z-50 flex max-h-[88dvh] flex-col rounded-t-[28px] bg-dusk-raised pb-safe outline-none',
          className,
        )}
        {...props}
      >
        <div className="mx-auto mt-3 h-1 w-10 shrink-0 rounded-full bg-shell/20" />
        <div className="px-5 pt-4 pb-2">
          <Vaul.Title className="font-display-italic text-display text-shell">{title}</Vaul.Title>
          {description ? (
            <Vaul.Description className="mt-1 text-body text-shell-dim">{description}</Vaul.Description>
          ) : (
            <Vaul.Description className="sr-only">{typeof title === 'string' ? title : 'Details'}</Vaul.Description>
          )}
        </div>
        <div className="overflow-y-auto px-5 pt-2 pb-4">{children}</div>
      </Vaul.Content>
    </Vaul.Portal>
  )
}
