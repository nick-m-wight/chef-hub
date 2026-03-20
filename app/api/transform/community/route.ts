import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export const revalidate = 300 // cache 5 minutes

export async function GET() {
  const supabase = await createClient()

  // Count opted-in participants
  const { count: participants } = await supabase
    .from('user_health_profiles')
    .select('viewer_id', { count: 'exact', head: true })
    .eq('is_challenge_participant', true)

  // Total lbs lost: for each opted-in participant, compare their first and latest weigh-in
  // Uses a raw query via rpc would be ideal, but we keep it simple here
  const { data: profiles } = await supabase
    .from('user_health_profiles')
    .select('viewer_id, current_weight_lbs')
    .eq('is_challenge_participant', true)

  let totalLbsLost = 0

  if (profiles && profiles.length > 0) {
    const viewerIds = profiles.map((p) => p.viewer_id)

    // Get first weigh-in per viewer
    const { data: firstWeighIns } = await supabase
      .from('weigh_ins')
      .select('viewer_id, weight_lbs, logged_date')
      .in('viewer_id', viewerIds)
      .order('logged_date', { ascending: true })

    if (firstWeighIns) {
      // One record per viewer (earliest)
      const firstByViewer = new Map<string, number>()
      for (const w of firstWeighIns) {
        if (!firstByViewer.has(w.viewer_id)) {
          firstByViewer.set(w.viewer_id, w.weight_lbs)
        }
      }

      for (const profile of profiles) {
        const start = firstByViewer.get(profile.viewer_id)
        if (start && profile.current_weight_lbs < start) {
          totalLbsLost += start - profile.current_weight_lbs
        }
      }
    }
  }

  return NextResponse.json({
    participants: participants ?? 0,
    totalLbsLost: Math.round(totalLbsLost * 10) / 10,
  })
}
