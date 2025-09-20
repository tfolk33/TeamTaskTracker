import { useState, useEffect, useCallback } from 'react'
import { Plus, Users, Crown, Shield, User, X } from 'lucide-react'
import { teamApi, getErrorMessage } from '@/lib/api'
import { Team } from '@/types'

interface CreateTeamForm {
  name: string
  description: string
}

const roleIcons = {
  owner: Crown,
  admin: Shield,
  member: User,
}

const roleColors = {
  owner: 'text-yellow-600',
  admin: 'text-blue-600',
  member: 'text-gray-600',
}

export default function Teams() {
  const [teams, setTeams] = useState<Team[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [creating, setCreating] = useState(false)
  const [createForm, setCreateForm] = useState<CreateTeamForm>({
    name: '',
    description: '',
  })

  const selectedTeamData = selectedTeam ? teams.find(t => t.id === selectedTeam) : null

  const loadTeams = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const teamsData = await teamApi.list()
      setTeams(teamsData)
      if (teamsData.length > 0 && !selectedTeam) {
        setSelectedTeam(teamsData[0].id)
      }
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [selectedTeam])

  useEffect(() => {
    loadTeams()
  }, [loadTeams])

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!createForm.name.trim()) return

    try {
      setCreating(true)
      const newTeam = await teamApi.create({
        name: createForm.name.trim(),
        description: createForm.description.trim() || undefined,
      })
      setTeams(prev => [newTeam, ...prev])
      setSelectedTeam(newTeam.id)
      setShowCreateModal(false)
      setCreateForm({ name: '', description: '' })
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Teams</h1>
          <p className="text-gray-600">Manage your teams and collaborate</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center space-x-2 disabled:opacity-50"
          disabled={loading}
        >
          <Plus className="w-4 h-4" />
          <span>Create Team</span>
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
          <div className="flex">
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error</h3>
              <div className="mt-2 text-sm text-red-700">{error}</div>
              <div className="mt-4">
                <button
                  onClick={loadTeams}
                  className="bg-red-100 px-3 py-2 rounded-md text-sm font-medium text-red-800 hover:bg-red-200"
                >
                  Try Again
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Teams List */}
        <div className="lg:col-span-1">
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <div className="p-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Your Teams</h3>
            </div>
            {loading ? (
              <div className="p-6 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2 text-gray-500">Loading teams...</p>
              </div>
            ) : teams.length === 0 ? (
              <div className="p-6 text-center">
                <p className="text-gray-500">No teams yet. Create your first team!</p>
              </div>
            ) : (
              <ul className="divide-y divide-gray-200">
                {teams.map((team) => (
                <li key={team.id}>
                  <button
                    onClick={() => setSelectedTeam(team.id)}
                    className={`w-full text-left p-4 hover:bg-gray-50 focus:outline-none focus:bg-gray-50 ${
                      selectedTeam === team.id ? 'bg-blue-50 border-r-2 border-blue-500' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          <Users className="w-5 h-5 text-gray-400" />
                          <h4 className="text-sm font-medium text-gray-900 truncate">
                            {team.name}
                          </h4>
                        </div>
                        {team.description && (
                          <p className="mt-1 text-xs text-gray-500 truncate">
                            {team.description}
                          </p>
                        )}
                        <div className="mt-2 flex items-center space-x-2">
                          <span className="text-xs text-gray-500">
                            {team.members?.length || 0} members
                          </span>
                          {team.user_role && (
                            <>
                              <span className="text-xs text-gray-400">•</span>
                              <div className="flex items-center space-x-1">
                                {(() => {
                                  const RoleIcon = roleIcons[team.user_role as keyof typeof roleIcons]
                                  return (
                                    <RoleIcon
                                      className={`w-3 h-3 ${roleColors[team.user_role as keyof typeof roleColors]}`}
                                    />
                                  )
                                })()}
                                <span className={`text-xs ${roleColors[team.user_role as keyof typeof roleColors]}`}>
                                  {team.user_role}
                                </span>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Team Details */}
        <div className="lg:col-span-2">
          {selectedTeamData ? (
            <div className="bg-white shadow rounded-lg overflow-hidden">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">
                      {selectedTeamData.name}
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      {selectedTeamData.description}
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    {selectedTeamData.user_role && ['owner', 'admin'].includes(selectedTeamData.user_role) && (
                      <>
                        <button className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700">
                          Add Member
                        </button>
                        <button className="bg-gray-600 text-white px-3 py-1 rounded text-sm hover:bg-gray-700">
                          Edit Team
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-6">
                <h4 className="text-sm font-medium text-gray-900 mb-4">
                  Team Members ({selectedTeamData.members?.length || 0})
                </h4>
                <ul className="space-y-3">
                  {selectedTeamData.members?.map((member, index) => (
                    <li key={index} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <User className="w-4 h-4 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {member.user?.full_name || 'Unknown User'}
                          </p>
                          <p className="text-xs text-gray-500">
                            {member.user?.email || 'No email'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="flex items-center space-x-1">
                          {(() => {
                            const RoleIcon = roleIcons[member.role as keyof typeof roleIcons]
                            return (
                              <RoleIcon
                                className={`w-4 h-4 ${roleColors[member.role as keyof typeof roleColors]}`}
                              />
                            )
                          })()}
                          <span className={`text-sm ${roleColors[member.role as keyof typeof roleColors]}`}>
                            {member.role}
                          </span>
                        </div>
                        {selectedTeamData.user_role && ['owner', 'admin'].includes(selectedTeamData.user_role) && member.role !== 'owner' && (
                          <button className="text-red-600 hover:text-red-500 text-sm">
                            Remove
                          </button>
                        )}
                      </div>
                    </li>
                  )) || (
                    <li className="text-center py-4 text-gray-500">
                      No members loaded yet.
                    </li>
                  )}
                </ul>
              </div>

              <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span>
                    Created: {new Date(selectedTeamData.created_at).toLocaleDateString()}
                  </span>
                  {selectedTeamData.joined_at && (
                    <span>
                      Joined: {new Date(selectedTeamData.joined_at).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white shadow rounded-lg p-6">
              <div className="text-center">
                <Users className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No team selected</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Select a team from the list to view details and manage members.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create Team Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">Create New Team</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTeam} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Team Name *
                </label>
                <input
                  type="text"
                  value={createForm.name}
                  onChange={(e) => setCreateForm(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter team name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={createForm.description}
                  onChange={(e) => setCreateForm(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter team description"
                  rows={3}
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={creating}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                  disabled={creating || !createForm.name.trim()}
                >
                  {creating ? 'Creating...' : 'Create Team'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}