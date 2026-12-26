import { useEffect, useRef } from "react"
import { cn } from "../../utils"

/** Native modal dialog wrapper with light-dismiss support and backdrop scroll containment. */
export default function Modal({ open, onClose, ariaLabelledBy, ariaLabel, className = "", children }) {
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open) {
      if (!dialog.open) dialog.showModal()
    } else if (dialog.open) {
      dialog.close()
    }
  }, [open])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return undefined

    let pressedOutside = false
    const isOutside = (event) => {
      const rect = dialog.getBoundingClientRect()
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      )
    }

    const onPointerDown = (event) => {
      pressedOutside = isOutside(event)
    }
    const onPointerUp = (event) => {
      if (pressedOutside && isOutside(event)) {
        dialog.close()
      }
      pressedOutside = false
    }

    dialog.addEventListener("pointerdown", onPointerDown)
    dialog.addEventListener("pointerup", onPointerUp)
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown)
      dialog.removeEventListener("pointerup", onPointerUp)
    }
  }, [])

  return (
    <dialog
      ref={dialogRef}
      {...{ closedby: "any" }}
      aria-labelledby={ariaLabelledBy}
      aria-label={ariaLabel}
      onClose={onClose}
      className={cn(
        "m-auto max-h-[85vh] w-[calc(100%-2rem)] overflow-y-auto bg-transparent p-0 text-inherit backdrop:bg-black/65 backdrop:backdrop-blur-md",
        className,
      )}
    >
      {open ? children : null}
    </dialog>
  )
}
