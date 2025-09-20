import { Router } from 'express'
import { supabaseAdmin } from '@/services/supabase.js'
import { AuthenticatedRequest } from '@/middleware/auth.js'
import {
  createTeamSchema,
  updateTeamSchema,
  addTeamMemberSchema,
} from '@/utils/validation.js'

const router = Router()

// GET /api/teams - List user's teams
router.get('/', async (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id

  const { data: teams, error } = await supabaseAdmin
    .from('team_members')
    .select(`
      role,
      joined_at,
      team:teams(
        id,
        name,
        description,
        created_at,
        owner:profiles!teams_owner_id_fkey(id, email, full_name)
      )
    `)
    .eq('user_id', userId)
    .order('joined_at', { ascending: false })

  if (error) {
    return res.status(500).json({ error: 'Failed to fetch teams' })
  }

  res.json(teams.map(tm => ({
    ...tm.team,
    user_role: tm.role,
    joined_at: tm.joined_at,
  })))
})

// GET /api/teams/:id - Get single team with members
router.get('/:id', async (req: AuthenticatedRequest, res) => {
  const { id } = req.params
  const userId = req.user!.id

  // Check if user is a member of this team
  const { data: membership } = await supabaseAdmin
    .from('team_members')
    .select('role')
    .eq('team_id', id)
    .eq('user_id', userId)
    .single()

  if (!membership) {
    return res.status(403).json({ error: 'Access denied' })
  }

  const { data: team, error } = await supabaseAdmin
    .from('teams')
    .select(`
      *,
      owner:profiles!teams_owner_id_fkey(id, email, full_name),
      members:team_members(
        role,
        joined_at,
        user:profiles!team_members_user_id_fkey(id, email, full_name)
      )
    `)
    .eq('id', id)
    .single()

  if (error || !team) {
    return res.status(404).json({ error: 'Team not found' })
  }

  res.json({
    ...team,
    user_role: membership.role,
  })
})

// POST /api/teams - Create new team
router.post('/', async (req: AuthenticatedRequest, res) => {
  try {
    const teamData = createTeamSchema.parse(req.body)
    const userId = req.user!.id


    // Check if user profile exists
    const { data: profile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('id')
      .eq('id', userId)
      .single()

    if (profileError || !profile) {
      return res.status(400).json({ error: 'User profile not found. Please complete your profile first.' })
    }

    const { data: team, error } = await supabaseAdmin
      .from('teams')
      .insert({
        ...teamData,
        owner_id: userId,
      })
      .select()
      .single()

    if (error) {
      return res.status(500).json({ error: 'Failed to create team', details: error.message })
    }

    // Add creator as owner member
    const { error: memberError } = await supabaseAdmin
      .from('team_members')
      .insert({
        team_id: team.id,
        user_id: userId,
        role: 'owner',
      })

    if (memberError) {
      // Rollback team creation
      await supabaseAdmin.from('teams').delete().eq('id', team.id)
      return res.status(500).json({ error: 'Failed to create team membership', details: memberError.message })
    }

    res.status(201).json({
      ...team,
      user_role: 'owner',
    })
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' })
  }
})

// PUT /api/teams/:id - Update team
router.put('/:id', async (req: AuthenticatedRequest, res) => {
  const { id } = req.params
  const updateData = updateTeamSchema.parse(req.body)
  const userId = req.user!.id

  // Check if user is admin or owner
  const { data: membership } = await supabaseAdmin
    .from('team_members')
    .select('role')
    .eq('team_id', id)
    .eq('user_id', userId)
    .single()

  if (!membership || !['admin', 'owner'].includes(membership.role)) {
    return res.status(403).json({ error: 'Only team admin or owner can update team' })
  }

  const { data: team, error } = await supabaseAdmin
    .from('teams')
    .update(updateData)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    return res.status(500).json({ error: 'Failed to update team' })
  }

  res.json({
    ...team,
    user_role: membership.role,
  })
})

// POST /api/teams/:id/members - Add team member
router.post('/:id/members', async (req: AuthenticatedRequest, res) => {
  const { id } = req.params
  const memberData = addTeamMemberSchema.parse(req.body)
  const userId = req.user!.id

  // Check if user is admin or owner
  const { data: membership } = await supabaseAdmin
    .from('team_members')
    .select('role')
    .eq('team_id', id)
    .eq('user_id', userId)
    .single()

  if (!membership || !['admin', 'owner'].includes(membership.role)) {
    return res.status(403).json({ error: 'Only team admin or owner can add members' })
  }

  // Check if user to be added exists
  const { data: userExists } = await supabaseAdmin
    .from('profiles')
    .select('id')
    .eq('id', memberData.user_id)
    .single()

  if (!userExists) {
    return res.status(404).json({ error: 'User not found' })
  }

  const { data: newMember, error } = await supabaseAdmin
    .from('team_members')
    .insert({
      team_id: id,
      user_id: memberData.user_id,
      role: memberData.role,
    })
    .select(`
      role,
      joined_at,
      user:profiles!team_members_user_id_fkey(id, email, full_name)
    `)
    .single()

  if (error) {
    if (error.code === '23505') { // Unique constraint violation
      return res.status(409).json({ error: 'User is already a team member' })
    }
    return res.status(500).json({ error: 'Failed to add team member' })
  }

  res.status(201).json(newMember)
})

// DELETE /api/teams/:id/members/:userId - Remove team member
router.delete('/:id/members/:userId', async (req: AuthenticatedRequest, res) => {
  const { id, userId: targetUserId } = req.params
  const userId = req.user!.id

  // Check if user is admin/owner or removing themselves
  const { data: membership } = await supabaseAdmin
    .from('team_members')
    .select('role')
    .eq('team_id', id)
    .eq('user_id', userId)
    .single()

  if (!membership) {
    return res.status(403).json({ error: 'Access denied' })
  }

  const isRemovingSelf = userId === targetUserId
  const canRemoveOthers = ['admin', 'owner'].includes(membership.role)

  if (!isRemovingSelf && !canRemoveOthers) {
    return res.status(403).json({ error: 'Insufficient permissions' })
  }

  // Prevent owner from removing themselves if they're the only owner
  if (isRemovingSelf && membership.role === 'owner') {
    const { data: ownerCount } = await supabaseAdmin
      .from('team_members')
      .select('id', { count: 'exact' })
      .eq('team_id', id)
      .eq('role', 'owner')

    if (ownerCount && ownerCount.length <= 1) {
      return res.status(400).json({ error: 'Cannot remove the only team owner' })
    }
  }

  const { error } = await supabaseAdmin
    .from('team_members')
    .delete()
    .eq('team_id', id)
    .eq('user_id', targetUserId)

  if (error) {
    return res.status(500).json({ error: 'Failed to remove team member' })
  }

  res.status(204).send()
})

export default router