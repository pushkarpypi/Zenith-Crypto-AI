import {
  type UseFormReturn,
  type FieldValues,
  type DefaultValues,
} from 'react-hook-form'
import type { ZodTypeAny } from 'zod'
import { Form } from '@/components/ui/form'
import { Button } from '@/components/ui/button'
import { Loader2 } from 'lucide-react'

interface AuthFormProps<T extends FieldValues> {
  schema: ZodTypeAny
  defaultValues: DefaultValues<T>
  onSubmit: (data: T) => void
  submitText: string
  loadingText: string
  isLoading: boolean
  children: (form: UseFormReturn<T>) => React.ReactNode
  form: UseFormReturn<T>
}

export function AuthForm<T extends FieldValues>({
  onSubmit,
  submitText,
  loadingText,
  isLoading,
  children,
  form,
}: AuthFormProps<T>) {
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
        {children(form)}

        {form.formState.errors.root && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20">
            <p className="text-sm text-red-400">
              {form.formState.errors.root.message}
            </p>
          </div>
        )}

        <Button
          type="submit"
          disabled={isLoading}
          className="w-full py-5 bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-black font-bold rounded-xl text-base transition-all shadow-lg shadow-teal-500/20"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              {loadingText}
            </>
          ) : (
            submitText
          )}
        </Button>
      </form>
    </Form>
  )
}
