import { Button as ButtonPrimitive } from '@base-ui/react/button'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

const buttonVariants = cva(
	"group/button inline-flex shrink-0 items-center justify-center rounded-none border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
	{
		variants: {
			variant: {
				default: 'border-primary bg-primary text-primary-foreground hover:opacity-90',
				outline:
					'border-foreground bg-transparent text-foreground hover:bg-foreground hover:text-background',
				secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
				ghost: 'hover:bg-muted hover:text-foreground',
				destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
				link: 'text-foreground underline underline-offset-4 hover:decoration-2',
			},
			size: {
				default: 'h-10 gap-2 px-6',
				xs: 'h-7 gap-1 px-3 text-xs',
				sm: 'h-8 gap-1.5 px-4 text-sm',
				lg: 'h-12 gap-2 px-8 text-base',
				icon: 'size-10',
				'icon-xs': 'size-7',
				'icon-sm': 'size-8',
				'icon-lg': 'size-12',
			},
		},
		defaultVariants: {
			variant: 'default',
			size: 'default',
		},
	},
)

function Button({
	className,
	variant = 'default',
	size = 'default',
	...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
	return (
		<ButtonPrimitive
			data-slot="button"
			className={cn(buttonVariants({ variant, size, className }))}
			{...props}
		/>
	)
}

export { Button, buttonVariants }
