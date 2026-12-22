"use client"
import { Button } from "../ui/button"
import { Input } from "../ui/input"
import { Textarea } from "../ui/textarea"
import { PaperPlaneRightIcon } from "@phosphor-icons/react/dist/ssr"
import { ContactSchema, ContactInput } from "@/lib/schemas/contact.schema"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Spinner } from "../ui/spinner"

interface ContactFormProps {
  /** Resolves to whether the message was sent; the form is only cleared if it was. */
  onSuccess: (data: ContactInput) => Promise<boolean>
}
export default function ContactForm({ onSuccess }: ContactFormProps) {
  const {
    reset,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput>({
    resolver: zodResolver(ContactSchema),
  })

  const onSubmit = async (data: ContactInput) => {
    if (await onSuccess(data)) reset()
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex h-full flex-col gap-6 rounded-md border bg-card/50 p-4 shadow-sm sm:p-6"
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="name" className="text-sm font-medium">
            Full Name
          </label>
          <Input
            {...register("name")}
            className={`py-4 ${errors.name ? "border border-destructive" : ""}`}
            autoComplete="name"
            id="name"
            placeholder="John Doe"
            required
          />
          {errors.name && (
            <p className="text-xs font-medium text-destructive">
              {errors.name.message}
            </p>
          )}
        </div>
        <div className="space-y-2">
          <label htmlFor="email" className="text-sm font-medium">
            Email Address
          </label>
          <Input
            {...register("email")}
            className={`py-4 ${errors.email ? "border border-destructive" : ""}`}
            autoComplete="email"
            id="email"
            type="email"
            placeholder="john@example.com"
            required
          />
          {errors.email && (
            <p className="text-xs font-medium text-destructive">
              {errors.email.message}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="subject" className="text-sm font-medium">
          Subject
        </label>
        <Input
          {...register("subject")}
          className={`py-4 ${errors.subject ? "border border-destructive" : ""}`}
          autoComplete="off"
          id="subject"
          placeholder="Project Inquiry"
          required
        />
        {errors.subject && (
          <p className="text-xs font-medium text-destructive">
            {errors.subject.message}
          </p>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2">
        <label htmlFor="message" className="text-sm font-medium">
          Message
        </label>
        <Textarea
          {...register("message")}
          className={`min-h-48 flex-1 resize-y py-4 ${errors.message ? "border border-destructive" : ""}`}
          autoComplete="off"
          id="message"
          placeholder="Tell me about your project..."
          rows={6}
          required
        />
        <p className="text-xs font-medium text-destructive">
          {errors.message?.message}
        </p>
      </div>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="group flex w-full gap-3 py-5 text-sm md:w-max md:px-8"
      >
        {isSubmitting ? (
          <>
            <Spinner />
            Sending...
          </>
        ) : (
          <>
            Send Message
            <PaperPlaneRightIcon className="size-4 transition-transform duration-300 ease-out group-hover:translate-x-1 group-hover:-translate-y-0.5" />
          </>
        )}
      </Button>
    </form>
  )
}
