import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { personAPI, relationshipAPI } from '../api/api'
import Modal from '../components/Modal'

function Profile() {
  const { familyId, personId } = useParams()
  const navigate = useNavigate()
  const [person, setPerson] = useState(null)
  const [relations, setRelations] = useState([])
  const [allPeople, setAllPeople] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showAddRelation, setShowAddRelation] = useState(false)
  const [showEditPerson, setShowEditPerson] = useState(false)
  const [newRelation, setNewRelation] = useState({
    related_person_id: '',
    relationship_type: 'father',
  })
  const [editForm, setEditForm] = useState({})
  const [photoFile, setPhotoFile] = useState(null)

  useEffect(() => {
    loadPersonData()
  }, [familyId, personId])

  const loadPersonData = async () => {
    try {
      setLoading(true)
      const personResponse = await personAPI.get(familyId, personId)
      setPerson(personResponse.data)
      setEditForm(personResponse.data)

      const relationsResponse = await relationshipAPI.get(familyId, personId)
      setRelations(relationsResponse.data)

      const peopleResponse = await personAPI.list(familyId)
      setAllPeople(peopleResponse.data.filter(p => p.id !== personId))
    } catch (err) {
      setError('Failed to load person details')
    } finally {
      setLoading(false)
    }
  }

  const handleAddRelation = async () => {
    if (!newRelation.related_person_id) return
    try {
      await relationshipAPI.add(familyId, personId, {
        related_person_id: parseInt(newRelation.related_person_id),
        relationship_type: newRelation.relationship_type,
      })
      setNewRelation({ related_person_id: '', relationship_type: 'father' })
      setShowAddRelation(false)
      loadPersonData()
    } catch (err) {
      setError('Failed to add relationship')
    }
  }

  const handleUpdatePerson = async () => {
    try {
      await personAPI.update(familyId, personId, {
        name: editForm.name,
        bio: editForm.bio,
      })
      setPerson(editForm)
      setShowEditPerson(false)
    } catch (err) {
      setError('Failed to update person')
    }
  }

  const handleUploadPhoto = async () => {
    if (!photoFile) return
    try {
      await personAPI.uploadPhoto(familyId, personId, photoFile)
      setPhotoFile(null)
      loadPersonData()
    } catch (err) {
      setError('Failed to upload photo')
    }
  }

  const handleDeleteRelation = async (relationId) => {
    if (window.confirm('Delete this relationship?')) {
      try {
        await relationshipAPI.delete(familyId, relationId)
        loadPersonData()
      } catch (err) {
        setError('Failed to delete relationship')
      }
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>
  }

  if (!person) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-red-600">
          Person not found
          <button
            onClick={() => navigate('/')}
            className="ml-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Back Home
          </button>
        </div>
      </div>
    )
  }

  const photoPath = person.photo_path ? `http://localhost:8000${person.photo_path}` : null

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <button
          onClick={() => navigate('/')}
          className="mb-6 bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
        >
          ← Back
        </button>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded mb-4">
            {error}
          </div>
        )}

        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Photo Section */}
            <div className="flex flex-col items-center">
              {photoPath ? (
                <img
                  src={photoPath}
                  alt={person.name}
                  className="w-48 h-48 rounded-full object-cover mb-4 shadow-md"
                />
              ) : (
                <div className="w-48 h-48 rounded-full bg-gray-300 flex items-center justify-center mb-4 shadow-md">
                  <span className="text-6xl">👤</span>
                </div>
              )}

              <input
                type="file"
                onChange={(e) => setPhotoFile(e.target.files[0])}
                className="mb-2"
              />
              {photoFile && (
                <button
                  onClick={handleUploadPhoto}
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                  Upload Photo
                </button>
              )}
            </div>

            {/* Info Section */}
            <div className="md:col-span-2">
              <div className="mb-6">
                <h1 className="text-4xl font-bold mb-2">{person.name}</h1>
                <p className="text-gray-600">
                  {person.gender} • {person.blood_group || 'N/A'}
                </p>
              </div>

              <div className="space-y-4 mb-6">
                <div>
                  <p className="text-sm text-gray-600">Birth Date</p>
                  <p className="font-medium">
                    {new Date(person.birthdate).toLocaleDateString()}
                  </p>
                </div>
                {person.bio && (
                  <div>
                    <p className="text-sm text-gray-600">Bio</p>
                    <p className="font-medium">{person.bio}</p>
                  </div>
                )}
              </div>

              <button
                onClick={() => setShowEditPerson(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                Edit Profile
              </button>
            </div>
          </div>

          {/* Relations Section */}
          <div className="mt-12">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Family Relations</h2>
              <button
                onClick={() => setShowAddRelation(true)}
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
              >
                + Add Relation
              </button>
            </div>

            {relations.length === 0 ? (
              <p className="text-gray-500">No relations yet</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {relations.map((relation) => (
                  <div key={relation.id} className="border border-gray-200 rounded p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-sm text-gray-600 capitalize">
                          {relation.type}
                        </p>
                        <h3 className="font-bold">{relation.person.name}</h3>
                        <p className="text-sm text-gray-500">{relation.person.gender}</p>
                      </div>
                      <button
                        onClick={() => handleDeleteRelation(relation.id)}
                        className="text-red-600 hover:text-red-800 font-bold"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Edit Person Modal */}
        <Modal
          isOpen={showEditPerson}
          title="Edit Profile"
          onClose={() => setShowEditPerson(false)}
        >
          <div className="space-y-3">
            <input
              type="text"
              value={editForm.name || ''}
              onChange={(e) =>
                setEditForm({ ...editForm, name: e.target.value })
              }
              placeholder="Name"
              className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <textarea
              value={editForm.bio || ''}
              onChange={(e) =>
                setEditForm({ ...editForm, bio: e.target.value })
              }
              placeholder="Bio"
              className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="flex gap-2">
              <button
                onClick={handleUpdatePerson}
                className="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
              >
                Save
              </button>
              <button
                onClick={() => setShowEditPerson(false)}
                className="flex-1 bg-gray-300 text-gray-700 py-2 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </div>
        </Modal>

        {/* Add Relation Modal */}
        <Modal
          isOpen={showAddRelation}
          title="Add Relationship"
          onClose={() => setShowAddRelation(false)}
        >
          <div className="space-y-3">
            <select
              value={newRelation.relationship_type}
              onChange={(e) =>
                setNewRelation({
                  ...newRelation,
                  relationship_type: e.target.value,
                })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="father">Father</option>
              <option value="mother">Mother</option>
              <option value="son">Son</option>
              <option value="daughter">Daughter</option>
              <option value="spouse">Spouse</option>
              <option value="sibling">Sibling</option>
            </select>

            <select
              value={newRelation.related_person_id}
              onChange={(e) =>
                setNewRelation({
                  ...newRelation,
                  related_person_id: e.target.value,
                })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select person</option>
              {allPeople.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.gender})
                </option>
              ))}
            </select>

            <div className="flex gap-2">
              <button
                onClick={handleAddRelation}
                className="flex-1 bg-green-600 text-white py-2 rounded hover:bg-green-700"
              >
                Add
              </button>
              <button
                onClick={() => setShowAddRelation(false)}
                className="flex-1 bg-gray-300 text-gray-700 py-2 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  )
}

export default Profile
