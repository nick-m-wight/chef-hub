'use client'

import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { updatePopup } from '@/lib/actions/studio'

interface PopupData {
  id: string
  title: string
  description: string | null
  location: string
  event_date: string
  ticket_price_cents: number
  total_seats: number
  wine_pairing_available: boolean
  wine_pairing_price_cents: number | null
}

export function EditPopup({ popup }: { popup: PopupData }) {
  const eventDt = new Date(popup.event_date)
  const datePart = eventDt.toISOString().split('T')[0]
  const timePart = eventDt.toTimeString().slice(0, 5)

  const [title, setTitle] = useState(popup.title)
  const [description, setDescription] = useState(popup.description ?? '')
  const [location, setLocation] = useState(popup.location)
  const [eventDate, setEventDate] = useState(datePart)
  const [eventTime, setEventTime] = useState(timePart)
  const [ticketPrice, setTicketPrice] = useState((popup.ticket_price_cents / 100).toFixed(2))
  const [totalSeats, setTotalSeats] = useState(popup.total_seats)
  const [winePairing, setWinePairing] = useState(popup.wine_pairing_available)
  const [winePrice, setWinePrice] = useState(
    popup.wine_pairing_price_cents ? (popup.wine_pairing_price_cents / 100).toFixed(2) : ''
  )
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)

    const result = await updatePopup(popup.id, {
      title,
      description: description || null,
      location,
      event_date: new Date(`${eventDate}T${eventTime}:00`).toISOString(),
      ticket_price_cents: Math.round(parseFloat(ticketPrice) * 100),
      total_seats: totalSeats,
      wine_pairing_available: winePairing,
      wine_pairing_price_cents: winePairing && winePrice
        ? Math.round(parseFloat(winePrice) * 100)
        : null,
    })

    setSaving(false)
    if (result.success) { setSaved(true); setTimeout(() => setSaved(false), 2500) }
    else setError(result.error)
  }

  const inputClass = 'w-full bg-panel border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal'
  const labelClass = 'text-xs font-mono text-muted uppercase tracking-wider block mb-1.5'

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-lg">
      <div>
        <label className={labelClass}>Event title</label>
        <input required value={title} onChange={e => setTitle(e.target.value)}
          placeholder="A Garden Dinner for Eight" className={inputClass} />
      </div>

      <div>
        <label className={labelClass}>Description (optional)</label>
        <textarea rows={2} value={description} onChange={e => setDescription(e.target.value)}
          placeholder="5-course tasting menu with seasonal ingredients…"
          className={`${inputClass} resize-none`} />
      </div>

      <div>
        <label className={labelClass}>Location</label>
        <input required value={location} onChange={e => setLocation(e.target.value)}
          placeholder="Northeast Minneapolis, MN" className={inputClass} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Date</label>
          <input type="date" required value={eventDate} onChange={e => setEventDate(e.target.value)}
            className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Time</label>
          <input type="time" required value={eventTime} onChange={e => setEventTime(e.target.value)}
            className={inputClass} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Ticket price ($)</label>
          <input type="number" required min="1" step="0.01" value={ticketPrice}
            onChange={e => setTicketPrice(e.target.value)} placeholder="85.00" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Total seats</label>
          <select value={totalSeats} onChange={e => setTotalSeats(Number(e.target.value))}
            className={inputClass}>
            {[4,6,8,10,12,15,20,25,30,40,50].map(n => (
              <option key={n} value={n}>{n} seats</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="flex items-center gap-2.5 cursor-pointer">
          <input type="checkbox" checked={winePairing} onChange={e => setWinePairing(e.target.checked)}
            className="w-4 h-4 rounded border-raised accent-signal" />
          <span className="text-sm text-ice">Offer wine pairing add-on</span>
        </label>
        {winePairing && (
          <div className="mt-3">
            <label className={labelClass}>Wine pairing price ($)</label>
            <input type="number" min="0" step="0.01" value={winePrice}
              onChange={e => setWinePrice(e.target.value)} placeholder="45.00" className={inputClass} />
          </div>
        )}
      </div>

      {error && <p className="text-red text-sm">{error}</p>}

      <button type="submit" disabled={saving}
        className="flex items-center gap-2 px-4 py-2 bg-signal text-white rounded-lg text-sm font-sans hover:bg-signal/90 transition-colors disabled:opacity-50">
        {saving && <Loader2 className="w-4 h-4 animate-spin" />}
        {saving ? 'Saving…' : saved ? 'Saved ✓' : 'Save changes'}
      </button>
    </form>
  )
}
