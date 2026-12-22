"use client"

import { useState, useEffect } from "react"
import axios, { AxiosError } from "axios"
import Link from "next/link"
import { toast } from "sonner"
import { Button, buttonVariants } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { SkeletonLoader } from "@/components/skeleton/SkeletonLoader"
import Image from "next/image"
import { Message } from "@/lib/types/chat"
import StaggerWrapper from "@/components/motion/StaggerWrapper"
import { StaggerItem } from "@/components/motion/StaggerItem"
import { ChatCircleIcon } from "@phosphor-icons/react"
import { formatTime, formatDate } from "@/lib/utils"
import { SessionUser } from "@/lib/types/auth"
import { Spinner } from "@/components/ui/spinner"
interface BlogCommentSectionProps {
  user: SessionUser | null
  blogId: string
}

export default function BlogCommentSection({
  user,
  blogId,
}: BlogCommentSectionProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [textInput, setTextInput] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isSending, setIsSending] = useState(false)

  useEffect(() => {
    const fetchComments = async () => {
      try {
        const res = await axios.get(`/api/comments?blogId=${blogId}&type=blog`)
        setMessages(res.data ?? [])
      } catch (err: any) {
        console.error("Fetch blog comments error:", err.message)
        toast.error("Failed to load comments")
      } finally {
        setIsLoading(false)
      }
    }
    if (blogId) fetchComments()
  }, [blogId])

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isSending) return
    if (!textInput.trim()) return

    setIsSending(true)
    try {
      const res = await axios.post("/api/comments", {
        content: textInput,
        blogId: blogId,
        type: "blog",
      })

      setMessages((prev) => [res.data, ...prev])
      setTextInput("")
      toast.success("Comment posted!")
    } catch (err) {
      const error = err as AxiosError<{ error: string }>

      const message =
        error.response?.data?.error || error.message || "Failed to post comment"

      toast.error(message)
    } finally {
      setIsSending(false)
    }
  }

  return (
    <section className="w-full space-y-6 border-t pt-8 pb-4">
      <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight">
        <ChatCircleIcon className="size-5 text-muted-foreground" />
        Comments ({messages.length})
      </h2>

      {/* Comment Input Section */}
      {user ? (
        <form onSubmit={handlePostComment} className="flex flex-col gap-4">
          <div className="flex gap-3">
            <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border bg-muted">
              {user?.image ? (
                <Image
                  src={user.image.replace("http://", "https://")}
                  alt="User"
                  width={40}
                  height={40}
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xs font-bold">
                  {user?.name?.[0] || "?"}
                </div>
              )}
            </div>
            <Textarea
              placeholder="Write a comment..."
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              disabled={isSending}
              className="min-h-25 resize-none focus-visible:ring-1"
            />
          </div>
          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={isSending || !textInput.trim()}
              className="flex items-center gap-2 p-4"
            >
              {isSending ? (
                <>
                  <Spinner className="size-4" />
                  Posting...
                </>
              ) : (
                "Post Comment"
              )}
            </Button>
          </div>
        </form>
      ) : (
        <div className="flex flex-col gap-4 rounded-md border bg-card/50 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-semibold">Join the Discussion</h3>
            <p className="text-sm text-muted-foreground">
              Sign in to share your thoughts and join our community
            </p>
          </div>
          <div className="flex gap-2">
            <Link href="/login" className={buttonVariants({ size: "lg" })}>
              Sign In
            </Link>
            <Link
              href="/signup"
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              Create Account
            </Link>
          </div>
        </div>
      )}

      {/* Comments List */}
      <div className="space-y-6">
        {isLoading ? (
          <SkeletonLoader variant="chat" />
        ) : messages.length === 0 ? (
          <p className="py-4 text-sm text-muted-foreground">
            No comments yet. Start the conversation!
          </p>
        ) : (
          <StaggerWrapper className="space-y-6">
            {messages.map((msg) => (
              <StaggerItem key={msg._id}>
                <div className="group flex gap-4">
                  <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border bg-muted">
                    {msg.author?.image ? (
                      <Image
                        src={msg.author.image.replace("http://", "https://")}
                        alt={msg.author.name}
                        width={40}
                        height={40}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs font-bold">
                        {msg.author?.name?.[0] || "?"}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col space-y-1">
                    <div className="flex items-center gap-4">
                      <span className="text-base font-bold">
                        {msg.author?.name || "Unknown"}
                      </span>

                      <div className="flex items-center gap-1">
                        <span className="text-xs text-muted-foreground">
                          {formatDate(msg.createdAt)}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          at
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {formatTime(msg.createdAt)}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm leading-relaxed">{msg.content}</p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerWrapper>
        )}
      </div>
    </section>
  )
}
