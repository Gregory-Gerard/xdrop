import { cn } from 'cn';
import { OTPInput, OTPInputContext } from 'input-otp';
import { use, type ComponentProps } from 'react';

function InputOTP({
    className,
    containerClassName,
    ...props
}: ComponentProps<typeof OTPInput> & {
    containerClassName?: string;
}) {
    return (
        <OTPInput
            data-slot="input-otp"
            containerClassName={cn(
                'cn-input-otp flex items-center has-disabled:opacity-50',
                containerClassName,
            )}
            spellCheck={false}
            className={cn('disabled:cursor-not-allowed', className)}
            {...props}
        />
    );
}

function InputOTPGroup({ className, ...props }: ComponentProps<'div'>) {
    return (
        <div
            data-slot="input-otp-group"
            className={cn(
                'flex items-center rounded-md has-aria-invalid:border-destructive has-aria-invalid:ring-2 has-aria-invalid:ring-destructive/20 dark:has-aria-invalid:ring-destructive/40',
                className,
            )}
            {...props}
        />
    );
}

function InputOTPSlot({
    index,
    className,
    ...props
}: ComponentProps<'div'> & {
    index: number;
}) {
    const inputOTPContext = use(OTPInputContext);
    const { char, hasFakeCaret, isActive } = inputOTPContext?.slots[index] ?? {};

    return (
        <InputOTPCell
            data-slot="input-otp-slot"
            data-active={isActive}
            className={cn(
                'relative border border-transparent outline-none aria-invalid:border-destructive data-[active=true]:z-10 data-[active=true]:border-ring data-[active=true]:bg-white data-[active=true]:ring-2 data-[active=true]:ring-ring/30 data-[active=true]:aria-invalid:border-destructive data-[active=true]:aria-invalid:ring-destructive/20 motion-safe:transition-all dark:bg-input/30 dark:data-[active=true]:aria-invalid:ring-destructive/40',
                className,
            )}
            {...props}
        >
            {char}
            {hasFakeCaret && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <div className="h-4 w-px bg-foreground duration-1000 motion-safe:animate-caret-blink" />
                </div>
            )}
        </InputOTPCell>
    );
}

function InputOTPCell({ className, ...props }: ComponentProps<'div'>) {
    return (
        <div
            className={cn(
                'grid h-14 min-w-0 flex-1 place-items-center rounded-xl bg-muted font-heading text-2xl leading-none font-bold tabular-nums sm:h-16 sm:text-3xl',
                className,
            )}
            {...props}
        />
    );
}

export { InputOTP as Root, InputOTPGroup as Group, InputOTPSlot as Slot, InputOTPCell as Cell };
