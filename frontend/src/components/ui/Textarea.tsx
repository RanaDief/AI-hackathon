import { forwardRef, useId, type TextareaHTMLAttributes } from 'react'

import { fieldClasses } from '@/components/ui/Input'
import { cn } from '@/lib/cn'

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  hint?: string
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, hint, className, id, ...props }, ref) => {
    const generatedId = useId()
    const textareaId = id ?? generatedId
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={textareaId} className="text-sm font-medium">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          className={cn(fieldClasses, 'min-h-24 resize-y py-2', className)}
          {...props}
        />
        {hint && <p className="text-xs text-muted">{hint}</p>}
      </div>
    )
  },
)
Textarea.displayName = 'Textarea'
