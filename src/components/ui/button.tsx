import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex select-none items-center justify-center gap-2 rounded-full font-medium transition-[transform,background-color,opacity] duration-150 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40',
  {
    variants: {
      variant: {
        primary: 'bg-shell text-dusk',
        heart: 'bg-flamingo text-dusk',
        body: 'bg-seafoam text-dusk',
        fuel: 'bg-sodium text-dusk',
        quiet: 'bg-shell/8 text-shell',
        ghost: 'text-shell-dim hover:text-shell',
      },
      size: {
        sm: 'h-9 px-4 text-caption',
        md: 'h-11 px-5 text-body',
        lg: 'h-14 px-6 text-lead',
        icon: 'size-11',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

export function Button({
  className,
  variant,
  size,
  asChild,
  ...props
}: ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : 'button'
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />
}
