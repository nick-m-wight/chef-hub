import { CalendarDays } from 'lucide-react'

export const metadata = { title: 'Bookings — ChefHub Studio' }

export default function BookingsPage() {
  return (
    <main className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-serif font-bold text-ice">Bookings</h1>
        <p className="text-mid text-sm mt-1">Manage your in-home dining requests</p>
      </div>

      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="w-12 h-12 rounded-full bg-raised flex items-center justify-center mb-4">
          <CalendarDays className="w-5 h-5 text-muted" />
        </div>
        <p className="text-ice font-medium mb-1">Bookings coming soon</p>
        <p className="text-mid text-sm max-w-xs">
          In-home dining requests, availability management, and Noonlight safety integration will live here.
        </p>
      </div>
    </main>
  )
}
