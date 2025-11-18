"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { IconPlus } from "@tabler/icons-react"
import { useAddMT5Account } from "@/lib/hooks/use-mt5-accounts"
import { toast } from "sonner"

export function AddAccountDialog() {
  const [open, setOpen] = useState(false)
  const [formData, setFormData] = useState({
    broker: "",
    server: "",
    accountNumber: "",
    password: "",
  })

  const addAccount = useAddMT5Account()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      await addAccount.mutateAsync(formData)
      
      // Show success message
      toast.success("Account added successfully!", {
        description: `${formData.broker} account ${formData.accountNumber} has been connected.`,
      })
      
      // Reset form and close dialog
      setFormData({
        broker: "",
        server: "",
        accountNumber: "",
        password: "",
      })
      setOpen(false)
    } catch (error: any) {
      // Show error message
      toast.error("Failed to add account", {
        description: error?.message || "Please try again later.",
      })
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <IconPlus className="mr-2 h-4 w-4" />
          Add Account
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Add MT5 Account</DialogTitle>
            <DialogDescription>
              Enter your MT5 account credentials to connect it to your dashboard.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="broker">Broker Name</Label>
              <Input
                id="broker"
                name="broker"
                placeholder="e.g., Exness, IC Markets"
                value={formData.broker}
                onChange={handleChange}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="server">Server</Label>
              <Input
                id="server"
                name="server"
                placeholder="e.g., Exness-MT5Real"
                value={formData.server}
                onChange={handleChange}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="accountNumber">Account Number</Label>
              <Input
                id="accountNumber"
                name="accountNumber"
                placeholder="e.g., 12345678"
                value={formData.accountNumber}
                onChange={handleChange}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="Your MT5 password"
                value={formData.password}
                onChange={handleChange}
                required
              />
              <p className="text-xs text-muted-foreground">
                Your password is encrypted and stored securely.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={addAccount.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={addAccount.isPending}>
              {addAccount.isPending ? "Adding..." : "Add Account"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
