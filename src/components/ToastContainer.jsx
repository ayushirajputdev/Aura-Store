import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react'
import { useStore } from '../context/StoreContext'

export default function ToastContainer() {
  const { toasts, dismissToast } = useStore()

  if (!toasts.length) return null

  return (
    <div
      className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'error'
            ? AlertCircle
            : toast.type === 'info'
              ? Info
              : CheckCircle2
        const accent =
          toast.type === 'error'
            ? 'border-l-[#C05640] bg-[#FFFDF9] text-[#263238]'
            : toast.type === 'info'
              ? 'border-l-[#83C5BE] bg-[#FFFDF9] text-[#263238]'
              : 'border-l-[#006D77] bg-[#006D77] text-[#FFFDF9]'

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto animate-fade-in-up flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border border-[#DDD3C2]/60 border-l-4 ${accent}`}
          >
            <Icon
              size={18}
              className={
                toast.type === 'success'
                  ? 'text-[#83C5BE] shrink-0'
                  : toast.type === 'error'
                    ? 'text-[#C05640] shrink-0'
                    : 'text-[#006D77] shrink-0'
              }
            />
            <span className="text-sm font-medium leading-snug flex-1">{toast.message}</span>
            <button
              onClick={() => dismissToast(toast.id)}
              className="opacity-70 hover:opacity-100 transition-opacity p-0.5 cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X size={15} />
            </button>
          </div>
        )
      })}
    </div>
  )
}
